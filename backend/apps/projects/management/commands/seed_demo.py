"""Made-up demo data for local development and demos. Never use real customer data.

python manage.py seed_demo --password "<local-test-password>"
"""

from datetime import time, timedelta
from decimal import Decimal

from django.conf import settings
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction
from django.utils import timezone

from apps.accounts.models import Locale, Role, User
from apps.estimates import services as estimate_services
from apps.estimates.models import EstimateItem, ProposalStatus, QualityTier
from apps.estimates.schemas import ApproveIn
from apps.projects.models import Area, Customer, Project, ProjectStatus, ProjectType, ScopeItem
from apps.workorders.models import WorkOrderAssignment, WorkOrderStatus

DEMO_USERS = [
    ("owner@demo.local", "Demo Owner", Role.OWNER, Locale.ENGLISH),
    ("estimator@demo.local", "Demo Estimator", Role.ESTIMATOR, Locale.ENGLISH),
    ("employee1@demo.local", "Carlos Demo", Role.EMPLOYEE, Locale.SPANISH),
    ("employee2@demo.local", "Ana Demo", Role.EMPLOYEE, Locale.SPANISH),
    ("employee3@demo.local", "Jordan Demo", Role.EMPLOYEE, Locale.ENGLISH),
    ("employee4@demo.local", "Taylor Demo", Role.EMPLOYEE, Locale.ENGLISH),
    ("sub@demo.local", "Demo Subcontractor", Role.SUBCONTRACTOR, Locale.ENGLISH),
]

# Placeholder wording only. Marinus must write and approve the real tier descriptions.
DEMO_TIERS = [
    ("Standard", "PLACEHOLDER - replace with Marinus-approved wording."),
    ("Premium", "PLACEHOLDER - replace with Marinus-approved wording."),
    ("High-End", "PLACEHOLDER - replace with Marinus-approved wording."),
]


def _customer(name, email, phone):
    customer, _ = Customer.objects.get_or_create(
        email=email,
        defaults={"name": name, "phone": phone},
    )
    return customer


def _customer_account(email, name, customer, password):
    account, created = User.objects.get_or_create(
        email=email,
        defaults={
            "name": name,
            "role": Role.CUSTOMER,
            "locale": Locale.ENGLISH,
            "customer": customer,
        },
    )
    if User.objects.filter(customer=customer).exclude(pk=account.pk).exists():
        raise CommandError(f"Demo customer {customer.email} is linked to another account.")
    if created:
        account.set_password(password)
    if account.role != Role.CUSTOMER or account.customer_id != customer.id:
        account.role = Role.CUSTOMER
        account.customer = customer
    if created or account.role == Role.CUSTOMER:
        account.save()
    return account


def _project(customer, title, address, project_type, owner, instructions):
    project, _ = Project.objects.get_or_create(
        title=title,
        defaults={
            "customer": customer,
            "site_address": address,
            "project_type": project_type,
            "status": ProjectStatus.WAITING_FOR_ESTIMATE,
            "important_instructions": instructions,
            "created_by": owner,
        },
    )
    return project


def _scope_item(project, area_name, description, sequence, **fields):
    area, _ = Area.objects.get_or_create(
        project=project,
        name=area_name,
        defaults={"sequence": sequence},
    )
    scope_item, _ = ScopeItem.objects.get_or_create(
        area=area,
        description=description,
        defaults=fields,
    )
    return scope_item


def _priced_estimate(project, user, tier, lines, terms):
    estimate = estimate_services.start_estimate(project, user)
    if estimate.proposals.exists():
        return estimate

    estimate.tier = tier
    estimate.labor_allocation_percent = Decimal("30.00")
    estimate.material_allocation_percent = Decimal("10.00")
    estimate.office_cost_percent = Decimal("10.00")
    estimate.terms = terms
    estimate.prepared_by = user
    estimate.save()

    for sequence, (scope_item, unit_price, quantity, material_cost) in enumerate(lines):
        estimate_item, _ = EstimateItem.objects.get_or_create(
            estimate=estimate,
            scope_item=scope_item,
            defaults={
                "description": scope_item.description,
                "unit_price": Decimal(unit_price),
                "quantity": Decimal(quantity),
                "optional": scope_item.optional,
                "estimated_material_cost": Decimal(material_cost),
                "sequence": sequence,
            },
        )
        if estimate_item.unit_price == 0:
            estimate_item.description = scope_item.description
            estimate_item.unit_price = Decimal(unit_price)
            estimate_item.quantity = Decimal(quantity)
            estimate_item.optional = scope_item.optional
            estimate_item.estimated_material_cost = Decimal(material_cost)
            estimate_item.sequence = sequence
            estimate_item.save()
    return estimate


def _proposal(estimate, user):
    approved = estimate.proposals.filter(status=ProposalStatus.APPROVED).first()
    if approved:
        return approved
    sent = estimate.proposals.filter(status=ProposalStatus.SENT).order_by("-version").first()
    if sent and (sent.expires_at is None or sent.expires_at > timezone.now()):
        return sent
    return estimate_services.create_proposal(estimate, user)[0]


class Command(BaseCommand):
    help = "Create demo users, customers, projects, estimates, proposals and work orders."

    def add_arguments(self, parser):
        parser.add_argument("--password", required=True, help="Password for all demo users.")
        parser.add_argument(
            "--force", action="store_true", help="Allow running when DEBUG is false."
        )

    @transaction.atomic
    def handle(self, *args, password, force, **options):
        if not settings.DEBUG and not force:
            raise CommandError("Refusing to seed demo data with DEBUG=false (use --force).")

        for email, name, role, locale in DEMO_USERS:
            user, created = User.objects.get_or_create(
                email=email,
                defaults={
                    "name": name,
                    "role": role,
                    "locale": locale,
                    "is_staff": role == Role.OWNER,
                },
            )
            if created:
                user.set_password(password)
                user.save()
            self.stdout.write(f"{'created' if created else 'exists '}  {role:<13} {email}")

        tiers = {}
        for sequence, (name, description) in enumerate(DEMO_TIERS):
            tier, _ = QualityTier.objects.get_or_create(
                name=name, defaults={"description": description, "sequence": sequence}
            )
            tiers[name] = tier

        users = {
            email: User.objects.get(email=email)
            for email, _, _, _ in DEMO_USERS
        }
        owner = users["owner@demo.local"]
        estimator = users["estimator@demo.local"]
        customer_specs = [
            ("Demo Customer", "customer@demo.local", "555-0100", "Casey Demo"),
            ("Rivera Demo Customer", "rivera@demo.local", "555-0101", "Riley Rivera"),
            ("Chen Demo Customer", "chen@demo.local", "555-0102", "Morgan Chen"),
            ("Park Demo Customer", "park@demo.local", "555-0103", "Jamie Park"),
        ]
        customers = {}
        for name, email, phone, account_name in customer_specs:
            customer = _customer(name, email, phone)
            _customer_account(
                f"portal+{email}",
                account_name,
                customer,
                password,
            )
            customers[email] = customer

        smith = _project(
            customers["customer@demo.local"],
            "Demo: Smith kitchen and hallway",
            "123 Example St, Springfield",
            ProjectType.INTERIOR,
            owner,
            "Dog in backyard. Use side gate. No work before 9am.",
        )
        smith_walls = _scope_item(
            smith,
            "Kitchen",
            "Walls - two coats",
            0,
            prep="Patch nail holes, sand",
            products="Example Interior Eggshell",
            color="Swiss Coffee",
            sheen="Eggshell",
            unit="sq ft",
            quantity=420,
        )
        smith_cabinets = _scope_item(
            smith,
            "Kitchen",
            "Cabinet doors",
            0,
            optional=True,
            prep="Degrease, scuff sand, prime",
            products="Example Cabinet Enamel",
            sheen="Semi-gloss",
            unit="doors",
            quantity=18,
        )
        _scope_item(smith, "Hallway", "Ceiling", 1, included=False)
        smith_trim = _scope_item(
            smith,
            "Hallway",
            "Walls and trim",
            1,
            prep="Caulk trim gaps",
            products="Example Interior Satin",
            color="Agreeable Gray",
            sheen="Satin",
            unit="sq ft",
            quantity=200,
        )
        smith_estimate = _priced_estimate(
            smith,
            estimator,
            tiers["Standard"],
            [
                (smith_walls, "4.50", "420", "400.00"),
                (smith_cabinets, "25.00", "18", "150.00"),
                (smith_trim, "3.25", "200", "100.00"),
            ],
            "Demo terms: schedule and colors confirmed before work begins.",
        )
        _proposal(smith_estimate, estimator)

        rivera = _project(
            customers["rivera@demo.local"],
            "Demo: Rivera exterior repaint",
            "456 Example Ave, Springfield",
            ProjectType.EXTERIOR,
            owner,
            "Cover garden beds and protect the front walk.",
        )
        rivera_siding = _scope_item(
            rivera,
            "Front elevation",
            "Wash, prep, and paint siding",
            0,
            prep="Wash, scrape loose paint, spot prime",
            products="Example Exterior Acrylic",
            color="Harbor Gray",
            sheen="Satin",
            unit="sq ft",
            quantity=1800,
        )
        rivera_trim = _scope_item(
            rivera,
            "Front elevation",
            "Paint fascia and trim",
            0,
            prep="Scrape and caulk",
            products="Example Exterior Enamel",
            color="Bright White",
            sheen="Semi-gloss",
            unit="linear ft",
            quantity=500,
        )
        rivera_door = _scope_item(
            rivera,
            "Entry",
            "Paint front door",
            1,
            optional=True,
            prep="Sand and prime",
            products="Example Exterior Enamel",
            color="Deep Blue",
            sheen="Semi-gloss",
            unit="door",
            quantity=1,
        )
        rivera_estimate = _priced_estimate(
            rivera,
            estimator,
            tiers["Premium"],
            [
                (rivera_siding, "2.50", "1800", "600.00"),
                (rivera_trim, "2.40", "500", "250.00"),
                (rivera_door, "850.00", "1", "100.00"),
            ],
            "Demo terms: weather permitting; customer approves final colors.",
        )
        rivera_proposal = _proposal(rivera_estimate, estimator)
        approval_data = ApproveIn(
            signer_name="Riley Rivera",
            signature="Riley Rivera",
            selected_optional_item_ids=[],
            accept_terms=True,
        )
        approval, _ = estimate_services.approve_customer_proposal(
            rivera_proposal.id,
            customers["rivera@demo.local"].id,
            approval_data,
            ip_address=None,
            user_agent="seed_demo",
        )
        work_order = approval.work_order
        for index, email in enumerate(
            ("employee1@demo.local", "employee2@demo.local", "sub@demo.local")
        ):
            defaults = {
                "is_person_in_charge": index == 0,
                "labor_budget": Decimal("800.00") if email == "sub@demo.local" else None,
                "estimated_hours": Decimal("24.00") if email == "sub@demo.local" else None,
            }
            WorkOrderAssignment.objects.get_or_create(
                work_order=work_order,
                user=users[email],
                defaults=defaults,
            )
        if work_order.status == WorkOrderStatus.AWAITING_ASSIGNMENT:
            work_order.status = WorkOrderStatus.SCHEDULED
            work_order.start_date = timezone.localdate() + timedelta(days=7)
            work_order.arrival_time = time(9, 0)
            work_order.estimated_working_days = 4
            work_order.completion_deadline = work_order.start_date + timedelta(days=4)
            work_order.allowed_work_window = "Weekdays, 9 AM-5 PM"
            work_order.save()

        chen = _project(
            customers["chen@demo.local"],
            "Demo: Chen bedroom refresh",
            "789 Example Rd, Springfield",
            ProjectType.INTERIOR,
            owner,
            "Keep the hallway clear for the family.",
        )
        chen_walls = _scope_item(
            chen,
            "Bedroom",
            "Repair and paint walls",
            0,
            prep="Patch small holes and sand",
            products="Example Interior Matte",
            color="Soft Sage",
            sheen="Matte",
            unit="sq ft",
            quantity=350,
        )
        chen_ceiling = _scope_item(
            chen,
            "Bedroom",
            "Paint ceiling",
            0,
            prep="Spot prime stains",
            products="Example Ceiling Paint",
            color="Ceiling White",
            sheen="Flat",
            unit="sq ft",
            quantity=120,
        )
        _priced_estimate(
            chen,
            estimator,
            tiers["Standard"],
            [
                (chen_walls, "3.50", "350", "160.00"),
                (chen_ceiling, "2.75", "120", "60.00"),
            ],
            "Demo terms: furniture moved to room center before arrival.",
        )

        _project(
            customers["park@demo.local"],
            "Demo: Park living room estimate queue",
            "321 Sample Blvd, Springfield",
            ProjectType.BOTH,
            owner,
            "Confirm access and furniture protection during the visit.",
        )
        self.stdout.write(
            self.style.SUCCESS(
                "Demo data ready: four customer accounts, four projects, "
                "three estimates, two proposals, one assigned work order."
            )
        )
        self.stdout.write("All demo accounts use the password supplied with --password.")

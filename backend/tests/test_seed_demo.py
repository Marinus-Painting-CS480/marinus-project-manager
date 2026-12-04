from io import StringIO

import pytest
from django.core.management import call_command

from apps.accounts.models import Role, User
from apps.estimates.models import Approval, Estimate, Proposal, QualityTier
from apps.projects.models import Customer, Project, ProjectStatus
from apps.workorders.models import WorkOrder, WorkOrderAssignment


@pytest.mark.django_db
def test_seed_demo_creates_a_repeatable_workflow_dataset(settings):
    settings.DEBUG = True
    output = StringIO()
    password = "Local-Demo-Password-2026!"

    call_command("seed_demo", password=password, stdout=output)
    first_counts = {
        "users": User.objects.count(),
        "customers": Customer.objects.filter(email__endswith="@demo.local").count(),
        "projects": Project.objects.filter(title__startswith="Demo:").count(),
        "estimates": Estimate.objects.filter(project__title__startswith="Demo:").count(),
        "proposals": Proposal.objects.filter(
            estimate__project__title__startswith="Demo:"
        ).count(),
        "approvals": Approval.objects.filter(
            proposal__estimate__project__title__startswith="Demo:"
        ).count(),
        "work_orders": WorkOrder.objects.filter(
            project__title__startswith="Demo:"
        ).count(),
        "assignments": WorkOrderAssignment.objects.filter(
            work_order__project__title__startswith="Demo:"
        ).count(),
    }

    assert all(
        user.check_password(password)
        for user in User.objects.filter(email__endswith="@demo.local")
    )
    assert User.objects.filter(
        role=Role.CUSTOMER,
        customer__email__in=[
            "customer@demo.local",
            "rivera@demo.local",
            "chen@demo.local",
            "park@demo.local",
        ],
    ).count() == 4
    assert first_counts["projects"] == 4
    assert first_counts["estimates"] == 3
    assert first_counts["proposals"] == 2
    assert first_counts["approvals"] == 1
    assert first_counts["work_orders"] == 1
    assert first_counts["assignments"] == 3
    rivera = Project.objects.get(title="Demo: Rivera exterior repaint")
    assert rivera.status == ProjectStatus.APPROVED
    rivera_work_order = WorkOrder.objects.get(project=rivera)
    assert WorkOrderAssignment.objects.filter(
        work_order=rivera_work_order,
        user__email__in=[
            "employee1@demo.local",
            "employee2@demo.local",
            "sub@demo.local",
        ],
    ).count() == 3
    assert QualityTier.objects.filter(active=True).count() >= 3

    call_command("seed_demo", password=password, stdout=StringIO())
    second_counts = {
        "users": User.objects.count(),
        "customers": Customer.objects.filter(email__endswith="@demo.local").count(),
        "projects": Project.objects.filter(title__startswith="Demo:").count(),
        "estimates": Estimate.objects.filter(project__title__startswith="Demo:").count(),
        "proposals": Proposal.objects.filter(
            estimate__project__title__startswith="Demo:"
        ).count(),
        "approvals": Approval.objects.filter(
            proposal__estimate__project__title__startswith="Demo:"
        ).count(),
        "work_orders": WorkOrder.objects.filter(
            project__title__startswith="Demo:"
        ).count(),
        "assignments": WorkOrderAssignment.objects.filter(
            work_order__project__title__startswith="Demo:"
        ).count(),
    }
    assert second_counts == first_counts

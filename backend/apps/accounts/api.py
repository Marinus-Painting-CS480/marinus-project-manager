"""Sign-in with Django session cookies (same origin as the React app) and user lookups."""

from typing import Literal

from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from django.core.validators import validate_email
from django.db import IntegrityError, transaction
from django.middleware.csrf import get_token
from django.shortcuts import get_object_or_404
from ninja import Field, Router, Schema, Status
from ninja.errors import HttpError
from ninja.throttling import AnonRateThrottle

from apps.accounts.models import Role, User
from apps.accounts.permissions import require_office, require_owner
from apps.common.csrf import enforce_csrf
from apps.projects.models import Customer

router = Router()


class CsrfOut(Schema):
    csrf_token: str


class LoginIn(Schema):
    email: str
    password: str


class SignupIn(Schema):
    name: str = Field(..., min_length=1, max_length=150)
    email: str = Field(..., min_length=3, max_length=254)
    password: str
    role: Literal["employee", "customer"] = "employee"


class MeOut(Schema):
    id: int
    email: str
    name: str
    role: str
    customer_id: int | None
    locale: str
    is_staff: bool


class MeUpdateIn(Schema):
    locale: Literal["en", "es"]


class UserOut(Schema):
    id: int
    name: str
    email: str
    role: str
    customer_id: int | None


class UserRoleUpdateIn(Schema):
    role: Role
    customer_id: int | None = None


@router.get("/auth/csrf", auth=None, response=CsrfOut, tags=["auth"])
def csrf(request):
    """Sets the `csrftoken` cookie. Call once when the app loads, before any POST."""
    return {"csrf_token": get_token(request)}


@router.post(
    "/auth/login",
    auth=None,
    response=MeOut,
    tags=["auth"],
    throttle=[AnonRateThrottle("10/m")],
)
def login_view(request, payload: LoginIn):
    enforce_csrf(request)
    user = authenticate(request, username=payload.email.strip(), password=payload.password)
    if user is None:  # also None for inactive users
        raise HttpError(401, "Invalid email or password.")
    login(request, user)
    return user


@router.post(
    "/auth/signup",
    auth=None,
    response={201: MeOut},
    tags=["auth"],
    throttle=[AnonRateThrottle("5/h")],
)
def signup(request, payload: SignupIn):
    enforce_csrf(request)

    name = payload.name.strip()
    email = payload.email.strip().lower()
    if not name:
        raise HttpError(422, "Name is required.")
    try:
        validate_email(email)
    except ValidationError as exc:
        raise HttpError(422, "Enter a valid email address.") from exc

    if User.objects.filter(email__iexact=email).exists():
        raise HttpError(409, "An account with that email already exists.")

    role = Role(payload.role)
    new_user = User(email=email, name=name, role=role)
    try:
        validate_password(payload.password, user=new_user)
    except ValidationError as exc:
        raise HttpError(400, "Choose a stronger password.") from exc

    try:
        with transaction.atomic():
            new_user = User.objects.create_user(
                email=email,
                name=name,
                password=payload.password,
                role=role,
            )
    except IntegrityError as exc:
        raise HttpError(409, "An account with that email already exists.") from exc

    login(request, new_user)
    return Status(201, new_user)


@router.post("/auth/logout", response={204: None}, tags=["auth"])
def logout_view(request):
    logout(request)
    return 204, None


@router.get("/auth/me", response=MeOut, tags=["auth"])
def me(request):
    return request.user


@router.patch("/auth/me", response=MeOut, tags=["auth"])
def update_me(request, payload: MeUpdateIn):
    request.user.locale = payload.locale
    request.user.save(update_fields=["locale"])
    return request.user


@router.get("/users", response=list[UserOut], tags=["users"])
def list_users(request, role: Role | None = None):
    """Active users, e.g. `?role=employee` for the crew picker. Office staff only."""
    require_office(request)
    users = User.objects.filter(is_active=True).select_related("customer")
    if role:
        users = users.filter(role=role)
    return users


@router.patch("/users/{user_id}", response=UserOut, tags=["users"])
def update_user_role(request, user_id: int, payload: UserRoleUpdateIn):
    """Change a user's app role. Only owners can manage roles."""
    require_owner(request)

    with transaction.atomic():
        owner_ids = list(
            User.objects.select_for_update()
            .filter(role=Role.OWNER, is_active=True)
            .order_by("id")
            .values_list("id", flat=True)
        )
        user = get_object_or_404(User.objects.select_for_update(), pk=user_id)
        if (
            user.is_active
            and user.role == Role.OWNER
            and payload.role != Role.OWNER
            and len(owner_ids) <= 1
        ):
            raise HttpError(409, "The last active owner cannot be demoted.")

        if payload.role == Role.CUSTOMER:
            updates = payload.dict(exclude_unset=True)
            customer_id = updates.get("customer_id", user.customer_id)
            customer = (
                get_object_or_404(Customer.objects.select_for_update(), pk=customer_id)
                if customer_id is not None
                else None
            )
            if customer and User.objects.filter(customer=customer).exclude(pk=user.pk).exists():
                raise HttpError(409, "That customer is already linked to another account.")
            user.customer = customer
        elif payload.customer_id is not None:
            raise HttpError(422, "Only customer accounts can be linked to a customer record.")
        else:
            user.customer = None

        user.role = payload.role
        user.save(update_fields=["role", "customer"])
    return user

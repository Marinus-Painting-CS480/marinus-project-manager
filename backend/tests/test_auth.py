import json

from apps.accounts.models import Role, User
from apps.projects.models import Customer


def test_csrf_endpoint_sets_cookie(client, db):
    response = client.get("/api/auth/csrf")
    assert response.status_code == 200
    assert "csrftoken" in response.cookies


def test_login_and_me(api_client, owner):
    client = api_client()
    response = client.post_json(
        "/api/auth/login", {"email": "OWNER@test.local", "password": "pw-12345-test"}
    )
    assert response.status_code == 200
    assert response.json()["role"] == "owner"
    assert client.get("/api/auth/me").json()["email"] == "owner@test.local"


def test_wrong_password_is_rejected(api_client, owner):
    response = api_client().post_json(
        "/api/auth/login", {"email": "owner@test.local", "password": "wrong"}
    )
    assert response.status_code == 401


def test_inactive_user_cannot_sign_in(api_client, db):
    User.objects.create_user(
        email="gone@test.local", name="Gone", password="pw-12345-test", is_active=False
    )
    response = api_client().post_json(
        "/api/auth/login", {"email": "gone@test.local", "password": "pw-12345-test"}
    )
    assert response.status_code == 401


def test_signup_creates_and_signs_in_an_employee(api_client, db):
    client = api_client()
    client.get("/api/auth/csrf")
    csrf_token = client.cookies["csrftoken"].value

    response = client.post(
        "/api/auth/signup",
        data=json.dumps(
            {
                "email": "  New.Employee@Example.com ",
                "name": "  New Employee  ",
                "password": "J9#strong-passphrase!",
                "role": "employee",
            }
        ),
        content_type="application/json",
        HTTP_X_CSRFTOKEN=csrf_token,
    )

    assert response.status_code == 201
    assert response.json()["role"] == Role.EMPLOYEE
    assert response.json()["email"] == "new.employee@example.com"
    assert response.json()["name"] == "New Employee"
    assert client.get("/api/auth/me").json()["id"] == response.json()["id"]
    user = User.objects.get(email="new.employee@example.com")
    assert user.check_password("J9#strong-passphrase!")
    assert not user.is_staff


def test_signup_can_create_customer_but_never_an_office_account(api_client, db):
    client = api_client()
    client.get("/api/auth/csrf")
    csrf_token = client.cookies["csrftoken"].value

    customer = client.post(
        "/api/auth/signup",
        data=json.dumps(
            {
                "email": "new.customer@example.com",
                "name": "New Customer",
                "password": "J9#strong-passphrase!",
                "role": "customer",
            }
        ),
        content_type="application/json",
        HTTP_X_CSRFTOKEN=csrf_token,
    )
    assert customer.status_code == 201
    assert customer.json()["role"] == Role.CUSTOMER
    assert customer.json()["customer_id"] is None

    client.logout()
    client.get("/api/auth/csrf")
    csrf_token = client.cookies["csrftoken"].value
    office_signup = client.post(
        "/api/auth/signup",
        data=json.dumps(
            {
                "email": "not.owner@example.com",
                "name": "Not Owner",
                "password": "J9#strong-passphrase!",
                "role": "owner",
            }
        ),
        content_type="application/json",
        HTTP_X_CSRFTOKEN=csrf_token,
    )
    assert office_signup.status_code == 422
    assert not User.objects.filter(email="not.owner@example.com").exists()


def test_signup_rejects_duplicate_email_case_insensitively(api_client, owner):
    client = api_client()
    client.get("/api/auth/csrf")
    csrf_token = client.cookies["csrftoken"].value

    response = client.post(
        "/api/auth/signup",
        data=json.dumps(
            {
                "email": "OWNER@test.local",
                "name": "Another Owner",
                "password": "J9#strong-passphrase!",
            }
        ),
        content_type="application/json",
        HTTP_X_CSRFTOKEN=csrf_token,
    )

    assert response.status_code == 409
    assert User.objects.count() == 1


def test_signup_rejects_weak_password(api_client, db):
    client = api_client()
    client.get("/api/auth/csrf")
    csrf_token = client.cookies["csrftoken"].value

    response = client.post(
        "/api/auth/signup",
        data=json.dumps(
            {"email": "new@test.local", "name": "New User", "password": "password"}
        ),
        content_type="application/json",
        HTTP_X_CSRFTOKEN=csrf_token,
    )

    assert response.status_code == 400
    assert User.objects.count() == 0


def test_api_requires_sign_in(api_client, db):
    assert api_client().get("/api/auth/me").status_code == 401
    assert api_client().get("/api/projects").status_code == 401


def test_logout(api_client, owner):
    client = api_client(owner)
    assert client.post("/api/auth/logout").status_code == 204
    assert client.get("/api/auth/me").status_code == 401


def test_change_language(api_client, employee):
    response = api_client(employee).patch_json("/api/auth/me", {"locale": "es"})
    assert response.json()["locale"] == "es"


def test_only_office_can_list_users(api_client, owner, employee):
    assert api_client(employee).get("/api/users").status_code == 403
    users = api_client(owner).get(f"/api/users?role={Role.EMPLOYEE}").json()
    assert [u["email"] for u in users] == ["worker1@test.local"]


def test_only_owner_can_change_user_roles(api_client, owner, employee):
    response = api_client(employee).patch_json(
        f"/api/users/{employee.id}", {"role": Role.OWNER}
    )
    assert response.status_code == 403
    employee.refresh_from_db()
    assert employee.role == Role.EMPLOYEE

    response = api_client(owner).patch_json(
        f"/api/users/{employee.id}", {"role": Role.ESTIMATOR}
    )
    assert response.status_code == 200
    assert response.json()["role"] == Role.ESTIMATOR


def test_owner_can_correct_account_type_and_link_customer_record(api_client, owner, employee):
    customer = Customer.objects.create(name="Linked Customer", email="worker1@test.local")
    response = api_client(owner).patch_json(
        f"/api/users/{employee.id}",
        {"role": Role.CUSTOMER, "customer_id": customer.id},
    )
    assert response.status_code == 200
    assert response.json()["role"] == Role.CUSTOMER
    assert response.json()["customer_id"] == customer.id

    response = api_client(owner).patch_json(
        f"/api/users/{employee.id}", {"role": Role.EMPLOYEE}
    )
    assert response.status_code == 200
    assert response.json()["customer_id"] is None


def test_customer_record_cannot_be_linked_to_multiple_accounts(api_client, owner, employee):
    customer = Customer.objects.create(name="Linked Customer")
    other = User.objects.create_user(
        email="other@test.local", name="Other", password="pw-12345-test", role=Role.CUSTOMER
    )
    response = api_client(owner).patch_json(
        f"/api/users/{employee.id}",
        {"role": Role.CUSTOMER, "customer_id": customer.id},
    )
    assert response.status_code == 200

    response = api_client(owner).patch_json(
        f"/api/users/{other.id}",
        {"role": Role.CUSTOMER, "customer_id": customer.id},
    )
    assert response.status_code == 409
    other.refresh_from_db()
    assert other.customer_id is None


def test_last_active_owner_cannot_be_demoted(api_client, owner):
    response = api_client(owner).patch_json(
        f"/api/users/{owner.id}", {"role": Role.EMPLOYEE}
    )
    assert response.status_code == 409
    owner.refresh_from_db()
    assert owner.role == Role.OWNER

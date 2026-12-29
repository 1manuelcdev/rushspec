from concurrent.futures import ThreadPoolExecutor
from threading import Barrier

from fastapi import HTTPException
from fastapi.testclient import TestClient

from app.modules.auth.service import password_hasher
from app.modules.requirements import router as requirements_router
from app.modules.users.models import User
from sqlalchemy.orm import Session
from tests.test_auth import csrf_header


def sign_in(client: TestClient, email: str = "admin@example.com") -> None:
    response = client.post(
        "/api/auth/login",
        json={"email": email, "password": "test-password-long"},
    )
    assert response.status_code == 200


def create_project(client: TestClient, name: str = "Projeto") -> dict:
    response = client.post(
        "/api/projects",
        json={"name": name, "type": "personal"},
        headers=csrf_header(client),
    )
    assert response.status_code == 201, response.text
    return response.json()


def test_modules_can_be_managed_and_reordered(client: TestClient) -> None:
    assert client.get("/api/projects/projeto/modules").status_code == 401
    sign_in(client)
    project = create_project(client)
    path = f"/api/projects/{project['slug']}/modules"
    assert client.post(path, json={"name": "Auth"}).status_code == 403

    headers = csrf_header(client)
    first = client.post(path, json={"name": "Autenticação"}, headers=headers)
    second = client.post(
        path,
        json={"name": "Projetos", "description": "Gestão do workspace"},
        headers=headers,
    )
    assert first.status_code == 201
    assert second.status_code == 201
    assert [module["position"] for module in client.get(path).json()] == [1, 2]

    first_id = first.json()["id"]
    second_id = second.json()["id"]
    assert client.get(f"{path}/{first_id}").json()["name"] == "Autenticação"
    assert (
        client.put(
            f"{path}/order",
            json={"module_ids": [second_id, second_id]},
            headers=headers,
        ).status_code
        == 422
    )
    assert (
        client.put(
            f"{path}/order",
            json={"module_ids": [first_id]},
            headers=headers,
        ).status_code
        == 422
    )
    reordered = client.put(
        f"{path}/order",
        json={"module_ids": [second_id, first_id]},
        headers=headers,
    )
    assert [module["id"] for module in reordered.json()] == [second_id, first_id]
    assert [module["position"] for module in reordered.json()] == [1, 2]

    updated = client.patch(
        f"{path}/{first_id}",
        json={"name": "Acesso", "description": "Login privado"},
        headers=headers,
    )
    assert updated.json()["name"] == "Acesso"
    assert updated.json()["description"] == "Login privado"


def test_requirements_search_filter_edit_delete_and_keep_sequence(
    client: TestClient,
) -> None:
    sign_in(client)
    headers = csrf_header(client)
    project = create_project(client)
    other_project = create_project(client, "Outro projeto")
    module = client.post(
        f"/api/projects/{project['slug']}/modules",
        json={"name": "Acesso"},
        headers=headers,
    ).json()
    other_module = client.post(
        f"/api/projects/{other_project['slug']}/modules",
        json={"name": "Financeiro"},
        headers=headers,
    ).json()
    path = f"/api/projects/{project['slug']}/requirements"
    payload = {
        "type": "RF",
        "title": "Autenticação por e-mail",
        "description": "Validar as credenciais informadas pelo administrador.",
        "module_id": module["id"],
        "acceptance_criteria": ["Aceitar credenciais válidas", "Rejeitar senha inválida"],
    }

    assert client.post(path, json=payload).status_code == 403
    invalid_module = client.post(
        path, json={**payload, "module_id": other_module["id"]}, headers=headers
    )
    assert invalid_module.status_code == 422

    first_response = client.post(path, json=payload, headers=headers)
    assert first_response.status_code == 201, first_response.text
    first = first_response.json()
    assert first["identifier"] == "RF-001"
    assert first["priority"] == "medium"
    assert first["status"] == "draft"
    assert first["module_name"] == "Acesso"
    assert first["acceptance_criteria"] == payload["acceptance_criteria"]

    non_functional = client.post(
        path,
        json={"type": "RNF", "title": "Resposta em até um segundo"},
        headers=headers,
    ).json()
    business_rule = client.post(
        path,
        json={"type": "RN", "title": "Acesso restrito", "module_id": None},
        headers=headers,
    ).json()
    assert non_functional["identifier"] == "RNF-001"
    assert business_rule["identifier"] == "RN-001"
    assert business_rule["module_id"] is None
    other_requirement = client.post(
        f"/api/projects/{other_project['slug']}/requirements",
        json={"type": "RF", "title": "Outro requisito"},
        headers=headers,
    ).json()
    assert other_requirement["identifier"] == "RF-001"

    assert client.get(path, params={"q": "rf-001"}).json()[0]["id"] == first["id"]
    assert (
        client.get(path, params={"q": "credenciais informadas"}).json()[0]["id"]
        == first["id"]
    )
    filtered = client.get(
        path,
        params={"type": "RF", "module_id": module["id"], "priority": "medium", "status": "draft"},
    ).json()
    assert [item["identifier"] for item in filtered] == ["RF-001"]

    updated_response = client.patch(
        f"{path}/{first['id']}",
        json={
            **payload,
            "priority": "critical",
            "status": "in_progress",
            "acceptance_criteria": ["Rejeitar senha inválida", "Salvar o acesso válido"],
        },
        headers=headers,
    )
    assert updated_response.status_code == 200, updated_response.text
    updated = updated_response.json()
    assert updated["identifier"] == "RF-001"
    assert updated["priority"] == "critical"
    assert updated["status"] == "in_progress"
    assert updated["updated_at"] != first["updated_at"]
    assert updated["acceptance_criteria"] == [
        "Rejeitar senha inválida",
        "Salvar o acesso válido",
    ]
    assert (
        client.patch(
            f"{path}/{first['id']}",
            json={**payload, "type": "RN"},
            headers=headers,
        ).status_code
        == 409
    )

    assert client.delete(f"{path}/{first['id']}", headers=headers).status_code == 204
    recreated = client.post(path, json=payload, headers=headers).json()
    assert recreated["identifier"] == "RF-002"


def test_deleting_a_module_keeps_requirements_as_project_wide(
    client: TestClient,
) -> None:
    sign_in(client)
    headers = csrf_header(client)
    project = create_project(client)
    root = f"/api/projects/{project['slug']}"
    module = client.post(
        f"{root}/modules", json={"name": "Módulo temporário"}, headers=headers
    ).json()
    requirement = client.post(
        f"{root}/requirements",
        json={"type": "RN", "title": "Regra transversal", "module_id": module["id"]},
        headers=headers,
    ).json()

    assert client.delete(f"{root}/modules/{module['id']}", headers=headers).status_code == 204
    saved = client.get(f"{root}/requirements/{requirement['id']}").json()
    assert saved["id"] == requirement["id"]
    assert saved["module_id"] is None
    assert saved["module_name"] is None


def test_concurrent_requirement_creation_reserves_distinct_identifiers(
    client: TestClient,
) -> None:
    sign_in(client)
    project = create_project(client)
    path = f"/api/projects/{project['slug']}/requirements"
    headers = csrf_header(client)
    cookies = dict(client.cookies)
    barrier = Barrier(6)

    def create(index: int) -> dict:
        with TestClient(client.app, cookies=cookies) as browser:
            barrier.wait(timeout=10)
            response = browser.post(
                path,
                json={"type": "RF", "title": f"Requisito {index}"},
                headers=headers,
            )
            assert response.status_code == 201, response.text
            return response.json()

    with ThreadPoolExecutor(max_workers=6) as executor:
        created = list(executor.map(create, range(6)))
    assert sorted(item["identifier"] for item in created) == [
        "RF-001",
        "RF-002",
        "RF-003",
        "RF-004",
        "RF-005",
        "RF-006",
    ]


def test_failed_creation_rolls_back_reserved_identifier(
    client: TestClient, monkeypatch
) -> None:
    sign_in(client)
    project = create_project(client)
    path = f"/api/projects/{project['slug']}/requirements"
    reserve = requirements_router.reserve_identifier

    def fail_after_reserving(*args, **kwargs):
        reserve(*args, **kwargs)
        raise HTTPException(409, "Falha simulada.")

    monkeypatch.setattr(requirements_router, "reserve_identifier", fail_after_reserving)
    failed = client.post(
        path,
        json={"type": "RF", "title": "Não persistir"},
        headers=csrf_header(client),
    )
    assert failed.status_code == 409
    monkeypatch.setattr(requirements_router, "reserve_identifier", reserve)
    created = client.post(
        path,
        json={"type": "RF", "title": "Primeiro requisito"},
        headers=csrf_header(client),
    )
    assert created.status_code == 201
    assert created.json()["identifier"] == "RF-001"


def test_specification_routes_are_scoped_to_owner_and_live_projects(
    client: TestClient,
) -> None:
    sign_in(client)
    headers = csrf_header(client)
    project = create_project(client)
    module_path = f"/api/projects/{project['slug']}/modules"
    module = client.post(module_path, json={"name": "Privado"}, headers=headers).json()
    requirement = client.post(
        f"/api/projects/{project['slug']}/requirements",
        json={"type": "RF", "title": "Privado"},
        headers=headers,
    ).json()

    with Session(client.app.state.test_engine) as session:
        session.add(
            User(
                email="other@example.com",
                password_hash=password_hasher.hash("test-password-long"),
            )
        )
        session.commit()
    with TestClient(client.app) as other:
        sign_in(other, "other@example.com")
        assert other.get(module_path).status_code == 404
        assert (
            other.get(
                f"/api/projects/{project['slug']}/requirements/{requirement['id']}"
            ).status_code
            == 404
        )

    assert client.delete(f"/api/projects/{project['slug']}", headers=headers).status_code == 204
    assert client.get(module_path).status_code == 404
    assert client.get(f"/api/projects/{project['slug']}/requirements").status_code == 404

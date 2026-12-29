from concurrent.futures import ThreadPoolExecutor
from threading import Barrier

from fastapi import HTTPException
from fastapi.testclient import TestClient
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.modules.auth.service import password_hasher
from app.modules.ideas import router as ideas_router
from app.modules.projects.models import Project
from app.modules.users.models import User
from tests.test_auth import csrf_header


def sign_in(client, email="admin@example.com"):
    assert (
        client.post(
            "/api/auth/login",
            json={
                "email": email,
                "password": "test-password-long",
            },
        ).status_code
        == 200
    )


def test_project_lifecycle_and_protection(client):
    payload = {"name": "Visão geral", "type": "commercial", "description": "Catálogo"}
    assert client.get("/api/projects").status_code == 401
    assert client.post("/api/projects", json=payload).status_code == 401
    sign_in(client)
    assert client.post("/api/projects", json=payload).status_code == 403
    headers = csrf_header(client)
    first = client.post("/api/projects", json=payload, headers=headers)
    assert first.status_code == 201, first.text
    assert first.json()["slug"] == "visao-geral"
    second = client.post("/api/projects", json=payload, headers=headers)
    assert second.json()["slug"] == "visao-geral-2"
    path = "/api/projects/visao-geral"
    updated = {
        **payload,
        "name": "Novo nome",
        "objective": "Entregar MVP",
        "status": "archived",
    }
    assert client.put(path, json=updated).status_code == 403
    assert (
        client.put(path, json=updated, headers=headers).json()["slug"] == "visao-geral"
    )
    assert client.get("/api/projects", params={"q": "novo"}).json() == []
    archived = client.get(
        "/api/projects",
        params={"q": "CATÁLOGO", "status": "archived", "type": "commercial"},
    ).json()
    assert [record["name"] for record in archived] == ["Novo nome"]
    assert client.get(path).json()["objective"] == "Entregar MVP"
    assert (
        client.put(
            path, json={**updated, "status": "planning"}, headers=headers
        ).status_code
        == 200
    )
    assert client.delete(path).status_code == 403
    assert client.delete(path, headers=headers).status_code == 204
    assert client.get(path).status_code == 404
    assert (
        client.post("/api/projects", json=payload, headers=headers).json()["slug"]
        == "visao-geral-3"
    )


def test_idea_lifecycle_and_search(client):
    sign_in(client)
    payload = {"title": "Mapa", "description": "Mapa das feiras", "tags": ["cidade"]}
    headers = csrf_header(client)
    assert client.post("/api/ideas", json=payload).status_code == 403
    idea = client.post("/api/ideas", json=payload, headers=headers).json()
    assert idea["status"] == "draft"
    path = f"/api/ideas/{idea['id']}"
    assert (
        client.get("/api/ideas", params={"q": "FEIRAS", "tag": "cidade"}).json()[0][
            "id"
        ]
        == idea["id"]
    )
    assert client.get("/api/ideas", params={"tag": "outro"}).json() == []
    assert (
        client.put(
            path, json={**payload, "status": "archived"}, headers=headers
        ).status_code
        == 200
    )
    assert client.get("/api/ideas").json() == []
    assert client.get("/api/ideas?status=archived").json()[0]["id"] == idea["id"]
    assert (
        client.post(
            f"{path}/convert",
            json={"name": "Mapa", "type": "personal"},
            headers=headers,
        ).status_code
        == 409
    )
    assert (
        client.put(
            path, json={**payload, "status": "validated"}, headers=headers
        ).status_code
        == 200
    )
    assert client.delete(path, headers=headers).status_code == 204
    assert client.get(path).status_code == 404


def test_conversion_is_unique_and_preserves_source_after_delete(client):
    sign_in(client)
    headers = csrf_header(client)
    idea = client.post("/api/ideas", json={"title": "Origem"}, headers=headers).json()
    path = f"/api/ideas/{idea['id']}"
    payload = {"name": "Projeto da ideia", "type": "personal"}
    assert client.post(f"{path}/convert", json=payload).status_code == 403
    barrier = Barrier(2)
    cookies = dict(client.cookies)

    def convert():
        with TestClient(client.app, cookies=cookies) as browser:
            barrier.wait(timeout=5)
            return browser.post(f"{path}/convert", json=payload, headers=headers)

    with ThreadPoolExecutor(max_workers=2) as executor:
        first, second = list(executor.map(lambda _: convert(), range(2)))
    assert sorted([first.status_code, second.status_code]) == [201, 409]
    project = (first if first.status_code == 201 else second).json()
    assert project["idea_id"] == idea["id"]
    converted = client.get(path).json()
    assert converted["status"] == "converted"
    assert converted["project_slug"] == project["slug"]
    assert (
        client.put(
            path, json={"title": "Origem", "status": "draft"}, headers=headers
        ).status_code
        == 409
    )
    assert client.delete(path, headers=headers).status_code == 409
    assert (
        client.delete(f"/api/projects/{project['slug']}", headers=headers).status_code
        == 204
    )
    assert client.get(path).json()["project_deleted"]
    assert (
        client.post(f"{path}/convert", json=payload, headers=headers).status_code == 409
    )
    assert client.delete(path, headers=headers).status_code == 204
    assert client.get(path).status_code == 404
    with Session(client.app.state.test_engine) as session:
        deleted_project = session.scalar(
            select(Project).where(Project.slug == project["slug"])
        )
        assert deleted_project is not None
        assert deleted_project.idea_id is None


def test_failed_conversion_rolls_back_project(client, monkeypatch):
    sign_in(client)
    headers = csrf_header(client)
    idea = client.post("/api/ideas", json={"title": "Origem"}, headers=headers).json()
    create = ideas_router.create_project

    def fail_after_insert(*args, **kwargs):
        create(*args, **kwargs)
        raise HTTPException(409, "Falha simulada.")

    monkeypatch.setattr(ideas_router, "create_project", fail_after_insert)
    path = f"/api/ideas/{idea['id']}"
    response = client.post(
        f"{path}/convert", json={"name": "Projeto", "type": "personal"}, headers=headers
    )
    assert response.status_code == 409
    assert client.get(path).json()["status"] == "draft"
    assert client.get("/api/projects").json() == []


def test_records_are_scoped_to_the_authenticated_owner(client):
    sign_in(client)
    headers = csrf_header(client)
    idea = client.post("/api/ideas", json={"title": "Restrita"}, headers=headers).json()
    project = client.post(
        "/api/projects", json={"name": "Restrito", "type": "personal"}, headers=headers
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
        for resource, key in (("ideas", idea["id"]), ("projects", project["slug"])):
            assert other.get(f"/api/{resource}").json() == []
            assert other.get(f"/api/{resource}/{key}").status_code == 404
            assert (
                other.delete(
                    f"/api/{resource}/{key}", headers=csrf_header(other)
                ).status_code
                == 404
            )

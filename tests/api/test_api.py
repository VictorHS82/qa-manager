from io import BytesIO


def create_project(client, name="Projeto Teste"):
    response = client.post("/api/projects", json={"name": name, "description": "Descrição"})
    assert response.status_code == 201
    return response.json()


def test_project_module_and_test_case_crud(client):
    project = create_project(client)
    module = client.post(f"/api/projects/{project['id']}/modules", json={"name": "Login"}).json()
    case_response = client.post("/api/test-cases", json={
        "module_id": module["id"],
        "title": "Login válido",
        "test_type": "MANUAL",
        "priority": "HIGH",
        "preconditions": "Conta ativa",
        "steps": "Acessar e enviar credenciais",
        "expected_result": "Usuário autenticado",
    })
    assert case_response.status_code == 201
    case = case_response.json()

    filtered = client.get("/api/test-cases", params={"project_id": project["id"], "priority": "HIGH"})
    assert filtered.status_code == 200
    assert len(filtered.json()) == 1

    updated = client.put(f"/api/test-cases/{case['id']}", json={
        "module_id": module["id"], "title": "Login válido atualizado",
        "test_type": "AUTOMATED", "priority": "CRITICAL",
        "preconditions": None, "steps": "Executar automação", "expected_result": "Autenticado",
    })
    assert updated.status_code == 200
    assert updated.json()["title"] == "Login válido atualizado"

    deleted = client.delete(f"/api/test-cases/{case['id']}")
    assert deleted.status_code == 204


def test_referential_integrity_and_run_execution_creation(client):
    project = create_project(client)
    module = client.post(f"/api/projects/{project['id']}/modules", json={"name": "API"}).json()
    case = client.post("/api/test-cases", json={
        "module_id": module["id"], "title": "Status 200",
        "test_type": "AUTOMATED", "priority": "MEDIUM",
        "steps": "GET /status", "expected_result": "200",
    }).json()
    run = client.post("/api/test-runs", json={
        "project_id": project["id"], "name": "Smoke", "test_case_ids": [case["id"]],
    })
    assert run.status_code == 201
    detail = client.get(f"/api/test-runs/{run.json()['id']}").json()
    assert len(detail["executions"]) == 1
    assert detail["executions"][0]["test_case"]["title"] == "Status 200"
    assert detail["executions"][0]["status"] == "PENDING"

    missing = client.post("/api/test-runs", json={
        "project_id": project["id"], "name": "Inválido", "test_case_ids": [999999],
    })
    assert missing.status_code == 404


def test_execution_update_evidence_validation_and_dashboard_math(client, tmp_path):
    project = create_project(client)
    module = client.post(f"/api/projects/{project['id']}/modules", json={"name": "UI"}).json()
    case = client.post("/api/test-cases", json={
        "module_id": module["id"], "title": "Abrir página",
        "steps": "Navegar", "expected_result": "Página exibida",
    }).json()
    run = client.post("/api/test-runs", json={
        "project_id": project["id"], "name": "E2E", "test_case_ids": [case["id"]],
    }).json()
    execution_id = client.get(f"/api/test-runs/{run['id']}").json()["executions"][0]["id"]

    updated = client.patch(f"/api/executions/{execution_id}", json={"status": "FAIL", "notes": "Erro observado"})
    assert updated.status_code == 200
    assert updated.json()["executed_at"] is not None

    valid = client.post(
        f"/api/executions/{execution_id}/evidence",
        files={"file": ("evidence.txt", BytesIO(b"log de teste"), "text/plain")},
    )
    assert valid.status_code == 200
    assert valid.json()["evidence_path"].endswith(".txt")

    invalid = client.post(
        f"/api/executions/{execution_id}/evidence",
        files={"file": ("malware.exe", BytesIO(b"bad"), "application/octet-stream")},
    )
    assert invalid.status_code == 400

    oversized = client.post(
        f"/api/executions/{execution_id}/evidence",
        files={"file": ("large.txt", BytesIO(b"x" * (5 * 1024 * 1024 + 1)), "text/plain")},
    )
    assert oversized.status_code == 400

    summary = client.get("/api/dashboard/summary").json()
    assert summary["total_projects"] == 1
    assert summary["total_test_cases"] == 1
    assert summary["execution_counts"]["FAIL"] == 1
    assert summary["approval_rate"] == 0
    assert summary["progress"] == 100

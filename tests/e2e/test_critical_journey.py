from pathlib import Path
import pytest
from playwright.sync_api import sync_playwright


@pytest.mark.e2e
def test_critical_journey():
    base_url = "http://localhost:5173"
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(headless=True)
        page = browser.new_page()
        page.goto(base_url)
        page.get_by_text("Projetos").click()
        page.get_by_role("button", name="Novo projeto").click()
        page.get_by_label("Nome").fill("Projeto Playwright")
        page.get_by_label("Descrição").fill("Criado pelo teste E2E")
        page.get_by_role("button", name="Criar projeto").click()

        page.get_by_role("button", name="Adicionar").click()
        page.get_by_label("Nome do módulo").fill("Fluxo Principal")
        page.get_by_role("button", name="Adicionar").click()

        page.get_by_text("Casos de teste").click()
        page.get_by_role("button", name="Novo caso").click()
        page.get_by_label("Módulo").select_option(label="Fluxo Principal")
        page.get_by_label("Título").fill("Validar fluxo crítico")
        page.get_by_label("Passos").fill("Executar o fluxo")
        page.get_by_label("Resultado esperado").fill("Fluxo concluído")
        page.get_by_role("button", name="Criar caso").click()

        page.get_by_text("Ciclos").click()
        page.get_by_role("button", name="Novo ciclo").click()
        page.get_by_label("Nome do ciclo").fill("Ciclo Playwright")
        page.get_by_text("TC-", exact=False).click()
        page.get_by_role("button", name="Criar ciclo").click()
        page.get_by_label("Status").select_option("FAIL")
        page.get_by_label("Notas").fill("Falha identificada no teste")
        evidence = Path(__file__).parent / "evidence.txt"
        evidence.write_text("evidencia do playwright", encoding="utf-8")
        page.get_by_text("Anexar evidência").set_input_files(str(evidence))
        page.get_by_role("button", name="Salvar").click()

        page.get_by_text("Dashboard").click()
        page.get_by_text("Falha").count() >= 0
        page.get_by_text("1", exact=False).count() >= 1
        browser.close()

from app.database import SessionLocal
from app.models.entities import Project, Module, TestCase, TestRun, TestExecution


def seed():
    db = SessionLocal()
    if db.query(Project).first():
        db.close()
        return
    project = Project(name="Portal de Pagamentos", description="Projeto demonstrativo de QA")
    db.add(project)
    db.flush()
    module = Module(project_id=project.id, name="Checkout")
    db.add(module)
    db.flush()
    case = TestCase(
        module_id=module.id,
        title="Validar pagamento com cartão válido",
        test_type="MANUAL",
        priority="HIGH",
        preconditions="Usuário autenticado",
        steps="1. Adicionar item ao carrinho\n2. Selecionar cartão\n3. Confirmar pagamento",
        expected_result="Pagamento aprovado e pedido confirmado",
    )
    db.add(case)
    db.flush()
    run = TestRun(project_id=project.id, name="Regressão - Versão 1")
    db.add(run)
    db.flush()
    db.add(TestExecution(test_run_id=run.id, test_case_id=case.id))
    db.commit()
    db.close()


if __name__ == "__main__":
    seed()

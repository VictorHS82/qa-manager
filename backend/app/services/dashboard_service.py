from sqlalchemy import func, select
from sqlalchemy.orm import Session
from app.models.entities import Project, TestCase, TestRun, TestExecution, ExecutionStatus


def dashboard_summary(db: Session) -> dict:
    total_projects = db.scalar(select(func.count(Project.id))) or 0
    total_test_cases = db.scalar(select(func.count(TestCase.id))) or 0
    total_test_runs = db.scalar(select(func.count(TestRun.id))) or 0

    statuses = {
        status.value: db.scalar(
            select(func.count(TestExecution.id)).where(TestExecution.status == status)
        ) or 0
        for status in ExecutionStatus
    }
    total_executions = db.scalar(select(func.count(TestExecution.id))) or 0
    total_executed = statuses["PASS"] + statuses["FAIL"] + statuses["BLOCKED"] + statuses["RETEST"]
    approval_rate = round(statuses["PASS"] / total_executed * 100, 2) if total_executed else 0
    progress = round(total_executed / total_executions * 100, 2) if total_executions else 0

    runs = db.scalars(select(TestRun).order_by(TestRun.created_at.desc())).all()
    per_run = []
    for run in runs:
        executions = db.scalars(select(TestExecution).where(TestExecution.test_run_id == run.id)).all()
        counts = {status.value: sum(1 for item in executions if item.status == status) for status in ExecutionStatus}
        executed = counts["PASS"] + counts["FAIL"] + counts["BLOCKED"] + counts["RETEST"]
        per_run.append({
            "run_id": run.id,
            "name": run.name,
            "status": run.status.value,
            "total": len(executions),
            "executed": executed,
            "pass": counts["PASS"],
            "fail": counts["FAIL"],
            "blocked": counts["BLOCKED"],
            "retest": counts["RETEST"],
            "pending": counts["PENDING"],
        })

    return {
        "total_projects": total_projects,
        "total_test_cases": total_test_cases,
        "total_test_runs": total_test_runs,
        "execution_counts": statuses,
        "approval_rate": approval_rate,
        "progress": progress,
        "per_run": per_run,
    }

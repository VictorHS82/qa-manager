from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.entities import Project, TestCase, TestRun, TestExecution
from app.schemas.schemas import TestRunCreate, TestRunOut, TestRunDetailOut

router = APIRouter(prefix="/test-runs", tags=["test-runs"])


@router.get("", response_model=list[TestRunOut])
def list_test_runs(project_id: int | None = None, db: Session = Depends(get_db)):
    query = select(TestRun)
    if project_id is not None:
        query = query.where(TestRun.project_id == project_id)
    return db.scalars(query.order_by(TestRun.id.desc())).all()


@router.post("", response_model=TestRunOut, status_code=201)
def create_test_run(payload: TestRunCreate, db: Session = Depends(get_db)):
    if not db.get(Project, payload.project_id):
        raise HTTPException(404, "Project not found")
    for case_id in payload.test_case_ids:
        case = db.get(TestCase, case_id)
        if not case:
            raise HTTPException(404, f"Test case {case_id} not found")
        if case.module.project_id != payload.project_id:
            raise HTTPException(400, f"Test case {case_id} belongs to another project")
    run = TestRun(project_id=payload.project_id, name=payload.name)
    db.add(run)
    db.flush()
    for case_id in payload.test_case_ids:
        db.add(TestExecution(test_run_id=run.id, test_case_id=case_id))
    db.commit()
    db.refresh(run)
    return run


@router.get("/{run_id}", response_model=TestRunDetailOut)
def get_test_run(run_id: int, db: Session = Depends(get_db)):
    run = db.get(TestRun, run_id)
    if not run:
        raise HTTPException(404, "Test run not found")
    return run

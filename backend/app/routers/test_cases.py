from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.entities import TestCase, Module, TestType, Priority
from app.schemas.schemas import TestCaseCreate, TestCaseOut

router = APIRouter(prefix="/test-cases", tags=["test-cases"])


@router.get("", response_model=list[TestCaseOut])
def list_test_cases(
    project_id: int | None = None,
    module_id: int | None = None,
    test_type: TestType | None = None,
    priority: Priority | None = None,
    db: Session = Depends(get_db),
):
    query = select(TestCase)
    if module_id is not None:
        query = query.where(TestCase.module_id == module_id)
    elif project_id is not None:
        query = query.join(Module, TestCase.module_id == Module.id).where(Module.project_id == project_id)
    if test_type is not None:
        query = query.where(TestCase.test_type == test_type)
    if priority is not None:
        query = query.where(TestCase.priority == priority)
    return db.scalars(query.order_by(TestCase.id)).all()


@router.post("", response_model=TestCaseOut, status_code=201)
def create_test_case(payload: TestCaseCreate, db: Session = Depends(get_db)):
    if not db.get(Module, payload.module_id):
        raise HTTPException(404, "Module not found")
    case = TestCase(**payload.model_dump())
    db.add(case)
    db.commit()
    db.refresh(case)
    return case


@router.put("/{case_id}", response_model=TestCaseOut)
def update_test_case(case_id: int, payload: TestCaseCreate, db: Session = Depends(get_db)):
    case = db.get(TestCase, case_id)
    if not case:
        raise HTTPException(404, "Test case not found")
    if not db.get(Module, payload.module_id):
        raise HTTPException(404, "Module not found")
    for key, value in payload.model_dump().items():
        setattr(case, key, value)
    db.commit()
    db.refresh(case)
    return case


@router.delete("/{case_id}", status_code=204)
def delete_test_case(case_id: int, db: Session = Depends(get_db)):
    case = db.get(TestCase, case_id)
    if not case:
        raise HTTPException(404, "Test case not found")
    db.delete(case)
    db.commit()

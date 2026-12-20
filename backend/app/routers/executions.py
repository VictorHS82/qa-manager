from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.entities import TestExecution, ExecutionStatus
from app.schemas.schemas import TestExecutionUpdate, TestExecutionOut, EvidenceOut
from app.services.evidence_service import save_evidence

router = APIRouter(prefix="/executions", tags=["executions"])


@router.patch("/{execution_id}", response_model=TestExecutionOut)
async def update_execution(
    execution_id: int,
    payload: TestExecutionUpdate,
    db: Session = Depends(get_db),
):
    execution = db.get(TestExecution, execution_id)
    if not execution:
        raise HTTPException(404, "Execution not found")
    if execution.status == ExecutionStatus.PENDING and payload.status != ExecutionStatus.PENDING:
        execution.executed_at = datetime.now(timezone.utc)
    execution.status = payload.status
    execution.notes = payload.notes
    db.commit()
    db.refresh(execution)
    return execution


@router.post("/{execution_id}/evidence", response_model=EvidenceOut)
async def upload_evidence(
    execution_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    execution = db.get(TestExecution, execution_id)
    if not execution:
        raise HTTPException(404, "Execution not found")
    evidence_path = await save_evidence(file)
    execution.evidence_path = evidence_path
    db.commit()
    db.refresh(execution)
    return {"id": execution.id, "evidence_path": evidence_path}

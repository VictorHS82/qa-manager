from datetime import datetime
from pydantic import BaseModel, ConfigDict
from app.models.entities import TestType, Priority, RunStatus, ExecutionStatus


class ORMModel(BaseModel):
    model_config = ConfigDict(from_attributes=True)


class ProjectCreate(BaseModel):
    name: str
    description: str | None = None


class ProjectOut(ORMModel):
    id: int
    name: str
    description: str | None
    created_at: datetime
    module_count: int = 0
    test_case_count: int = 0


class ModuleCreate(BaseModel):
    name: str


class ModuleOut(ORMModel):
    id: int
    project_id: int
    name: str


class TestCaseCreate(BaseModel):
    module_id: int
    title: str
    test_type: TestType = TestType.MANUAL
    priority: Priority = Priority.MEDIUM
    preconditions: str | None = None
    steps: str
    expected_result: str


class TestCaseOut(ORMModel):
    id: int
    module_id: int
    title: str
    test_type: TestType
    priority: Priority
    preconditions: str | None
    steps: str
    expected_result: str
    created_at: datetime


class TestRunCreate(BaseModel):
    project_id: int
    name: str
    test_case_ids: list[int]


class TestExecutionUpdate(BaseModel):
    status: ExecutionStatus
    notes: str | None = None


class TestExecutionOut(ORMModel):
    id: int
    test_run_id: int
    test_case_id: int
    status: ExecutionStatus
    notes: str | None
    evidence_path: str | None
    executed_at: datetime | None
    test_case: TestCaseOut | None = None


class TestRunOut(ORMModel):
    id: int
    project_id: int
    name: str
    status: RunStatus
    created_at: datetime


class TestRunDetailOut(TestRunOut):
    executions: list[TestExecutionOut] = []


class EvidenceOut(ORMModel):
    id: int
    evidence_path: str

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select, func
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.entities import Project, Module, TestCase
from app.schemas.schemas import ProjectCreate, ProjectOut, ModuleCreate, ModuleOut

router = APIRouter(prefix="/projects", tags=["projects"])


@router.get("", response_model=list[ProjectOut])
def list_projects(db: Session = Depends(get_db)):
    projects = db.scalars(select(Project).order_by(Project.id)).all()
    result = []
    for project in projects:
        module_count = db.scalar(select(func.count(Module.id)).where(Module.project_id == project.id)) or 0
        test_case_count = db.scalar(
            select(func.count(TestCase.id))
            .join(Module, TestCase.module_id == Module.id)
            .where(Module.project_id == project.id)
        ) or 0
        result.append(ProjectOut.model_validate({
            **{c.name: getattr(project, c.name) for c in project.__table__.columns},
            "module_count": module_count,
            "test_case_count": test_case_count,
        }))
    return result


@router.post("", response_model=ProjectOut, status_code=201)
def create_project(payload: ProjectCreate, db: Session = Depends(get_db)):
    project = Project(name=payload.name, description=payload.description)
    db.add(project)
    db.commit()
    db.refresh(project)
    return ProjectOut.model_validate({**project.__dict__, "module_count": 0, "test_case_count": 0})


@router.get("/{project_id}/modules", response_model=list[ModuleOut])
def list_modules(project_id: int, db: Session = Depends(get_db)):
    if not db.get(Project, project_id):
        raise HTTPException(404, "Project not found")
    return db.scalars(select(Module).where(Module.project_id == project_id).order_by(Module.id)).all()


@router.post("/{project_id}/modules", response_model=ModuleOut, status_code=201)
def create_module(project_id: int, payload: ModuleCreate, db: Session = Depends(get_db)):
    if not db.get(Project, project_id):
        raise HTTPException(404, "Project not found")
    module = Module(project_id=project_id, name=payload.name)
    db.add(module)
    db.commit()
    db.refresh(module)
    return module

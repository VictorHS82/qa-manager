import { useEffect, useState } from "react";
import { Plus, FolderKanban, ChevronRight } from "lucide-react";
import { api } from "../services/api";
import type { Project, Module } from "../types";
import Modal from "../components/Modal";

export default function Projects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [selected, setSelected] = useState<Project>();
  const [modules, setModules] = useState<Module[]>([]);
  const [projectModal, setProjectModal] = useState(false);
  const [moduleModal, setModuleModal] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const load = () => api.projects.list().then((items) => { setProjects(items); if (!selected && items[0]) setSelected(items[0]); });
  useEffect(() => { load(); }, []);
  useEffect(() => { if (selected) api.modules.list(selected.id).then(setModules); }, [selected]);

  const submitProject = async (event: React.FormEvent) => {
    event.preventDefault();
    await api.projects.create({ name, description });
    setName(""); setDescription(""); setProjectModal(false); load();
  };
  const submitModule = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!selected) return;
    await api.modules.create(selected.id, name);
    setName(""); setModuleModal(false);
    api.modules.list(selected.id).then(setModules); load();
  };
  return (
    <div>
      <header className="page-header"><div><span className="eyebrow">PORTFÓLIO</span><h1>Projetos</h1></div><button className="primary-button" onClick={() => setProjectModal(true)}><Plus size={17} />Novo projeto</button></header>
      <div className="projects-layout">
        <section className="project-list">
          {projects.map(project => <button key={project.id} className={`project-card ${selected?.id === project.id ? "selected" : ""}`} onClick={() => setSelected(project)}>
            <div className="project-icon"><FolderKanban size={20} /></div><div className="project-card-body"><strong>{project.name}</strong><span>{project.description || "Sem descrição"}</span><div><b>{project.module_count}</b> módulos <b>{project.test_case_count}</b> casos</div></div><ChevronRight size={17} />
          </button>)}
        </section>
        {selected && <section className="panel modules-panel">
          <div className="panel-header"><div><span className="eyebrow">MÓDULOS</span><h2>{selected.name}</h2></div><button className="secondary-button" onClick={() => setModuleModal(true)}><Plus size={16} />Adicionar</button></div>
          <div className="module-list">{modules.length ? modules.map(module => <div className="module-row" key={module.id}><div className="module-code">{module.name.slice(0, 2).toUpperCase()}</div><div><strong>{module.name}</strong><span>Módulo #{module.id}</span></div></div>) : <div className="empty-state">Nenhum módulo cadastrado.</div>}</div>
        </section>}
      </div>
      <Modal title="Novo projeto" open={projectModal} onClose={() => setProjectModal(false)}>
        <form onSubmit={submitProject} className="form"><label>Nome<input required value={name} onChange={e => setName(e.target.value)} placeholder="Ex.: Portal de Pagamentos" /></label><label>Descrição<textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Objetivo do projeto" /></label><div className="form-actions"><button type="button" className="secondary-button" onClick={() => setProjectModal(false)}>Cancelar</button><button className="primary-button">Criar projeto</button></div></form>
      </Modal>
      <Modal title="Adicionar módulo" open={moduleModal} onClose={() => setModuleModal(false)}>
        <form onSubmit={submitModule} className="form"><label>Nome do módulo<input required value={name} onChange={e => setName(e.target.value)} placeholder="Ex.: Login" /></label><div className="form-actions"><button type="button" className="secondary-button" onClick={() => setModuleModal(false)}>Cancelar</button><button className="primary-button">Adicionar</button></div></form>
      </Modal>
    </div>
  );
}

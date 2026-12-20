import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, ArrowRight } from "lucide-react";
import { api } from "../services/api";
import type { Project, TestCase, TestRun } from "../types";
import Modal from "../components/Modal";
import StatusBadge from "../components/StatusBadge";

export default function TestRuns() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState<Project[]>([]);
  const [cases, setCases] = useState<TestCase[]>([]);
  const [runs, setRuns] = useState<TestRun[]>([]);
  const [open, setOpen] = useState(false);
  const [projectId, setProjectId] = useState(0);
  const [name, setName] = useState("");
  const [selected, setSelected] = useState<number[]>([]);
  const loadRuns = (id?: number) => api.testRuns.list(id || undefined).then(setRuns);
  useEffect(() => { api.projects.list().then(items => { setProjects(items); if (items[0]) setProjectId(items[0].id); }); loadRuns(); }, []);
  useEffect(() => { if (projectId) api.testCases.list(projectId).then(setCases); }, [projectId]);
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const run = await api.testRuns.create({ project_id: projectId, name, test_case_ids: selected });
    setOpen(false); setName(""); setSelected([]); loadRuns(); navigate(`/test-runs/${run.id}`);
  };
  return (
    <div>
      <header className="page-header"><div><span className="eyebrow">EXECUÇÕES</span><h1>Ciclos de teste</h1></div><button className="primary-button" onClick={() => setOpen(true)}><Plus size={17} />Novo ciclo</button></header>
      <div className="runs-grid">{runs.map(run => <button className="run-card" key={run.id} onClick={() => navigate(`/test-runs/${run.id}`)}>
        <div className="run-card-top"><span>RUN-{String(run.id).padStart(3, "0")}</span><StatusBadge status={run.status} /></div><h3>{run.name}</h3><div className="run-card-footer"><span>Criado em {new Date(run.created_at).toLocaleDateString("pt-BR")}</span><ArrowRight size={17} /></div>
      </button>)}</div>
      {!runs.length && <div className="empty-state table-card">Nenhum ciclo criado.</div>}
      <Modal title="Novo ciclo de teste" open={open} onClose={() => setOpen(false)}>
        <form onSubmit={submit} className="form"><label>Projeto<select value={projectId} onChange={e => setProjectId(Number(e.target.value))}>{projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label><label>Nome do ciclo<input required value={name} onChange={e => setName(e.target.value)} placeholder="Ex.: Regressão - Sprint 12" /></label>
          <label>Casos vinculados<div className="case-picker">{cases.map(item => <label key={item.id} className="check-row"><input type="checkbox" checked={selected.includes(item.id)} onChange={e => setSelected(e.target.checked ? [...selected, item.id] : selected.filter(id => id !== item.id))} /><span>TC-{String(item.id).padStart(3, "0")} · {item.title}</span></label>)}</div></label>
          <div className="form-actions"><button type="button" className="secondary-button" onClick={() => setOpen(false)}>Cancelar</button><button className="primary-button" disabled={!selected.length}>Criar ciclo</button></div>
        </form>
      </Modal>
    </div>
  );
}

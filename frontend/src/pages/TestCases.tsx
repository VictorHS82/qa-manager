import { useEffect, useState } from "react";
import { Plus, Search } from "lucide-react";
import { api } from "../services/api";
import type { Project, Module, TestCase } from "../types";
import Modal from "../components/Modal";
import StatusBadge from "../components/StatusBadge";

export default function TestCases() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [modules, setModules] = useState<Module[]>([]);
  const [cases, setCases] = useState<TestCase[]>([]);
  const [projectId, setProjectId] = useState<number>();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({ module_id: 0, title: "", test_type: "MANUAL", priority: "MEDIUM", preconditions: "", steps: "", expected_result: "" });

  const loadCases = (id?: number) => api.testCases.list(id).then(setCases);
  useEffect(() => { api.projects.list().then(items => { setProjects(items); if (items[0]) setProjectId(items[0].id); }); }, []);
  useEffect(() => { if (projectId) { api.modules.list(projectId).then(setModules); loadCases(projectId); } }, [projectId]);
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    await api.testCases.create({ ...form, module_id: Number(form.module_id) });
    setOpen(false); setForm({ module_id: 0, title: "", test_type: "MANUAL", priority: "MEDIUM", preconditions: "", steps: "", expected_result: "" });
    loadCases(projectId);
  };
  const visible = cases.filter(item => item.title.toLowerCase().includes(search.toLowerCase()));
  return (
    <div>
      <header className="page-header"><div><span className="eyebrow">CATÁLOGO</span><h1>Casos de teste</h1></div><button className="primary-button" onClick={() => setOpen(true)}><Plus size={17} />Novo caso</button></header>
      <div className="toolbar"><div className="search-box"><Search size={17} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar casos..." /></div><select value={projectId || ""} onChange={e => setProjectId(Number(e.target.value))}><option value="">Selecione um projeto</option>{projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></div>
      <div className="table-card"><table><thead><tr><th>ID</th><th>Título</th><th>Tipo</th><th>Prioridade</th><th>Resultado esperado</th></tr></thead><tbody>
        {visible.map(item => <tr key={item.id}><td>TC-{String(item.id).padStart(3, "0")}</td><td><strong>{item.title}</strong></td><td><StatusBadge status={item.test_type} /></td><td><StatusBadge status={item.priority} /></td><td className="truncate">{item.expected_result}</td></tr>)}
      </tbody></table>{!visible.length && <div className="empty-state">Nenhum caso encontrado.</div>}</div>
      <Modal title="Novo caso de teste" open={open} onClose={() => setOpen(false)}>
        <form onSubmit={submit} className="form form-grid">
          <label>Módulo<select required value={form.module_id} onChange={e => setForm({ ...form, module_id: Number(e.target.value) })}><option value={0}>Selecione</option>{modules.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}</select></label>
          <label>Título<input required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} /></label>
          <label>Tipo<select value={form.test_type} onChange={e => setForm({ ...form, test_type: e.target.value })}><option>MANUAL</option><option>AUTOMATED</option></select></label>
          <label>Prioridade<select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}><option>LOW</option><option>MEDIUM</option><option>HIGH</option><option>CRITICAL</option></select></label>
          <label className="span-2">Pré-condições<textarea value={form.preconditions} onChange={e => setForm({ ...form, preconditions: e.target.value })} /></label>
          <label className="span-2">Passos<textarea required value={form.steps} onChange={e => setForm({ ...form, steps: e.target.value })} /></label>
          <label className="span-2">Resultado esperado<textarea required value={form.expected_result} onChange={e => setForm({ ...form, expected_result: e.target.value })} /></label>
          <div className="form-actions span-2"><button type="button" className="secondary-button" onClick={() => setOpen(false)}>Cancelar</button><button className="primary-button">Criar caso</button></div>
        </form>
      </Modal>
    </div>
  );
}

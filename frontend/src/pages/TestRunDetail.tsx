import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Upload, Paperclip, Save } from "lucide-react";
import { api } from "../services/api";
import type { TestRunDetail, ExecutionStatus } from "../types";
import StatusBadge from "../components/StatusBadge";

export default function TestRunDetailPage() {
  const { id } = useParams();
  const [run, setRun] = useState<TestRunDetail>();
  const [draft, setDraft] = useState<Record<number, { status: ExecutionStatus; notes: string }>>({});
  const [message, setMessage] = useState("");

  const load = () => api.testRuns.get(Number(id)).then(item => {
    setRun(item);
    const next: Record<number, { status: ExecutionStatus; notes: string }> = {};
    item.executions.forEach((execution: any) => { next[execution.id] = { status: execution.status, notes: execution.notes || "" }; });
    setDraft(next);
  });
  useEffect(() => { load(); }, [id]);
  const save = async (executionId: number) => {
    await api.executions.update(executionId, draft[executionId]);
    setMessage("Execução atualizada");
    load();
  };
  const upload = async (executionId: number, file: File) => {
    await api.executions.upload(executionId, file);
    setMessage("Evidência enviada");
    load();
  };
  if (!run) return <div className="loading">Carregando ciclo...</div>;
  return (
    <div>
      <header className="page-header"><div><span className="eyebrow">DETALHE DO CICLO</span><h1>{run.name}</h1></div><StatusBadge status={run.status} /></header>
      {message && <div className="toast">{message}</div>}
      <div className="execution-list">
        {run.executions.map(execution => {
          const item = draft[execution.id];
          return (
            <section className="execution-card" key={execution.id}>
              <div className="execution-title"><div><span>TC-{String(execution.test_case_id).padStart(3, "0")}</span><h2>{execution.test_case?.title}</h2></div><StatusBadge status={execution.status} /></div>
              <div className="execution-grid">
                <div className="case-details"><div><b>Passos</b><p>{execution.test_case?.steps}</p></div><div><b>Resultado esperado</b><p>{execution.test_case?.expected_result}</p></div></div>
                <div className="execution-form">
                  <label>Status<select value={item?.status} onChange={e => setDraft({ ...draft, [execution.id]: { ...item, status: e.target.value as ExecutionStatus } })}><option>PENDING</option><option>PASS</option><option>FAIL</option><option>BLOCKED</option><option>RETEST</option></select></label>
                  <label>Notas<textarea value={item?.notes || ""} onChange={e => setDraft({ ...draft, [execution.id]: { ...item, notes: e.target.value } })} placeholder="Descreva o resultado..." /></label>
                  <div className="evidence-actions">
                    <label className="upload-button"><Upload size={16} />Anexar evidência<input type="file" accept=".png,.jpg,.jpeg,.txt,.log" onChange={e => e.target.files?.[0] && upload(execution.id, e.target.files[0])} /></label>
                    {execution.evidence_path && <a href={execution.evidence_path} target="_blank" rel="noreferrer"><Paperclip size={15} />Ver evidência</a>}
                    <button className="primary-button" onClick={() => save(execution.id)}><Save size={15} />Salvar</button>
                  </div>
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

import { useEffect, useState } from "react";
import { BarChart3, CheckCircle2, FolderKanban, FlaskConical, ClipboardCheck, AlertTriangle } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { api } from "../services/api";
import type { DashboardSummary } from "../types";

export default function Dashboard() {
  const [data, setData] = useState<DashboardSummary>();
  useEffect(() => { api.dashboard().then(setData).catch(console.error); }, []);
  if (!data) return <div className="loading">Carregando métricas...</div>;
  const statusData = [
    { name: "PASS", value: data.execution_counts.PASS, color: "#22c55e" },
    { name: "FAIL", value: data.execution_counts.FAIL, color: "#ef4444" },
    { name: "BLOCKED", value: data.execution_counts.BLOCKED, color: "#f59e0b" },
    { name: "RETEST", value: data.execution_counts.RETEST, color: "#8b5cf6" },
    { name: "PENDING", value: data.execution_counts.PENDING, color: "#94a3b8" },
  ];
  const cards = [
    { label: "Projetos", value: data.total_projects, icon: FolderKanban, tone: "blue" },
    { label: "Casos de teste", value: data.total_test_cases, icon: ClipboardCheck, tone: "purple" },
    { label: "Ciclos", value: data.total_test_runs, icon: FlaskConical, tone: "orange" },
    { label: "Taxa de aprovação", value: `${data.approval_rate}%`, icon: CheckCircle2, tone: "green" },
  ];
  return (
    <div>
      <header className="page-header"><div><span className="eyebrow">VISÃO GERAL</span><h1>Dashboard</h1></div></header>
      <section className="metric-grid">
        {cards.map(({ label, value, icon: Icon, tone }) => (
          <div className="metric-card" key={label}><div className={`metric-icon ${tone}`}><Icon size={20} /></div><div><span>{label}</span><strong>{value}</strong></div></div>
        ))}
      </section>
      <section className="dashboard-grid">
        <div className="panel">
          <div className="panel-header"><div><span className="eyebrow">EXECUÇÕES</span><h2>Distribuição por status</h2></div><BarChart3 size={19} /></div>
          <div className="chart-area">
            <ResponsiveContainer width="100%" height={260}>
              <PieChart><Pie data={statusData} dataKey="value" innerRadius={65} outerRadius={95} paddingAngle={3}>
                {statusData.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
              </Pie><Tooltip /></PieChart>
            </ResponsiveContainer>
            <div className="chart-legend">{statusData.map(item => <div key={item.name}><i style={{ background: item.color }} /><span>{item.name}</span><strong>{item.value}</strong></div>)}</div>
          </div>
        </div>
        <div className="panel">
          <div className="panel-header"><div><span className="eyebrow">PROGRESSO</span><h2>Evolução dos ciclos</h2></div><span className="progress-value">{data.progress}%</span></div>
          <div className="progress-track"><div style={{ width: `${data.progress}%` }} /></div>
          <div className="bar-chart">
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={data.per_run}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="name" tick={{ fontSize: 11 }} /><YAxis allowDecimals={false} /><Tooltip /><Bar dataKey="pass" fill="#22c55e" radius={[4, 4, 0, 0]} /><Bar dataKey="fail" fill="#ef4444" radius={[4, 4, 0, 0]} /></BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>
      {data.execution_counts.FAIL > 0 && <div className="alert-card"><AlertTriangle size={18} /><span><strong>{data.execution_counts.FAIL} falha(s)</strong> requerem atenção nos ciclos ativos.</span></div>}
    </div>
  );
}

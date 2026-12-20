import { NavLink, Outlet } from "react-router-dom";
import { LayoutDashboard, FolderKanban, ClipboardCheck, FlaskConical } from "lucide-react";

const links = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/projects", label: "Projetos", icon: FolderKanban },
  { to: "/test-cases", label: "Casos de teste", icon: ClipboardCheck },
  { to: "/test-runs", label: "Ciclos", icon: FlaskConical },
];

export default function Layout() {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><div className="brand-mark">QA</div><div><strong>QA Manager</strong><span>Quality workspace</span></div></div>
        <nav>
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === "/"} className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
              <Icon size={18} /><span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer"><div className="avatar">VH</div><div><strong>Victor Hugo</strong><span>QA Manager</span></div></div>
      </aside>
      <main className="main-content"><Outlet /></main>
    </div>
  );
}

import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  FileText,
  Vote,
  Award,
  BarChart2,
  QrCode,
  LogOut,
  Settings,
} from "lucide-react";
import { useAuthStore } from "../store/authStore";
import { useEffect } from "react";

/* ─── Styles ──────────────────────────────────────────────────────── */
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;500;600&family=Inter:wght@300;400;500&display=swap');

  @keyframes sb-fadeIn {
    from { opacity:0; transform:translateX(-18px); }
    to   { opacity:1; transform:translateX(0); }
  }
  @keyframes sb-slideDown {
    from { opacity:0; transform:translateY(-8px); }
    to   { opacity:1; transform:translateY(0); }
  }
  @keyframes sb-shimmer {
    0%   { background-position:-200% center; }
    100% { background-position: 200% center; }
  }
  @keyframes sb-rotate { to { transform:rotate(360deg); } }
  @keyframes sb-float {
    0%,100% { transform:translateY(0);   }
    50%      { transform:translateY(-5px); }
  }
  @keyframes sb-pulse-ring {
    0%   { box-shadow:0 0 0 0px  rgba(201,168,76,.45); }
    70%  { box-shadow:0 0 0 10px rgba(201,168,76,0);   }
    100% { box-shadow:0 0 0 0px  rgba(201,168,76,0);   }
  }
  @keyframes sb-twinkle {
    0%,100% { opacity:.08; transform:scale(1);    }
    50%      { opacity:.4;  transform:scale(1.4);  }
  }
  @keyframes sb-active-slide {
    from { transform:scaleY(0); }
    to   { transform:scaleY(1); }
  }
  @keyframes sb-logout-pulse {
    0%,100% { box-shadow:0 0 0 0px  rgba(248,113,113,0);   }
    50%      { box-shadow:0 0 0 6px  rgba(248,113,113,.12); }
  }

  /* ── Sidebar shell ── */
  .sb-sidebar {
    position: fixed; left:0; top:0; bottom:0;
    width: 240px;
    background: #080603;
    border-right: .5px solid rgba(201,168,76,.15);
    display: flex; flex-direction: column;
    font-family: 'Inter', sans-serif;
    z-index: 100;
    animation: sb-fadeIn .55s cubic-bezier(.22,1,.36,1) both;
    overflow: hidden;
  }

  /* Stars bg */
  .sb-stars { position:absolute; inset:0; pointer-events:none; z-index:0; }
  .sb-star {
    position:absolute; border-radius:50%; background:#c9a84c;
    animation:sb-twinkle var(--d) var(--dl) infinite ease-in-out;
  }

  /* Grid */
  .sb-grid {
    position:absolute; inset:0; pointer-events:none; z-index:0;
    background-image:
      linear-gradient(rgba(201,168,76,.025) 1px,transparent 1px),
      linear-gradient(90deg,rgba(201,168,76,.025) 1px,transparent 1px);
    background-size:36px 36px;
  }

  /* Top glow line */
  .sb-sidebar::after {
    content:'';
    position:absolute; top:0; left:0; right:0; height:1px;
    background:linear-gradient(90deg,transparent,rgba(201,168,76,.5),transparent);
    z-index:2;
  }

  /* ── Logo ── */
  .sb-logo {
    position:relative; z-index:1;
    padding: 1.75rem 1.25rem 1.5rem;
    border-bottom: .5px solid rgba(201,168,76,.1);
    display:flex; flex-direction:column; align-items:center; gap:8px;
    animation: sb-slideDown .6s .1s ease both;
  }

  .sb-emblem-wrap {
    position:relative; width:60px; height:60px;
    display:flex; align-items:center; justify-content:center;
    animation: sb-float 3.8s ease-in-out infinite;
  }
  .sb-emblem-ring {
    position:absolute; inset:-3px; border-radius:50%;
    background:conic-gradient(rgba(201,168,76,.75) 0deg,transparent 180deg,rgba(201,168,76,.25) 360deg);
    animation:sb-rotate 4.5s linear infinite;
  }
  .sb-emblem-inner {
    position:relative; z-index:1;
    width:60px; height:60px; border-radius:50%;
    background:linear-gradient(135deg,#c9a84c 0%,#7a5010 100%);
    display:flex; align-items:center; justify-content:center;
    font-family:'Cinzel',serif; font-size:18px; font-weight:600;
    color:#0d0a04; letter-spacing:1px;
    animation:sb-pulse-ring 3s ease-out 1.5s infinite;
  }

  .sb-logo-title {
    font-family:'Cinzel',serif; font-size:13px; font-weight:500;
    color:#e8d59e; letter-spacing:.06em; text-align:center;
    line-height:1.3;
  }
  .sb-logo-sub {
    font-size:10px; letter-spacing:.08em; text-transform:uppercase;
    color:rgba(201,168,76,.38); text-align:center;
  }

  /* ── Nav ── */
  .sb-nav {
    position:relative; z-index:1;
    flex:1; display:flex; flex-direction:column;
    padding: .75rem .75rem 1rem;
    overflow-y:auto; overflow-x:hidden;
    scrollbar-width:none;
  }
  .sb-nav::-webkit-scrollbar { display:none; }

  .sb-section {
    font-size:9.5px; font-weight:500; letter-spacing:.12em;
    text-transform:uppercase; color:rgba(201,168,76,.3);
    padding: 1rem .5rem .4rem;
    animation:sb-slideDown .4s ease both;
  }

  /* Nav items stagger */
  .sb-item {
    position:relative;
    display:flex; align-items:center; gap:10px;
    padding: 9px 12px;
    border-radius:10px;
    font-size:13px; font-weight:400;
    color:rgba(201,168,76,.5);
    text-decoration:none;
    cursor:pointer; border:none; background:none; width:100%;
    text-align:left;
    transition: color .2s, background .2s;
    animation:sb-slideDown .35s ease both;
    overflow:hidden;
  }
  .sb-item:nth-child(1)  { animation-delay:.08s; }
  .sb-item:nth-child(2)  { animation-delay:.13s; }
  .sb-item:nth-child(3)  { animation-delay:.18s; }
  .sb-item:nth-child(4)  { animation-delay:.23s; }
  .sb-item:nth-child(5)  { animation-delay:.28s; }
  .sb-item:nth-child(6)  { animation-delay:.33s; }
  .sb-item:nth-child(7)  { animation-delay:.38s; }
  .sb-item:nth-child(8)  { animation-delay:.43s; }

  /* Hover shimmer strip */
  .sb-item::before {
    content:'';
    position:absolute; inset:0;
    background:linear-gradient(90deg,transparent 0%,rgba(201,168,76,.06) 50%,transparent 100%);
    background-size:200% 100%;
    opacity:0; transition:opacity .25s;
  }
  .sb-item:hover { color:rgba(201,168,76,.85); background:rgba(201,168,76,.06); }
  .sb-item:hover::before {
    opacity:1;
    animation:sb-shimmer 1.4s linear infinite;
  }

  /* Active state */
  .sb-item.active {
    color:#e8d59e;
    background:rgba(201,168,76,.1);
  }
  /* Left accent bar */
  .sb-item.active::after {
    content:'';
    position:absolute; left:0; top:20%; bottom:20%;
    width:2.5px; border-radius:2px;
    background:linear-gradient(180deg,#c9a84c,#7a5010);
    animation:sb-active-slide .3s ease;
    transform-origin:top;
  }

  /* Icon wrapper */
  .sb-item-icon {
    display:flex; align-items:center; justify-content:center;
    width:28px; height:28px; border-radius:8px;
    background:rgba(201,168,76,.07);
    transition:background .2s, transform .2s;
    flex-shrink:0;
  }
  .sb-item:hover .sb-item-icon  { background:rgba(201,168,76,.14); transform:scale(1.08); }
  .sb-item.active .sb-item-icon { background:rgba(201,168,76,.18); }

  /* ── Spacer ── */
  .sb-spacer { flex:1; }

  /* ── Divider ── */
  .sb-divider {
    position:relative; z-index:1;
    height:.5px; margin:.5rem .75rem;
    background:rgba(201,168,76,.1);
  }

  /* ── Logout ── */
  .sb-logout {
    position:relative; z-index:1;
    display:flex; align-items:center; gap:10px;
    margin:.25rem .75rem .75rem;
    padding: 9px 12px;
    border-radius:10px;
    font-size:13px; font-weight:400;
    color:rgba(248,113,113,.6);
    cursor:pointer; border:none; background:none; width:auto;
    text-align:left;
    transition:color .2s,background .2s;
    animation:sb-slideDown .4s .5s ease both;
  }
  .sb-logout:hover {
    color:#f87171;
    background:rgba(248,113,113,.08);
    animation:sb-logout-pulse 1.5s ease infinite;
  }
  .sb-logout-icon {
    display:flex; align-items:center; justify-content:center;
    width:28px; height:28px; border-radius:8px;
    background:rgba(248,113,113,.08);
    transition:background .2s, transform .2s;
    flex-shrink:0;
  }
  .sb-logout:hover .sb-logout-icon { background:rgba(248,113,113,.16); transform:scale(1.08) rotate(-8deg); }

  /* ── Role badge ── */
  .sb-role-badge {
    position:relative; z-index:1;
    margin: 0 .75rem .5rem;
    padding: 7px 10px;
    background:rgba(201,168,76,.04);
    border:.5px solid rgba(201,168,76,.1);
    border-radius:8px;
    display:flex; align-items:center; gap:8px;
    animation:sb-slideDown .4s .55s ease both;
  }
  .sb-role-dot {
    width:6px; height:6px; border-radius:50%;
    flex-shrink:0;
  }
  .sb-role-text {
    font-size:11px; letter-spacing:.05em; color:rgba(201,168,76,.45);
    line-height:1.3;
  }
  .sb-role-name { font-weight:500; font-size:12px; color:rgba(201,168,76,.75); }
`;

function injectStyles() {
  if (document.getElementById("vf-sidebar-styles")) return;
  const el = document.createElement("style");
  el.id = "vf-sidebar-styles";
  el.textContent = CSS;
  document.head.appendChild(el);
}

/* ─── Stars ──────────────────────────────────────────────────────── */
function Stars() {
  const stars = Array.from({ length: 18 }, (_, i) => ({
    id: i,
    left: `${Math.random() * 100}%`,
    top: `${Math.random() * 100}%`,
    size: Math.random() > 0.7 ? 3 : 2,
    d: `${2.5 + Math.random() * 3.5}s`,
    dl: `${Math.random() * 5}s`,
  }));
  return (
    <div className="sb-stars">
      {stars.map((s) => (
        <div
          key={s.id}
          className="sb-star"
          style={{
            left: s.left,
            top: s.top,
            width: s.size,
            height: s.size,
            "--d": s.d,
            "--dl": s.dl,
          }}
        />
      ))}
    </div>
  );
}

/* ─── NavItem ────────────────────────────────────────────────────── */
const NavItem = ({ to, icon: Icon, label }) => (
  <NavLink
    to={to}
    className={({ isActive }) => `sb-item ${isActive ? "active" : ""}`}
  >
    <span className="sb-item-icon">
      <Icon size={14} />
    </span>
    {label}
  </NavLink>
);

/* ─── Role config ────────────────────────────────────────────────── */
const ROLE_COLORS = {
  Admin: "#c9a84c",
  Agent: "#60a5fa",
  Electeur: "#4ade80",
};

/* ─── Sidebar ────────────────────────────────────────────────────── */
export default function Sidebar() {
  const { role, logout } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    injectStyles();
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const isAdmin = role === "Admin";
  const isAgent = role === "Agent" || isAdmin;
  const roleColor = ROLE_COLORS[role] || "#c9a84c";

  return (
    <aside className="sb-sidebar">
      <Stars />
      <div className="sb-grid" />

      {/* Logo */}
      <div className="sb-logo">
        <div className="sb-emblem-wrap">
          <div className="sb-emblem-ring" />
          <div className="sb-emblem-inner">VF</div>
        </div>
        <div className="sb-logo-title">Vote Fokontany</div>
        <div className="sb-logo-sub">Système Electoral · Madagascar</div>
      </div>

      {/* Navigation */}
      <nav className="sb-nav">
        <span className="sb-section">Principal</span>

        {isAgent && (
          <NavItem
            to="/dashboard"
            icon={LayoutDashboard}
            label="Tableau de bord"
          />
        )}
        <NavItem to="/vote" icon={Vote} label="Voter" />
        <NavItem to="/results" icon={BarChart2} label="Résultats" />

        {isAgent && (
          <>
            <span className="sb-section">Gestion</span>
            <NavItem to="/citoyens" icon={Users} label="Citoyens" />
            <NavItem to="/demandes" icon={FileText} label="Demandes CIN" />
            <NavItem to="/candidats" icon={Award} label="Candidats" />
          </>
        )}

        {isAdmin && (
          <>
            <span className="sb-section">Administration</span>
            <NavItem to="/elections" icon={Settings} label="Élections" />
            <NavItem to="/verify" icon={QrCode} label="Vérifier QR" />
          </>
        )}

        <div className="sb-spacer" />
      </nav>

      {/* Role badge */}
      <div className="sb-role-badge">
        <div className="sb-role-dot" style={{ background: roleColor }} />
        <div>
          <div className="sb-role-text">Connecté en tant que</div>
          <div className="sb-role-name" style={{ color: roleColor }}>
            {role}
          </div>
        </div>
      </div>

      {/* Divider */}
      <div className="sb-divider" />

      {/* Logout */}
      <button className="sb-logout" onClick={handleLogout}>
        <span className="sb-logout-icon">
          <LogOut size={14} />
        </span>
        Déconnexion
      </button>
    </aside>
  );
}

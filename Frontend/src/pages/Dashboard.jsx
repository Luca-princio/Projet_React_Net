import { useEffect, useRef, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import {
  Users,
  FileCheck,
  Clock,
  Vote,
  TrendingUp,
  Award,
  Activity,
} from "lucide-react";
import { dashboardAPI } from "../services/api";
import toast from "react-hot-toast";

/* ─── Styles ──────────────────────────────────────────────────────── */
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;500;600&family=Inter:wght@300;400;500&display=swap');

  @keyframes db-fadeUp  { from{opacity:0;transform:translateY(18px)} to{opacity:1;transform:translateY(0)} }
  @keyframes db-fadeIn  { from{opacity:0} to{opacity:1} }
  @keyframes db-spin    { to{transform:rotate(360deg)} }
  @keyframes db-float   { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-5px)} }
  @keyframes db-shimmer { 0%{background-position:-200% center} 100%{background-position:200% center} }
  @keyframes db-card-in { from{opacity:0;transform:translateY(14px) scale(.98)} to{opacity:1;transform:translateY(0) scale(1)} }
  @keyframes db-count   { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
  @keyframes db-bar-grow{ from{width:0} to{width:var(--w)} }
  @keyframes db-pulse-green { 0%,100%{box-shadow:0 0 0 0 rgba(74,222,128,.3)} 50%{box-shadow:0 0 0 8px rgba(74,222,128,0)} }
  @keyframes db-rotate  { to{transform:rotate(360deg)} }
  @keyframes db-glow    { from{width:0} to{width:100%} }
  @keyframes db-rank-in { from{opacity:0;transform:translateX(-10px)} to{opacity:1;transform:translateX(0)} }

  /* ── Page ── */
  .db-page { font-family:'Inter',sans-serif; animation:db-fadeIn .4s ease; }

  /* ── Header ── */
  .db-header {
    display:flex;align-items:flex-start;justify-content:space-between;gap:16px;
    margin-bottom:2rem;
    animation:db-fadeUp .5s ease both;
  }
  .db-title {
    font-family:'Cinzel',serif;font-size:26px;font-weight:500;
    color:#e8d59e;letter-spacing:.04em;margin-bottom:4px;
  }
  .db-subtitle { font-size:13px;color:rgba(201,168,76,.42);letter-spacing:.04em; }
  .db-status {
    display:flex;align-items:center;gap:7px;
    padding:7px 14px;border-radius:8px;
    background:rgba(74,222,128,.08);
    border:.5px solid rgba(74,222,128,.2);
    font-size:12px;color:rgba(74,222,128,.85);
    white-space:nowrap;
    animation:db-pulse-green 3s ease-out 2s infinite;
  }
  .db-status-dot {
    width:7px;height:7px;border-radius:50%;background:#4ade80;
    animation:db-pulse-green 2s ease infinite;
  }

  /* ── Stat grid ── */
  .db-stats {
    display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));
    gap:14px;margin-bottom:1.75rem;
  }

  /* ── Stat card ── */
  .db-stat {
    position:relative;overflow:hidden;
    background:rgba(12,9,3,.78);
    border:.5px solid rgba(201,168,76,.14);
    border-radius:16px;padding:1.25rem 1.4rem;
    backdrop-filter:blur(12px);
    display:flex;align-items:center;gap:14px;
    transition:border-color .25s,transform .2s;
    animation:db-card-in .5s ease both;
  }
  .db-stat::before{
    content:'';position:absolute;top:0;left:8%;right:8%;height:1px;
    background:linear-gradient(90deg,transparent,rgba(201,168,76,.2),transparent);
  }
  .db-stat:hover{border-color:rgba(201,168,76,.28);transform:translateY(-2px);}

  /* shimmer on hover */
  .db-stat::after{
    content:'';position:absolute;inset:0;
    background:linear-gradient(135deg,rgba(201,168,76,.03),transparent 60%);
    opacity:0;transition:opacity .3s;pointer-events:none;
  }
  .db-stat:hover::after{opacity:1;}

  .db-stat-icon-wrap {
    position:relative;flex-shrink:0;
    width:48px;height:48px;
    display:flex;align-items:center;justify-content:center;
  }
  .db-stat-icon-ring {
    position:absolute;inset:-3px;border-radius:50%;
    animation:db-rotate 5s linear infinite;
  }
  .db-stat-icon {
    position:relative;z-index:1;
    width:48px;height:48px;border-radius:14px;
    display:flex;align-items:center;justify-content:center;
  }

  /* Color variants */
  .db-stat--blue .db-stat-icon-ring{background:conic-gradient(rgba(96,165,250,.55) 0deg,transparent 180deg,rgba(96,165,250,.15) 360deg);}
  .db-stat--blue .db-stat-icon{background:rgba(96,165,250,.1);color:#60a5fa;}
  .db-stat--green .db-stat-icon-ring{background:conic-gradient(rgba(74,222,128,.55) 0deg,transparent 180deg,rgba(74,222,128,.15) 360deg);}
  .db-stat--green .db-stat-icon{background:rgba(74,222,128,.1);color:#4ade80;}
  .db-stat--red .db-stat-icon-ring{background:conic-gradient(rgba(248,113,113,.5) 0deg,transparent 180deg,rgba(248,113,113,.12) 360deg);}
  .db-stat--red .db-stat-icon{background:rgba(248,113,113,.1);color:#f87171;}
  .db-stat--gold .db-stat-icon-ring{background:conic-gradient(rgba(201,168,76,.6) 0deg,transparent 180deg,rgba(201,168,76,.15) 360deg);}
  .db-stat--gold .db-stat-icon{background:rgba(201,168,76,.1);color:#c9a84c;}

  .db-stat-body{}
  .db-stat-label{font-size:11px;letter-spacing:.06em;color:rgba(201,168,76,.38);margin-bottom:4px;}
  .db-stat-value{
    font-family:'Cinzel',serif;font-size:26px;font-weight:500;
    color:#e8d59e;line-height:1;margin-bottom:3px;
    animation:db-count .5s ease;
  }
  .db-stat-sub{font-size:11px;color:rgba(201,168,76,.32);letter-spacing:.03em;}

  /* ── Charts grid ── */
  .db-charts {display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:1.75rem;}
  @media(max-width:780px){.db-charts{grid-template-columns:1fr;}}

  /* ── Chart card ── */
  .db-chart-card {
    position:relative;
    background:rgba(12,9,3,.78);
    border:.5px solid rgba(201,168,76,.13);
    border-radius:16px;padding:1.4rem;
    backdrop-filter:blur(12px);
    animation:db-card-in .5s ease both;
    overflow:hidden;
  }
  .db-chart-card::before{
    content:'';position:absolute;top:0;left:8%;right:8%;height:1px;
    background:linear-gradient(90deg,transparent,rgba(201,168,76,.18),transparent);
  }
  .db-chart-header{
    display:flex;align-items:center;justify-content:space-between;
    margin-bottom:1.25rem;
  }
  .db-chart-title{
    font-size:13.5px;font-weight:500;color:#e8d59e;letter-spacing:.02em;
  }
  .db-chart-icon{color:rgba(201,168,76,.35);}

  /* ── Custom tooltip ── */
  .db-tooltip{
    background:rgba(10,7,2,.95);
    border:.5px solid rgba(201,168,76,.2);
    border-radius:10px;padding:10px 14px;
    font-size:12px;font-family:'Inter',sans-serif;
  }
  .db-tooltip-label{color:rgba(201,168,76,.45);margin-bottom:5px;font-size:11px;letter-spacing:.04em;}
  .db-tooltip-row{display:flex;align-items:center;gap:6px;margin-bottom:2px;}
  .db-tooltip-dot{width:6px;height:6px;border-radius:50%;flex-shrink:0;}
  .db-tooltip-name{color:rgba(201,168,76,.55);font-size:11px;}
  .db-tooltip-val{font-weight:500;color:#e8d59e;}

  /* ── Empty ── */
  .db-empty{
    display:flex;flex-direction:column;align-items:center;
    justify-content:center;gap:10px;padding:2.5rem 1rem;
    color:rgba(201,168,76,.28);font-size:13px;
  }
  .db-empty svg{opacity:.4;}

  /* ── Ranking card ── */
  .db-rank-card {
    position:relative;
    background:rgba(12,9,3,.78);
    border:.5px solid rgba(201,168,76,.13);
    border-radius:16px;padding:1.4rem;
    backdrop-filter:blur(12px);
    animation:db-card-in .5s .25s ease both;
    overflow:hidden;
  }
  .db-rank-card::before{
    content:'';position:absolute;top:0;left:8%;right:8%;height:1px;
    background:linear-gradient(90deg,transparent,rgba(201,168,76,.18),transparent);
  }

  /* ── Rank row ── */
  .db-rank-row{
    display:flex;align-items:center;gap:14px;
    animation:db-rank-in .4s ease both;
    padding:8px 0;
    border-bottom:.5px solid rgba(201,168,76,.06);
  }
  .db-rank-row:last-child{border-bottom:none;}

  .db-rank-num{
    width:26px;height:26px;border-radius:50%;flex-shrink:0;
    display:flex;align-items:center;justify-content:center;
    font-size:12px;font-weight:500;
  }
  .db-rank-num--1{background:rgba(201,168,76,.18);color:#c9a84c;}
  .db-rank-num--2{background:rgba(192,192,192,.1);color:rgba(192,192,192,.7);}
  .db-rank-num--3{background:rgba(180,120,60,.12);color:rgba(180,120,60,.8);}
  .db-rank-num--other{background:rgba(255,255,255,.04);color:rgba(201,168,76,.35);}

  .db-rank-name{
    width:160px;flex-shrink:0;
    font-size:13px;color:#e8d59e;
    white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
  }

  .db-rank-bar-wrap{flex:1;}
  .db-rank-track{
    height:5px;border-radius:3px;background:rgba(201,168,76,.08);overflow:hidden;
  }
  .db-rank-fill{
    height:100%;border-radius:3px;
    background:linear-gradient(90deg,#7a5010,#c9a84c);
    animation:db-bar-grow .8s ease both;
    animation-delay:var(--delay,0s);
  }
  .db-rank-fill--1{background:linear-gradient(90deg,#a07828,#e8d59e);}

  .db-rank-votes{
    width:70px;text-align:right;flex-shrink:0;
    font-size:12px;font-weight:500;color:rgba(201,168,76,.65);
    white-space:nowrap;
  }

  /* ── Spinner ── */
  .db-spinner-wrap{display:flex;align-items:center;justify-content:center;height:60vh;}
  .db-spinner{
    width:38px;height:38px;border-radius:50%;
    border:2px solid rgba(201,168,76,.1);border-top-color:#c9a84c;
    animation:db-spin .8s linear infinite;
  }
`;

function injectStyles() {
  if (document.getElementById("vf-dashboard-styles")) return;
  const el = document.createElement("style");
  el.id = "vf-dashboard-styles";
  el.textContent = CSS;
  document.head.appendChild(el);
}

/* ─── Colors ─────────────────────────────────────────────────────── */
const COLORS = [
  "#c9a84c",
  "#60a5fa",
  "#4ade80",
  "#f87171",
  "#a78bfa",
  "#22d3ee",
];

/* ─── Custom Tooltip ─────────────────────────────────────────────── */
const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="db-tooltip">
      <div className="db-tooltip-label">{label}</div>
      {payload.map((p, i) => (
        <div key={i} className="db-tooltip-row">
          <div className="db-tooltip-dot" style={{ background: p.color }} />
          <span className="db-tooltip-name">{p.name} :</span>
          <span className="db-tooltip-val">{p.value}</span>
        </div>
      ))}
    </div>
  );
};

/* ─── Stat Card ──────────────────────────────────────────────────── */
function StatCard({ label, value, icon: Icon, variant, sub, delay }) {
  return (
    <div
      className={`db-stat db-stat--${variant}`}
      style={{ animationDelay: delay }}
    >
      <div className="db-stat-icon-wrap">
        <div className="db-stat-icon-ring" />
        <div className="db-stat-icon">
          <Icon size={20} />
        </div>
      </div>
      <div className="db-stat-body">
        <div className="db-stat-label">{label}</div>
        <div className="db-stat-value">{Number(value).toLocaleString()}</div>
        <div className="db-stat-sub">{sub}</div>
      </div>
    </div>
  );
}

/* ─── Page ───────────────────────────────────────────────────────── */
export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const hasLoaded = useRef(false);

  useEffect(() => {
    injectStyles();
  }, []);

  useEffect(() => {
    if (hasLoaded.current) return;
    hasLoaded.current = true;
    dashboardAPI
      .get()
      .then((r) => setData(r.data))
      .catch((err) =>
        toast.error(
          err.response?.data?.message ||
            "Impossible de charger le dashboard. Vérifie que l'API et MySQL/MariaDB sont démarrés.",
        ),
      )
      .finally(() => setLoading(false));
  }, []);

  if (loading)
    return (
      <div className="db-spinner-wrap">
        <div className="db-spinner" />
      </div>
    );
  if (!data) return null;

  const pieData = data.resultatsParCandidat.map((c) => ({
    name: c.nomComplet,
    value: c.nbVotes,
  }));
  const barData = data.statsFokontany.map((f) => ({
    name: f.fokontany,
    Citoyens: f.nbCitoyens,
    Votants: f.nbVotants,
  }));
  const sorted = [...data.resultatsParCandidat].sort(
    (a, b) => b.nbVotes - a.nbVotes,
  );
  const maxVotes = Math.max(...sorted.map((x) => x.nbVotes), 1);

  const STATS = [
    {
      label: "Total Citoyens",
      value: data.totalCitoyens,
      icon: Users,
      variant: "blue",
      sub: "enregistrés",
    },
    {
      label: "CIN Validées",
      value: data.totalCINValides,
      icon: FileCheck,
      variant: "green",
      sub: "cartes délivrées",
    },
    {
      label: "Demandes en attente",
      value: data.demandesEnAttente,
      icon: Clock,
      variant: "red",
      sub: "à traiter",
    },
    {
      label: "Total Votants",
      value: data.totalVotants,
      icon: Vote,
      variant: "gold",
      sub: `${data.tauxParticipation}% de participation`,
    },
  ];

  return (
    <div className="db-page">
      {/* Header */}
      <div className="db-header">
        <div>
          <h1 className="db-title">Tableau de bord</h1>
          <p className="db-subtitle">Vue d'ensemble du système électoral</p>
        </div>
        <div className="db-status">
          <span className="db-status-dot" />
          Système actif
        </div>
      </div>

      {/* Stat cards */}
      <div className="db-stats">
        {STATS.map((s, i) => (
          <StatCard key={i} {...s} delay={`${i * 0.08}s`} />
        ))}
      </div>

      {/* Charts */}
      <div className="db-charts">
        {/* Bar chart */}
        <div className="db-chart-card" style={{ animationDelay: ".1s" }}>
          <div className="db-chart-header">
            <span className="db-chart-title">Participation par Fokontany</span>
            <TrendingUp size={15} className="db-chart-icon" />
          </div>
          {barData.length > 0 ? (
            <ResponsiveContainer width="100%" height={210}>
              <BarChart data={barData} barSize={18}>
                <XAxis
                  dataKey="name"
                  tick={{ fill: "rgba(201,168,76,.4)", fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: "rgba(201,168,76,.4)", fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  content={<CustomTooltip />}
                  cursor={{ fill: "rgba(201,168,76,.04)" }}
                />
                <Bar
                  dataKey="Citoyens"
                  fill="#60a5fa"
                  radius={[4, 4, 0, 0]}
                  opacity={0.75}
                />
                <Bar dataKey="Votants" fill="#c9a84c" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="db-empty">
              <Activity size={28} />
              <span>Aucune donnée disponible</span>
            </div>
          )}
        </div>

        {/* Pie chart */}
        <div className="db-chart-card" style={{ animationDelay: ".18s" }}>
          <div className="db-chart-header">
            <span className="db-chart-title">Répartition des votes</span>
            <Award size={15} className="db-chart-icon" />
          </div>
          {pieData.length > 0 && pieData.some((p) => p.value > 0) ? (
            <ResponsiveContainer width="100%" height={210}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={82}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {pieData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend
                  formatter={(val) => (
                    <span
                      style={{ color: "rgba(201,168,76,.5)", fontSize: 11 }}
                    >
                      {val}
                    </span>
                  )}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="db-empty">
              <Award size={28} />
              <span>Aucun vote enregistré</span>
            </div>
          )}
        </div>
      </div>

      {/* Ranking */}
      <div className="db-rank-card">
        <div className="db-chart-header">
          <span className="db-chart-title">Résultats par candidat</span>
          <Award size={15} className="db-chart-icon" />
        </div>
        {sorted.length === 0 ? (
          <div className="db-empty">
            <Award size={28} />
            <span>Aucun candidat enregistré</span>
          </div>
        ) : (
          <div>
            {sorted.map((c, i) => {
              const pct = (c.nbVotes / maxVotes) * 100;
              const numCls =
                i === 0
                  ? "db-rank-num--1"
                  : i === 1
                    ? "db-rank-num--2"
                    : i === 2
                      ? "db-rank-num--3"
                      : "db-rank-num--other";
              return (
                <div
                  key={c.candidatId}
                  className="db-rank-row"
                  style={{ animationDelay: `${i * 0.06}s` }}
                >
                  <div className={`db-rank-num ${numCls}`}>{i + 1}</div>
                  <div className="db-rank-name">{c.nomComplet}</div>
                  <div className="db-rank-bar-wrap">
                    <div className="db-rank-track">
                      <div
                        className={`db-rank-fill${i === 0 ? " db-rank-fill--1" : ""}`}
                        style={{
                          "--w": `${pct}%`,
                          width: `${pct}%`,
                          "--delay": `${i * 0.08 + 0.3}s`,
                        }}
                      />
                    </div>
                  </div>
                  <div className="db-rank-votes">
                    {c.nbVotes} vote{c.nbVotes !== 1 ? "s" : ""}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

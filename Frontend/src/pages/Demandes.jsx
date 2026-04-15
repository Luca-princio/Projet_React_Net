import { useEffect, useState } from "react";
import {
  CheckCircle,
  XCircle,
  Clock,
  FileText,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import toast from "react-hot-toast";
import { demandeAPI } from "../services/api";

/* ─── Styles ──────────────────────────────────────────────────────── */
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;500;600&family=Inter:wght@300;400;500&display=swap');

  @keyframes dm-fadeUp   { from{opacity:0;transform:translateY(18px)} to{opacity:1;transform:translateY(0)} }
  @keyframes dm-fadeIn   { from{opacity:0} to{opacity:1} }
  @keyframes dm-shimmer  { 0%{background-position:-200% center} 100%{background-position:200% center} }
  @keyframes dm-spin     { to{transform:rotate(360deg)} }
  @keyframes dm-float    { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-5px)} }
  @keyframes dm-row-in   { from{opacity:0;transform:translateX(-8px)} to{opacity:1;transform:translateX(0)} }
  @keyframes dm-badge    { 0%{transform:scale(.75)} 60%{transform:scale(1.08)} 100%{transform:scale(1)} }
  @keyframes dm-tab-active { from{width:0} to{width:100%} }
  @keyframes dm-action-in { from{opacity:0;transform:translateY(-6px)} to{opacity:1;transform:translateY(0)} }
  @keyframes dm-pulse-gold  { 0%,100%{box-shadow:0 0 0 0 rgba(201,168,76,.3)} 50%{box-shadow:0 0 0 7px rgba(201,168,76,0)} }
  @keyframes dm-pulse-green { 0%,100%{box-shadow:0 0 0 0 rgba(74,222,128,.25)} 50%{box-shadow:0 0 0 7px rgba(74,222,128,0)} }
  @keyframes dm-count-pop  { 0%{transform:scale(.8);opacity:0} 60%{transform:scale(1.1)} 100%{transform:scale(1);opacity:1} }

  /* ── Page ── */
  .dm-page { font-family:'Inter',sans-serif; animation:dm-fadeIn .4s ease; }

  /* ── Header ── */
  .dm-header {
    display:flex;align-items:flex-start;justify-content:space-between;gap:16px;
    margin-bottom:2rem;
    animation:dm-fadeUp .5s ease both;
  }
  .dm-title {
    font-family:'Cinzel',serif;font-size:26px;font-weight:500;
    color:#e8d59e;letter-spacing:.04em;margin-bottom:4px;
  }
  .dm-subtitle { font-size:13px;color:rgba(201,168,76,.42);letter-spacing:.04em; }

  /* ── Stat cards ── */
  .dm-stats {
    display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));
    gap:12px;margin-bottom:1.75rem;
    animation:dm-fadeUp .5s .08s ease both;
  }
  .dm-stat {
    background:rgba(12,9,3,.75);
    border:.5px solid rgba(201,168,76,.12);
    border-radius:13px;padding:14px 16px;
    backdrop-filter:blur(10px);
    transition:border-color .2s,transform .2s;
    cursor:pointer;
  }
  .dm-stat:hover{border-color:rgba(201,168,76,.28);transform:translateY(-2px);}
  .dm-stat.dm-stat--active{border-color:rgba(201,168,76,.4);background:rgba(201,168,76,.07);}
  .dm-stat-label{font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;color:rgba(201,168,76,.38);margin-bottom:6px;}
  .dm-stat-count{
    font-family:'Cinzel',serif;font-size:28px;font-weight:500;
    color:#e8d59e;line-height:1;
    animation:dm-count-pop .4s ease;
  }
  .dm-stat-count--gold  { color:#c9a84c; }
  .dm-stat-count--green { color:#4ade80; }
  .dm-stat-count--red   { color:#f87171; }
  .dm-stat-dot{
    display:inline-block;width:7px;height:7px;border-radius:50%;
    margin-right:6px;vertical-align:middle;margin-bottom:1px;
  }

  /* ── Filter tabs ── */
  .dm-tabs {
    display:flex;gap:6px;flex-wrap:wrap;
    margin-bottom:1.5rem;
    animation:dm-fadeUp .5s .14s ease both;
  }
  .dm-tab {
    position:relative;display:flex;align-items:center;gap:7px;
    padding:8px 14px;border-radius:9px;border:none;cursor:pointer;
    font-size:12.5px;font-weight:400;font-family:'Inter',sans-serif;
    background:rgba(12,9,3,.6);
    border:.5px solid rgba(201,168,76,.12);
    color:rgba(201,168,76,.45);
    transition:color .2s,background .2s,border-color .2s;
    overflow:hidden;
  }
  .dm-tab:hover{color:rgba(201,168,76,.75);border-color:rgba(201,168,76,.25);}
  .dm-tab.dm-tab--active{
    color:#e8d59e;
    background:rgba(201,168,76,.1);
    border-color:rgba(201,168,76,.35);
  }
  .dm-tab.dm-tab--active::after{
    content:'';
    position:absolute;bottom:0;left:0;height:1.5px;
    background:linear-gradient(90deg,transparent,#c9a84c,transparent);
    animation:dm-tab-active .35s ease both;
  }
  .dm-tab-count{
    background:rgba(201,168,76,.1);
    color:rgba(201,168,76,.6);
    border-radius:5px;padding:1px 7px;font-size:11px;
  }
  .dm-tab--active .dm-tab-count{background:rgba(201,168,76,.2);color:#c9a84c;}

  /* ── Table ── */
  .dm-table-wrap {
    background:rgba(12,9,3,.75);
    border:.5px solid rgba(201,168,76,.12);
    border-radius:16px;overflow:hidden;
    backdrop-filter:blur(10px);
    animation:dm-fadeUp .5s .2s ease both;
  }
  table.dm-table{width:100%;border-collapse:collapse;}
  table.dm-table thead tr{
    background:rgba(201,168,76,.05);
    border-bottom:.5px solid rgba(201,168,76,.1);
  }
  table.dm-table th{
    padding:12px 16px;text-align:left;
    font-size:10.5px;font-weight:500;letter-spacing:.1em;
    text-transform:uppercase;color:rgba(201,168,76,.45);
    white-space:nowrap;
  }
  table.dm-table tbody tr{
    border-bottom:.5px solid rgba(201,168,76,.05);
    transition:background .18s;
    animation:dm-row-in .35s ease both;
  }
  table.dm-table tbody tr:last-child{border-bottom:none;}
  table.dm-table tbody tr:hover{background:rgba(201,168,76,.03);}
  table.dm-table td{
    padding:14px 16px;font-size:13px;
    color:rgba(201,168,76,.6);vertical-align:middle;
  }

  /* ── Citoyen cell ── */
  .dm-citoyen-name{font-size:13px;font-weight:500;color:#e8d59e;margin-bottom:2px;}
  .dm-citoyen-id{font-size:11px;color:rgba(201,168,76,.3);letter-spacing:.03em;}

  /* ── Badge ── */
  .dm-badge{
    display:inline-flex;align-items:center;gap:5px;
    padding:4px 10px;border-radius:6px;
    font-size:11px;font-weight:500;letter-spacing:.03em;
    animation:dm-badge .3s ease;white-space:nowrap;
  }
  .dm-badge-dot{width:5px;height:5px;border-radius:50%;flex-shrink:0;}
  .dm-badge--gold  {background:rgba(201,168,76,.1);color:rgba(201,168,76,.85);}
  .dm-badge--gold  .dm-badge-dot{background:#c9a84c;}
  .dm-badge--green {background:rgba(74,222,128,.1);color:rgba(74,222,128,.85);}
  .dm-badge--green .dm-badge-dot{background:#4ade80;}
  .dm-badge--red   {background:rgba(248,113,113,.1);color:rgba(248,113,113,.8);}
  .dm-badge--red   .dm-badge-dot{background:#f87171;}

  /* ── Action panel ── */
  .dm-action-panel{
    display:flex;flex-direction:column;gap:8px;min-width:210px;
    animation:dm-action-in .25s ease;
  }
  .dm-action-input{
    width:100%;background:rgba(255,255,255,.04);
    border:.5px solid rgba(201,168,76,.18);border-radius:8px;
    color:#e8d59e;font-size:12px;font-family:'Inter',sans-serif;
    padding:7px 11px;outline:none;
    transition:border-color .2s,box-shadow .2s;
  }
  .dm-action-input::placeholder{color:rgba(201,168,76,.2);}
  .dm-action-input:focus{
    border-color:rgba(201,168,76,.45);
    box-shadow:0 0 0 3px rgba(201,168,76,.06);
  }
  .dm-action-btns{display:flex;gap:6px;flex-wrap:wrap;}

  /* Buttons */
  .dm-btn{
    display:inline-flex;align-items:center;gap:5px;
    padding:7px 12px;border-radius:8px;border:none;cursor:pointer;
    font-size:12px;font-weight:500;font-family:'Inter',sans-serif;
    transition:filter .2s,transform .15s;white-space:nowrap;
  }
  .dm-btn:hover{filter:brightness(1.15);transform:translateY(-1px);}
  .dm-btn:active{transform:scale(.97);}

  .dm-btn--approve{
    background:rgba(74,222,128,.12);color:rgba(74,222,128,.9);
    border:.5px solid rgba(74,222,128,.22);
  }
  .dm-btn--approve:hover{animation:dm-pulse-green .8s ease;}
  .dm-btn--reject{
    background:rgba(248,113,113,.1);color:rgba(248,113,113,.8);
    border:.5px solid rgba(248,113,113,.2);
  }
  .dm-btn--secondary{
    background:rgba(201,168,76,.07);color:rgba(201,168,76,.5);
    border:.5px solid rgba(201,168,76,.15);
  }
  .dm-btn--secondary:hover{color:#e8d59e;}
  .dm-btn--traiter{
    background:rgba(201,168,76,.08);color:rgba(201,168,76,.65);
    border:.5px solid rgba(201,168,76,.18);
    padding:6px 14px;
  }
  .dm-btn--traiter:hover{background:rgba(201,168,76,.15);animation:dm-pulse-gold .8s ease;}

  /* ── Date cell ── */
  .dm-date{font-size:12px;color:rgba(201,168,76,.45);}
  .dm-dash{color:rgba(201,168,76,.2);}

  /* ── Commentaire ── */
  .dm-comment{
    max-width:150px;overflow:hidden;text-overflow:ellipsis;
    white-space:nowrap;font-size:12px;font-style:italic;
    color:rgba(201,168,76,.45);
  }

  /* ── Empty / Spinner ── */
  .dm-empty{
    display:flex;flex-direction:column;align-items:center;
    justify-content:center;gap:12px;padding:3.5rem 2rem;
  }
  .dm-empty-icon{
    width:60px;height:60px;border-radius:50%;
    background:rgba(201,168,76,.06);
    display:flex;align-items:center;justify-content:center;
    color:rgba(201,168,76,.28);
    animation:dm-float 3s ease-in-out infinite;
  }
  .dm-empty-text{font-size:13px;color:rgba(201,168,76,.28);letter-spacing:.04em;}
  .dm-spinner{
    width:32px;height:32px;border-radius:50%;
    border:2px solid rgba(201,168,76,.1);border-top-color:#c9a84c;
    animation:dm-spin .8s linear infinite;
  }
`;

function injectStyles() {
  if (document.getElementById("vf-demandes-styles")) return;
  const el = document.createElement("style");
  el.id = "vf-demandes-styles";
  el.textContent = CSS;
  document.head.appendChild(el);
}

/* ─── Config statuts ─────────────────────────────────────────────── */
const STATUT_CFG = {
  EnAttente: {
    badgeCls: "dm-badge--gold",
    label: "En attente",
    dot: "#c9a84c",
  },
  Approuvee: {
    badgeCls: "dm-badge--green",
    label: "Approuvée",
    dot: "#4ade80",
  },
  Rejetee: { badgeCls: "dm-badge--red", label: "Rejetée", dot: "#f87171" },
};

const TABS = [
  { key: "all", label: "Toutes" },
  { key: "EnAttente", label: "En attente" },
  { key: "Approuvee", label: "Approuvées" },
  { key: "Rejetee", label: "Rejetées" },
];

/* ─── Stat card ──────────────────────────────────────────────────── */
function StatCard({ label, count, colorCls, dotColor, active, onClick }) {
  return (
    <div
      className={`dm-stat${active ? " dm-stat--active" : ""}`}
      onClick={onClick}
    >
      <div className="dm-stat-label">
        {dotColor && (
          <span className="dm-stat-dot" style={{ background: dotColor }} />
        )}
        {label}
      </div>
      <div className={`dm-stat-count ${colorCls || ""}`}>{count}</div>
    </div>
  );
}

/* ─── Page ───────────────────────────────────────────────────────── */
export default function Demandes() {
  const [demandes, setDemandes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [commentaire, setCommentaire] = useState("");
  const [actionId, setActionId] = useState(null);

  useEffect(() => {
    injectStyles();
  }, []);

  const load = () => {
    setLoading(true);
    demandeAPI
      .getAll()
      .then((r) => setDemandes(r.data))
      .catch(() => toast.error("Erreur chargement"))
      .finally(() => setLoading(false));
  };
  useEffect(() => {
    load();
  }, []);

  const handleAction = async (id, statut) => {
    try {
      await demandeAPI.updateStatus(id, {
        statut,
        commentaire: commentaire || null,
      });
      toast.success(
        `Demande ${statut === "Approuvee" ? "approuvée" : "rejetée"}`,
      );
      setActionId(null);
      setCommentaire("");
      load();
    } catch {
      toast.error("Erreur traitement");
    }
  };

  const filtered = demandes.filter(
    (d) => filter === "all" || d.statut === filter,
  );

  const counts = {
    all: demandes.length,
    EnAttente: demandes.filter((d) => d.statut === "EnAttente").length,
    Approuvee: demandes.filter((d) => d.statut === "Approuvee").length,
    Rejetee: demandes.filter((d) => d.statut === "Rejetee").length,
  };

  return (
    <div className="dm-page">
      {/* Header */}
      <div className="dm-header">
        <div>
          <h1 className="dm-title">Demandes CIN</h1>
          <p className="dm-subtitle">
            Gestion des demandes de carte d'identité
          </p>
        </div>
      </div>

      {/* Stat cards */}
      <div className="dm-stats">
        <StatCard
          label="Total"
          count={counts.all}
          active={filter === "all"}
          onClick={() => setFilter("all")}
        />
        <StatCard
          label="En attente"
          count={counts.EnAttente}
          colorCls="dm-stat-count--gold"
          dotColor="#c9a84c"
          active={filter === "EnAttente"}
          onClick={() => setFilter("EnAttente")}
        />
        <StatCard
          label="Approuvées"
          count={counts.Approuvee}
          colorCls="dm-stat-count--green"
          dotColor="#4ade80"
          active={filter === "Approuvee"}
          onClick={() => setFilter("Approuvee")}
        />
        <StatCard
          label="Rejetées"
          count={counts.Rejetee}
          colorCls="dm-stat-count--red"
          dotColor="#f87171"
          active={filter === "Rejetee"}
          onClick={() => setFilter("Rejetee")}
        />
      </div>

      {/* Filter tabs */}
      <div className="dm-tabs">
        {TABS.map((t) => (
          <button
            key={t.key}
            className={`dm-tab${filter === t.key ? " dm-tab--active" : ""}`}
            onClick={() => setFilter(t.key)}
          >
            {t.label}
            <span className="dm-tab-count">{counts[t.key]}</span>
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="dm-table-wrap">
        <table className="dm-table">
          <thead>
            <tr>
              <th>Citoyen</th>
              <th>Statut</th>
              <th>Soumise le</th>
              <th>Traitée le</th>
              <th>Commentaire</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6}>
                  <div className="dm-empty">
                    <div className="dm-spinner" />
                  </div>
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={6}>
                  <div className="dm-empty">
                    <div className="dm-empty-icon">
                      <FileText size={26} />
                    </div>
                    <p className="dm-empty-text">
                      Aucune demande{" "}
                      {filter !== "all"
                        ? STATUT_CFG[filter]?.label?.toLowerCase()
                        : ""}
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              filtered.map((d, i) => {
                const cfg = STATUT_CFG[d.statut] || STATUT_CFG.EnAttente;
                const isExpanded = actionId === d.id;
                return (
                  <tr key={d.id} style={{ animationDelay: `${i * 0.04}s` }}>
                    {/* Citoyen */}
                    <td>
                      <div className="dm-citoyen-name">
                        {d.citoyenNomComplet}
                      </div>
                      <div className="dm-citoyen-id">ID #{d.citoyenId}</div>
                    </td>

                    {/* Statut */}
                    <td>
                      <span className={`dm-badge ${cfg.badgeCls}`}>
                        <span className="dm-badge-dot" />
                        {cfg.label}
                      </span>
                    </td>

                    {/* Dates */}
                    <td>
                      <span className="dm-date">
                        {new Date(d.createdAt).toLocaleDateString("fr-FR")}
                      </span>
                    </td>
                    <td>
                      {d.traiteeAt ? (
                        <span className="dm-date">
                          {new Date(d.traiteeAt).toLocaleDateString("fr-FR")}
                        </span>
                      ) : (
                        <span className="dm-dash">—</span>
                      )}
                    </td>

                    {/* Commentaire */}
                    <td>
                      {d.commentaire ? (
                        <span className="dm-comment" title={d.commentaire}>
                          {d.commentaire}
                        </span>
                      ) : (
                        <span className="dm-dash">—</span>
                      )}
                    </td>

                    {/* Actions */}
                    <td>
                      {d.statut === "EnAttente" &&
                        (isExpanded ? (
                          <div className="dm-action-panel">
                            <input
                              className="dm-action-input"
                              placeholder="Commentaire (optionnel)…"
                              value={commentaire}
                              onChange={(e) => setCommentaire(e.target.value)}
                              onKeyDown={(e) =>
                                e.key === "Escape" && setActionId(null)
                              }
                              autoFocus
                            />
                            <div className="dm-action-btns">
                              <button
                                className="dm-btn dm-btn--approve"
                                onClick={() => handleAction(d.id, "Approuvee")}
                              >
                                <CheckCircle size={12} /> Approuver
                              </button>
                              <button
                                className="dm-btn dm-btn--reject"
                                onClick={() => handleAction(d.id, "Rejetee")}
                              >
                                <XCircle size={12} /> Rejeter
                              </button>
                              <button
                                className="dm-btn dm-btn--secondary"
                                onClick={() => {
                                  setActionId(null);
                                  setCommentaire("");
                                }}
                              >
                                <ChevronUp size={12} />
                              </button>
                            </div>
                          </div>
                        ) : (
                          <button
                            className="dm-btn dm-btn--traiter"
                            onClick={() => {
                              setActionId(d.id);
                              setCommentaire("");
                            }}
                          >
                            <ChevronDown size={13} /> Traiter
                          </button>
                        ))}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

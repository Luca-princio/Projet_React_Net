import { useEffect, useState, useRef } from "react";
import {
  Plus,
  CheckCircle,
  XCircle,
  Award,
  X,
  Search,
  Filter,
} from "lucide-react";
import toast from "react-hot-toast";
import { candidatAPI, electionAPI, fokontanyAPI } from "../services/api";

/* ─── Styles ──────────────────────────────────────────────────────── */
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;500;600&family=Inter:wght@300;400;500&display=swap');

  @keyframes cd-fadeUp   { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
  @keyframes cd-fadeIn   { from{opacity:0} to{opacity:1} }
  @keyframes cd-shimmer  { 0%{background-position:-200% center} 100%{background-position:200% center} }
  @keyframes cd-spin     { to{transform:rotate(360deg)} }
  @keyframes cd-pop      { 0%{transform:scale(.8);opacity:0} 60%{transform:scale(1.06)} 100%{transform:scale(1);opacity:1} }
  @keyframes cd-slideDown{ from{opacity:0;transform:translateY(-10px)} to{opacity:1;transform:translateY(0)} }
  @keyframes cd-pulse    { 0%,100%{box-shadow:0 0 0 0 rgba(201,168,76,.35)} 50%{box-shadow:0 0 0 8px rgba(201,168,76,0)} }
  @keyframes cd-pulse-green{ 0%,100%{box-shadow:0 0 0 0 rgba(74,222,128,.3)} 50%{box-shadow:0 0 0 8px rgba(74,222,128,0)} }
  @keyframes cd-twinkle  { 0%,100%{opacity:.08;transform:scale(1)} 50%{opacity:.4;transform:scale(1.4)} }
  @keyframes cd-card-in  { from{opacity:0;transform:translateY(16px) scale(.97)} to{opacity:1;transform:translateY(0) scale(1)} }
  @keyframes cd-overlay-in{ from{opacity:0} to{opacity:1} }
  @keyframes cd-modal-in { from{opacity:0;transform:translateY(20px) scale(.96)} to{opacity:1;transform:translateY(0) scale(1)} }
  @keyframes cd-badge-pop{ 0%{transform:scale(.7)} 60%{transform:scale(1.12)} 100%{transform:scale(1)} }
  @keyframes cd-checkDraw{ from{stroke-dashoffset:20} to{stroke-dashoffset:0} }
  @keyframes cd-float    { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-5px)} }
  @keyframes cd-rotate   { to{transform:rotate(360deg)} }
  @keyframes cd-progress { from{width:0} to{width:var(--w)} }

  /* ── Page ── */
  .cd-page {
    font-family:'Inter',sans-serif;
    padding:2rem;
    animation:cd-fadeIn .4s ease;
  }

  /* Stars/Grid — hidden, handled by parent layout */
  .cd-stars,.cd-grid-bg{display:none;}

  /* ── Header ── */
  .cd-header{
    display:flex;align-items:flex-start;justify-content:space-between;gap:16px;
    margin-bottom:2rem;
    animation:cd-fadeUp .5s ease both;
    position:relative;
  }
  .cd-title{
    font-family:'Cinzel',serif;font-size:26px;font-weight:500;
    color:#e8d59e;letter-spacing:.04em;margin-bottom:4px;
  }
  .cd-subtitle{font-size:13px;color:rgba(201,168,76,.45);letter-spacing:.04em;}

  /* ── Primary button ── */
  .cd-btn-primary{
    position:relative;overflow:hidden;
    display:flex;align-items:center;gap:8px;
    padding:10px 18px;border-radius:11px;border:none;
    background:linear-gradient(135deg,#c9a84c 0%,#9e7222 100%);
    color:#0d0a04;font-size:13px;font-weight:500;
    font-family:'Inter',sans-serif;cursor:pointer;white-space:nowrap;
    transition:transform .15s,filter .2s;
  }
  .cd-btn-primary::after{
    content:'';position:absolute;inset:0;
    background:linear-gradient(90deg,transparent,rgba(255,255,255,.22),transparent);
    background-size:200% 100%;
    animation:cd-shimmer 2.5s 1s linear infinite;
  }
  .cd-btn-primary:hover{filter:brightness(1.12);transform:translateY(-1px);}
  .cd-btn-primary:active{transform:scale(.98);}

  /* ── Filter bar ── */
  .cd-filter-bar{
    display:flex;align-items:center;gap:12px;flex-wrap:wrap;
    padding:14px 18px;
    background:rgba(12,9,3,.75);
    border:.5px solid rgba(201,168,76,.14);
    border-radius:14px;
    margin-bottom:1.75rem;
    backdrop-filter:blur(12px);
    animation:cd-fadeUp .5s .1s ease both;
  }
  .cd-filter-label{
    display:flex;align-items:center;gap:6px;
    font-size:12px;color:rgba(201,168,76,.45);
    white-space:nowrap;letter-spacing:.04em;
  }
  .cd-select{
    flex:1;min-width:200px;max-width:320px;height:38px;
    background:rgba(255,255,255,.035);
    border:.5px solid rgba(201,168,76,.18);
    border-radius:9px;
    color:#e8d59e;font-size:13px;font-family:'Inter',sans-serif;
    padding:0 12px;outline:none;
    transition:border-color .2s,box-shadow .2s;
  }
  .cd-select:focus{border-color:rgba(201,168,76,.5);box-shadow:0 0 0 3px rgba(201,168,76,.07);}
  .cd-select option{background:#0d0a04;color:#e8d59e;}

  /* ── Grid cards ── */
  .cd-cards{
    display:grid;
    grid-template-columns:repeat(auto-fill,minmax(290px,1fr));
    gap:16px;
  }

  /* ── Card ── */
  .cd-card{
    position:relative;
    background:rgba(12,9,3,.8);
    border:.5px solid rgba(201,168,76,.16);
    border-radius:16px;
    padding:1.25rem;
    display:flex;flex-direction:column;gap:14px;
    backdrop-filter:blur(12px);
    transition:border-color .25s,transform .2s;
    animation:cd-card-in .5s ease both;
    overflow:hidden;
  }
  .cd-card::before{
    content:'';position:absolute;top:0;left:10%;right:10%;height:1px;
    background:linear-gradient(90deg,transparent,rgba(201,168,76,.35),transparent);
  }
  .cd-card:hover{border-color:rgba(201,168,76,.32);transform:translateY(-2px);}

  /* Card shimmer on hover */
  .cd-card::after{
    content:'';position:absolute;inset:0;border-radius:16px;
    background:linear-gradient(135deg,rgba(201,168,76,.03),transparent 60%);
    opacity:0;transition:opacity .3s;pointer-events:none;
  }
  .cd-card:hover::after{opacity:1;}

  /* ── Avatar ── */
  .cd-avatar-wrap{
    position:relative;
    display:flex;align-items:center;gap:12px;
  }
  .cd-avatar{
    position:relative;
    width:52px;height:52px;border-radius:50%;
    background:linear-gradient(135deg,#c9a84c,#7a5010);
    display:flex;align-items:center;justify-content:center;
    font-family:'Cinzel',serif;font-size:16px;font-weight:500;
    color:#0d0a04;flex-shrink:0;
    animation:cd-float 3.5s ease-in-out infinite;
  }
  .cd-avatar img{width:100%;height:100%;border-radius:50%;object-fit:cover;}
  .cd-avatar-ring{
    position:absolute;inset:-3px;border-radius:50%;
    background:conic-gradient(rgba(201,168,76,.6) 0deg,transparent 180deg,rgba(201,168,76,.2) 360deg);
    animation:cd-rotate 5s linear infinite;
    z-index:-1;
  }

  .cd-name{font-size:14px;font-weight:500;color:#e8d59e;margin-bottom:2px;}
  .cd-fokontany{font-size:11.5px;color:rgba(201,168,76,.42);letter-spacing:.03em;}

  /* ── Programme ── */
  .cd-programme{
    font-size:12.5px;color:rgba(201,168,76,.5);
    border-left:2px solid rgba(201,168,76,.2);
    padding-left:10px;
    font-style:italic;line-height:1.55;
  }

  /* ── Votes bar ── */
  .cd-votes-row{display:flex;align-items:center;gap:8px;}
  .cd-votes-track{
    flex:1;height:4px;border-radius:2px;
    background:rgba(201,168,76,.1);overflow:hidden;
  }
  .cd-votes-fill{
    height:100%;border-radius:2px;
    background:linear-gradient(90deg,#7a5010,#c9a84c);
    animation:cd-progress .8s ease both;
    animation-delay:.3s;
  }
  .cd-votes-count{font-size:11px;color:rgba(201,168,76,.4);white-space:nowrap;}

  /* ── Badge ── */
  .cd-badge{
    display:inline-flex;align-items:center;gap:5px;
    padding:4px 10px;border-radius:6px;
    font-size:11px;font-weight:500;letter-spacing:.04em;
    animation:cd-badge-pop .3s ease;
  }
  .cd-badge-dot{width:5px;height:5px;border-radius:50%;}
  .cd-badge--pending { background:rgba(201,168,76,.1); color:rgba(201,168,76,.8);  }
  .cd-badge--pending .cd-badge-dot { background:#c9a84c; }
  .cd-badge--valid   { background:rgba(74,222,128,.1);  color:rgba(74,222,128,.85); }
  .cd-badge--valid .cd-badge-dot   { background:#4ade80; }
  .cd-badge--reject  { background:rgba(248,113,113,.1); color:rgba(248,113,113,.8); }
  .cd-badge--reject .cd-badge-dot  { background:#f87171; }

  /* ── Action buttons ── */
  .cd-actions{
    display:flex;gap:8px;
    padding-top:10px;
    border-top:.5px solid rgba(201,168,76,.1);
  }
  .cd-btn-validate,.cd-btn-reject{
    flex:1;display:flex;align-items:center;justify-content:center;gap:6px;
    height:34px;border-radius:8px;border:none;cursor:pointer;
    font-size:12px;font-weight:500;font-family:'Inter',sans-serif;
    transition:filter .2s,transform .15s;
  }
  .cd-btn-validate{
    background:rgba(74,222,128,.12);color:rgba(74,222,128,.85);
    border:.5px solid rgba(74,222,128,.2);
  }
  .cd-btn-validate:hover{filter:brightness(1.2);transform:translateY(-1px);animation:cd-pulse-green .8s ease;}
  .cd-btn-reject{
    background:rgba(248,113,113,.1);color:rgba(248,113,113,.75);
    border:.5px solid rgba(248,113,113,.18);
  }
  .cd-btn-reject:hover{filter:brightness(1.2);transform:translateY(-1px);}

  /* ── Empty state ── */
  .cd-empty{
    display:flex;flex-direction:column;align-items:center;justify-content:center;
    gap:16px;padding:4rem 2rem;
    background:rgba(12,9,3,.6);
    border:.5px solid rgba(201,168,76,.12);
    border-radius:16px;
    animation:cd-fadeUp .5s ease;
  }
  .cd-empty-icon{
    width:72px;height:72px;border-radius:50%;
    background:rgba(201,168,76,.07);
    display:flex;align-items:center;justify-content:center;
    color:rgba(201,168,76,.35);
    animation:cd-float 3s ease-in-out infinite;
  }
  .cd-empty-text{font-size:14px;color:rgba(201,168,76,.35);letter-spacing:.04em;}

  /* ── Spinner ── */
  .cd-spinner-wrap{
    display:flex;align-items:center;justify-content:center;height:220px;
  }
  .cd-spinner{
    width:36px;height:36px;border-radius:50%;
    border:2px solid rgba(201,168,76,.1);
    border-top-color:#c9a84c;
    animation:cd-spin .8s linear infinite;
  }

  /* ── Modal overlay ── */
  .cd-overlay{
    position:fixed;inset:0;z-index:200;
    background:rgba(4,3,1,.75);
    backdrop-filter:blur(8px);
    display:flex;align-items:center;justify-content:center;
    padding:1rem;
    animation:cd-overlay-in .25s ease;
  }
  .cd-modal{
    width:100%;max-width:520px;
    background:rgba(10,7,2,.95);
    border:.5px solid rgba(201,168,76,.22);
    border-radius:20px;
    padding:2rem;
    position:relative;
    animation:cd-modal-in .35s cubic-bezier(.22,1,.36,1);
    max-height:90vh;overflow-y:auto;scrollbar-width:none;
  }
  .cd-modal::-webkit-scrollbar{display:none;}
  .cd-modal::before{
    content:'';position:absolute;top:0;left:12%;right:12%;height:1px;
    background:linear-gradient(90deg,transparent,rgba(201,168,76,.55),transparent);
  }

  .cd-modal-header{
    display:flex;align-items:center;justify-content:space-between;
    margin-bottom:1.5rem;
  }
  .cd-modal-title{
    font-family:'Cinzel',serif;font-size:18px;font-weight:500;
    color:#e8d59e;letter-spacing:.04em;
  }
  .cd-btn-close{
    width:30px;height:30px;border-radius:8px;border:none;
    background:rgba(201,168,76,.08);color:rgba(201,168,76,.5);
    display:flex;align-items:center;justify-content:center;
    cursor:pointer;transition:background .2s,color .2s;
  }
  .cd-btn-close:hover{background:rgba(201,168,76,.15);color:#e8d59e;}

  /* ── Form fields in modal ── */
  .cd-form-row{display:grid;grid-template-columns:1fr 1fr;gap:12px;}
  .cd-form-group{display:flex;flex-direction:column;gap:6px;margin-bottom:1rem;}
  .cd-form-label{
    font-size:11px;font-weight:500;letter-spacing:.09em;
    text-transform:uppercase;color:rgba(201,168,76,.55);
  }
  .cd-form-input,.cd-form-select,.cd-form-textarea{
    background:rgba(255,255,255,.035);
    border:.5px solid rgba(201,168,76,.18);
    border-radius:10px;
    color:#e8d59e;font-size:13px;font-family:'Inter',sans-serif;
    padding:0 13px;outline:none;
    transition:border-color .2s,box-shadow .2s;
  }
  .cd-form-input,.cd-form-select{height:42px;}
  .cd-form-textarea{
    padding:11px 13px;min-height:90px;resize:vertical;
    line-height:1.55;
  }
  .cd-form-input::placeholder,.cd-form-textarea::placeholder{color:rgba(201,168,76,.2);}
  .cd-form-input:focus,.cd-form-select:focus,.cd-form-textarea:focus{
    border-color:rgba(201,168,76,.5);
    box-shadow:0 0 0 3px rgba(201,168,76,.07);
  }
  .cd-form-select option{background:#0d0a04;color:#e8d59e;}

  .cd-modal-footer{display:flex;gap:10px;justify-content:flex-end;margin-top:.5rem;}
  .cd-btn-cancel{
    padding:9px 16px;border-radius:9px;
    border:.5px solid rgba(201,168,76,.2);
    background:transparent;color:rgba(201,168,76,.5);
    font-size:13px;font-family:'Inter',sans-serif;cursor:pointer;
    transition:background .2s,color .2s;
  }
  .cd-btn-cancel:hover{background:rgba(201,168,76,.07);color:#e8d59e;}
`;

function injectStyles() {
  if (document.getElementById("vf-candidats-styles")) return;
  const el = document.createElement("style");
  el.id = "vf-candidats-styles";
  el.textContent = CSS;
  document.head.appendChild(el);
}

/* ─── Stars ──────────────────────────────────────────────────────── */
function Stars() {
  const stars = Array.from({ length: 22 }, (_, i) => ({
    id: i,
    left: `${Math.random() * 100}%`,
    top: `${Math.random() * 100}%`,
    size: Math.random() > 0.72 ? 3 : 2,
    d: `${2.5 + Math.random() * 3}s`,
    dl: `${Math.random() * 5}s`,
  }));
  return (
    <div className="cd-stars">
      {stars.map((s) => (
        <div
          key={s.id}
          className="cd-star"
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

/* ─── Badge statut ───────────────────────────────────────────────── */
const BADGE = {
  EnAttente: { cls: "cd-badge--pending", label: "En attente" },
  Valide: { cls: "cd-badge--valid", label: "Validé" },
  Rejete: { cls: "cd-badge--reject", label: "Rejeté" },
};

const STATUT_CANDIDAT_NAMES = ["EnAttente", "Valide", "Rejete"];
const normalizeCandidat = (c) => ({
  ...c,
  statut:
    typeof c.statut === "number"
      ? (STATUT_CANDIDAT_NAMES[c.statut] ?? "EnAttente")
      : c.statut,
});

/* ─── Modal ──────────────────────────────────────────────────────── */
function Modal({ open, onClose, title, children }) {
  useEffect(() => {
    const fn = (e) => {
      if (e.key === "Escape") onClose();
    };
    if (open) document.addEventListener("keydown", fn);
    return () => document.removeEventListener("keydown", fn);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="cd-overlay" onClick={onClose}>
      <div className="cd-modal" onClick={(e) => e.stopPropagation()}>
        <div className="cd-modal-header">
          <h2 className="cd-modal-title">{title}</h2>
          <button className="cd-btn-close" onClick={onClose}>
            <X size={14} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* ─── Candidat Card ──────────────────────────────────────────────── */
function CandidatCard({ c, index, onValidate }) {
  const maxVotes = 100; // Relative — adjust if you have total
  const pct = Math.min(
    (c.nbVotes / Math.max(maxVotes, c.nbVotes + 1)) * 100,
    100,
  );
  const badge = BADGE[c.statut] || BADGE.EnAttente;

  return (
    <div className="cd-card" style={{ animationDelay: `${index * 0.06}s` }}>
      {/* Avatar + nom */}
      <div className="cd-avatar-wrap">
        <div style={{ position: "relative" }}>
          <div className="cd-avatar-ring" />
          <div className="cd-avatar">
            {c.photoUrl ? (
              <img src={c.photoUrl} alt="" />
            ) : (
              `${c.prenom?.[0] ?? ""}${c.nom?.[0] ?? ""}`
            )}
          </div>
        </div>
        <div>
          <div className="cd-name">
            {c.prenom} {c.nom}
          </div>
          <div className="cd-fokontany">{c.fokontanyNom}</div>
        </div>
      </div>

      {/* Programme */}
      {c.programme && (
        <p className="cd-programme">
          {c.programme.length > 120
            ? c.programme.slice(0, 120) + "…"
            : c.programme}
        </p>
      )}

      {/* Votes bar */}
      <div className="cd-votes-row">
        <div className="cd-votes-track">
          <div
            className="cd-votes-fill"
            style={{ "--w": `${pct}%`, width: `${pct}%` }}
          />
        </div>
        <span className="cd-votes-count">
          {c.nbVotes} vote{c.nbVotes !== 1 ? "s" : ""}
        </span>
      </div>

      {/* Statut badge */}
      <div>
        <span className={`cd-badge ${badge.cls}`}>
          <span className="cd-badge-dot" />
          {badge.label}
        </span>
      </div>

      {/* Actions */}
      {c.statut === "EnAttente" && (
        <div className="cd-actions">
          <button
            className="cd-btn-validate"
            onClick={() => onValidate(c.id, "Valide")}
          >
            <CheckCircle size={13} /> Valider
          </button>
          <button
            className="cd-btn-reject"
            onClick={() => onValidate(c.id, "Rejete")}
          >
            <XCircle size={13} /> Rejeter
          </button>
        </div>
      )}
    </div>
  );
}

/* ─── Page principale ────────────────────────────────────────────── */
export default function Candidats() {
  const [candidats, setCandidats] = useState([]);
  const [elections, setElections] = useState([]);
  const [fokontanys, setFokontanys] = useState([]);
  const [selectedElection, setSelectedElection] = useState("");
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    nom: "",
    prenom: "",
    programme: "",
    electionId: "",
    fokontanyId: "",
  });

  useEffect(() => {
    injectStyles();
  }, []);

  const load = () => {
    setLoading(true);
    Promise.all([
      candidatAPI.getAll(selectedElection || undefined),
      electionAPI.getAll(),
      fokontanyAPI.getAll(),
    ])
      .then(([c, e, f]) => {
        setCandidats(c.data.map(normalizeCandidat));
        setElections(e.data);
        setFokontanys(f.data);
      })
      .catch(() => toast.error("Erreur chargement"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [selectedElection]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await candidatAPI.create({
        nom: form.nom,
        prenom: form.prenom,
        programme: form.programme || null,
        electionId: Number(form.electionId),
        fokontanyId: Number(form.fokontanyId),
      });
      toast.success("Candidat enregistré");
      setModalOpen(false);
      setForm({
        nom: "",
        prenom: "",
        programme: "",
        electionId: "",
        fokontanyId: "",
      });
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Erreur");
    }
  };

  const handleValidate = async (id, statut) => {
    try {
      await candidatAPI.validate(id, statut);
      toast.success(
        `Candidature ${statut === "Valide" ? "validée" : "rejetée"}`,
      );
      load();
    } catch {
      toast.error("Erreur");
    }
  };

  return (
    <div className="cd-page">
      {/* Header */}
      <div className="cd-header">
        <div>
          <h1 className="cd-title">Candidats</h1>
          <p className="cd-subtitle">
            {candidats.length} candidat{candidats.length !== 1 ? "s" : ""}{" "}
            enregistré{candidats.length !== 1 ? "s" : ""}
          </p>
        </div>
        <button className="cd-btn-primary" onClick={() => setModalOpen(true)}>
          <Plus size={15} /> Nouveau candidat
        </button>
      </div>

      {/* Filter */}
      <div className="cd-filter-bar">
        <span className="cd-filter-label">
          <Filter size={13} /> Filtrer par élection
        </span>
        <select
          className="cd-select"
          value={selectedElection}
          onChange={(e) => setSelectedElection(e.target.value)}
        >
          <option value="">Toutes les élections</option>
          {elections.map((e) => (
            <option key={e.id} value={e.id}>
              {e.titre}
            </option>
          ))}
        </select>
      </div>

      {/* Content */}
      {loading ? (
        <div className="cd-spinner-wrap">
          <div className="cd-spinner" />
        </div>
      ) : candidats.length === 0 ? (
        <div className="cd-empty">
          <div className="cd-empty-icon">
            <Award size={30} />
          </div>
          <p className="cd-empty-text">Aucun candidat enregistré</p>
          <button className="cd-btn-primary" onClick={() => setModalOpen(true)}>
            <Plus size={14} /> Ajouter le premier candidat
          </button>
        </div>
      ) : (
        <div className="cd-cards">
          {candidats.map((c, i) => (
            <CandidatCard
              key={c.id}
              c={c}
              index={i}
              onValidate={handleValidate}
            />
          ))}
        </div>
      )}

      {/* Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Nouveau candidat"
      >
        <form onSubmit={handleCreate}>
          <div className="cd-form-row">
            <div className="cd-form-group">
              <label className="cd-form-label">Prénom</label>
              <input
                className="cd-form-input"
                required
                placeholder="Jean"
                value={form.prenom}
                onChange={(e) =>
                  setForm((p) => ({ ...p, prenom: e.target.value }))
                }
              />
            </div>
            <div className="cd-form-group">
              <label className="cd-form-label">Nom</label>
              <input
                className="cd-form-input"
                required
                placeholder="Rakoto"
                value={form.nom}
                onChange={(e) =>
                  setForm((p) => ({ ...p, nom: e.target.value }))
                }
              />
            </div>
          </div>

          <div className="cd-form-group">
            <label className="cd-form-label">Élection</label>
            <select
              className="cd-form-select"
              required
              value={form.electionId}
              onChange={(e) =>
                setForm((p) => ({ ...p, electionId: e.target.value }))
              }
            >
              <option value="">— Sélectionner une élection —</option>
              {elections.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.titre}
                </option>
              ))}
            </select>
          </div>

          <div className="cd-form-group">
            <label className="cd-form-label">Fokontany</label>
            <select
              className="cd-form-select"
              required
              value={form.fokontanyId}
              onChange={(e) =>
                setForm((p) => ({ ...p, fokontanyId: e.target.value }))
              }
            >
              <option value="">— Sélectionner un fokontany —</option>
              {fokontanys.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.nom}
                </option>
              ))}
            </select>
          </div>

          <div className="cd-form-group">
            <label className="cd-form-label">Programme (résumé)</label>
            <textarea
              className="cd-form-textarea"
              placeholder="Décrivez le programme du candidat…"
              value={form.programme}
              onChange={(e) =>
                setForm((p) => ({ ...p, programme: e.target.value }))
              }
            />
          </div>

          <div className="cd-modal-footer">
            <button
              type="button"
              className="cd-btn-cancel"
              onClick={() => setModalOpen(false)}
            >
              Annuler
            </button>
            <button type="submit" className="cd-btn-primary">
              <Plus size={14} /> Enregistrer
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

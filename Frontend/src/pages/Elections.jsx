import { useEffect, useState } from "react";
import {
  Plus,
  ToggleLeft,
  ToggleRight,
  Calendar,
  X,
  MapPin,
  Users,
  Vote,
} from "lucide-react";
import toast from "react-hot-toast";
import { electionAPI, fokontanyAPI } from "../services/api";

/* ─── Styles ──────────────────────────────────────────────────────── */
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;500;600&family=Inter:wght@300;400;500&display=swap');

  @keyframes el-fadeUp   { from{opacity:0;transform:translateY(18px)} to{opacity:1;transform:translateY(0)} }
  @keyframes el-fadeIn   { from{opacity:0} to{opacity:1} }
  @keyframes el-shimmer  { 0%{background-position:-200% center} 100%{background-position:200% center} }
  @keyframes el-spin     { to{transform:rotate(360deg)} }
  @keyframes el-float    { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-6px)} }
  @keyframes el-card-in  { from{opacity:0;transform:translateY(14px) scale(.98)} to{opacity:1;transform:translateY(0) scale(1)} }
  @keyframes el-overlay  { from{opacity:0} to{opacity:1} }
  @keyframes el-modal    { from{opacity:0;transform:translateY(18px) scale(.97)} to{opacity:1;transform:translateY(0) scale(1)} }
  @keyframes el-badge    { 0%{transform:scale(.75)} 60%{transform:scale(1.1)} 100%{transform:scale(1)} }
  @keyframes el-pulse-green { 0%,100%{box-shadow:0 0 0 0 rgba(74,222,128,.3)} 50%{box-shadow:0 0 0 10px rgba(74,222,128,0)} }
  @keyframes el-pulse-red   { 0%,100%{box-shadow:0 0 0 0 rgba(248,113,113,.25)} 50%{box-shadow:0 0 0 10px rgba(248,113,113,0)} }
  @keyframes el-toggle-on  { from{transform:translateX(-12px);opacity:0} to{transform:translateX(0);opacity:1} }
  @keyframes el-rotate { to{transform:rotate(360deg)} }
  @keyframes el-glow-line { from{width:0} to{width:100%} }
  @keyframes el-count { from{opacity:0;transform:translateY(4px)} to{opacity:1;transform:translateY(0)} }

  /* ── Page ── */
  .el-page { font-family:'Inter',sans-serif; animation:el-fadeIn .4s ease; }

  /* ── Header ── */
  .el-header {
    display:flex;align-items:flex-start;justify-content:space-between;gap:16px;
    margin-bottom:2rem;
    animation:el-fadeUp .5s ease both;
  }
  .el-title {
    font-family:'Cinzel',serif;font-size:26px;font-weight:500;
    color:#e8d59e;letter-spacing:.04em;margin-bottom:4px;
  }
  .el-subtitle { font-size:13px;color:rgba(201,168,76,.42);letter-spacing:.04em; }

  /* ── Primary button ── */
  .el-btn-primary {
    position:relative;overflow:hidden;
    display:flex;align-items:center;gap:8px;
    padding:10px 18px;border-radius:11px;border:none;
    background:linear-gradient(135deg,#c9a84c 0%,#9e7222 100%);
    color:#0d0a04;font-size:13px;font-weight:500;
    font-family:'Inter',sans-serif;cursor:pointer;white-space:nowrap;
    transition:transform .15s,filter .2s;
  }
  .el-btn-primary::after {
    content:'';position:absolute;inset:0;
    background:linear-gradient(90deg,transparent,rgba(255,255,255,.22),transparent);
    background-size:200% 100%;
    animation:el-shimmer 2.5s 1s linear infinite;
  }
  .el-btn-primary:hover{filter:brightness(1.12);transform:translateY(-1px);}
  .el-btn-primary:active{transform:scale(.98);}

  /* ── Summary bar ── */
  .el-summary {
    display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));
    gap:10px;margin-bottom:1.75rem;
    animation:el-fadeUp .5s .08s ease both;
  }
  .el-sum-card {
    background:rgba(12,9,3,.7);
    border:.5px solid rgba(201,168,76,.1);
    border-radius:12px;padding:12px 14px;
    backdrop-filter:blur(10px);
  }
  .el-sum-label{font-size:10px;letter-spacing:.08em;text-transform:uppercase;color:rgba(201,168,76,.35);margin-bottom:5px;}
  .el-sum-val{
    font-family:'Cinzel',serif;font-size:24px;font-weight:500;
    color:#e8d59e;animation:el-count .4s ease;
  }
  .el-sum-val--green{color:#4ade80;}
  .el-sum-val--muted{color:rgba(201,168,76,.4);}

  /* ── Election cards list ── */
  .el-list { display:flex;flex-direction:column;gap:14px; }

  /* ── Election card ── */
  .el-card {
    position:relative;
    background:rgba(12,9,3,.78);
    border:.5px solid rgba(201,168,76,.14);
    border-radius:16px;
    padding:1.25rem 1.5rem;
    display:flex;align-items:center;gap:18px;
    backdrop-filter:blur(12px);
    transition:border-color .25s,transform .2s,box-shadow .25s;
    animation:el-card-in .5s ease both;
    overflow:hidden;
  }
  .el-card::before {
    content:'';position:absolute;top:0;left:8%;right:8%;height:1px;
    background:linear-gradient(90deg,transparent,rgba(201,168,76,.2),transparent);
  }
  .el-card:hover{border-color:rgba(201,168,76,.28);transform:translateY(-2px);}
  .el-card--active{
    border-color:rgba(74,222,128,.22);
    box-shadow:0 0 0 1px rgba(74,222,128,.06) inset;
  }
  .el-card--active::before{
    background:linear-gradient(90deg,transparent,rgba(74,222,128,.25),transparent);
  }
  .el-card--active:hover{border-color:rgba(74,222,128,.38);}

  /* Active glow strip on left */
  .el-card--active::after {
    content:'';
    position:absolute;left:0;top:15%;bottom:15%;
    width:2.5px;border-radius:2px;
    background:linear-gradient(180deg,transparent,#4ade80,transparent);
  }

  /* ── Icon box ── */
  .el-icon-box {
    width:52px;height:52px;border-radius:12px;flex-shrink:0;
    display:flex;align-items:center;justify-content:center;
    position:relative;
    transition:background .25s;
  }
  .el-icon-box--active{background:rgba(74,222,128,.1);}
  .el-icon-box--inactive{background:rgba(201,168,76,.07);}

  .el-icon-ring {
    position:absolute;inset:-2px;border-radius:14px;
    background:conic-gradient(rgba(74,222,128,.5) 0deg,transparent 180deg,rgba(74,222,128,.15) 360deg);
    animation:el-rotate 5s linear infinite;
  }
  .el-icon-ring--gold {
    background:conic-gradient(rgba(201,168,76,.4) 0deg,transparent 180deg,rgba(201,168,76,.1) 360deg);
  }
  .el-icon-inner {
    position:relative;z-index:1;
    width:52px;height:52px;border-radius:12px;
    display:flex;align-items:center;justify-content:center;
  }

  /* ── Card body ── */
  .el-card-body { flex:1;min-width:0; }
  .el-card-top {
    display:flex;align-items:center;gap:10px;margin-bottom:8px;flex-wrap:wrap;
  }
  .el-card-title {
    font-size:14px;font-weight:500;color:#e8d59e;
    white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
  }

  /* Badge */
  .el-badge {
    display:inline-flex;align-items:center;gap:4px;
    padding:3px 9px;border-radius:5px;
    font-size:10.5px;font-weight:500;letter-spacing:.04em;
    animation:el-badge .3s ease;flex-shrink:0;
  }
  .el-badge-dot{width:5px;height:5px;border-radius:50%;}
  .el-badge--active  {background:rgba(74,222,128,.12);color:rgba(74,222,128,.9);}
  .el-badge--active .el-badge-dot{background:#4ade80;}
  .el-badge--inactive{background:rgba(201,168,76,.08);color:rgba(201,168,76,.5);}
  .el-badge--inactive .el-badge-dot{background:rgba(201,168,76,.4);}

  /* Meta row */
  .el-meta {
    display:flex;gap:16px;flex-wrap:wrap;align-items:center;
  }
  .el-meta-item {
    display:flex;align-items:center;gap:5px;
    font-size:12px;color:rgba(201,168,76,.45);
  }
  .el-meta-item svg{opacity:.6;}

  /* ── Toggle button ── */
  .el-btn-toggle {
    display:flex;align-items:center;gap:7px;flex-shrink:0;
    padding:9px 16px;border-radius:10px;border:none;cursor:pointer;
    font-size:12.5px;font-weight:500;font-family:'Inter',sans-serif;
    transition:filter .2s,transform .15s;
  }
  .el-btn-toggle:hover{filter:brightness(1.15);transform:scale(1.03);}
  .el-btn-toggle:active{transform:scale(.97);}
  .el-btn-toggle--deactivate{
    background:rgba(248,113,113,.1);color:rgba(248,113,113,.8);
    border:.5px solid rgba(248,113,113,.2);
  }
  .el-btn-toggle--deactivate:hover{animation:el-pulse-red .8s ease;}
  .el-btn-toggle--activate{
    background:rgba(74,222,128,.1);color:rgba(74,222,128,.85);
    border:.5px solid rgba(74,222,128,.2);
  }
  .el-btn-toggle--activate:hover{animation:el-pulse-green .8s ease;}

  /* ── Empty ── */
  .el-empty {
    display:flex;flex-direction:column;align-items:center;
    justify-content:center;gap:16px;padding:4rem 2rem;
    background:rgba(12,9,3,.6);
    border:.5px solid rgba(201,168,76,.1);border-radius:16px;
    animation:el-fadeUp .5s ease;
  }
  .el-empty-icon {
    width:72px;height:72px;border-radius:50%;
    background:rgba(201,168,76,.07);
    display:flex;align-items:center;justify-content:center;
    color:rgba(201,168,76,.3);
    animation:el-float 3s ease-in-out infinite;
  }
  .el-empty-text{font-size:14px;color:rgba(201,168,76,.32);letter-spacing:.04em;}

  /* ── Spinner ── */
  .el-spinner-wrap{display:flex;align-items:center;justify-content:center;height:200px;}
  .el-spinner{
    width:34px;height:34px;border-radius:50%;
    border:2px solid rgba(201,168,76,.1);border-top-color:#c9a84c;
    animation:el-spin .8s linear infinite;
  }

  /* ── Modal ── */
  .el-overlay {
    position:fixed;inset:0;z-index:300;
    background:rgba(4,3,1,.78);backdrop-filter:blur(8px);
    display:flex;align-items:center;justify-content:center;padding:1rem;
    animation:el-overlay .25s ease;
  }
  .el-modal {
    width:100%;max-width:480px;
    background:rgba(10,7,2,.96);
    border:.5px solid rgba(201,168,76,.22);
    border-radius:20px;padding:2rem;position:relative;
    animation:el-modal .35s cubic-bezier(.22,1,.36,1);
    max-height:90vh;overflow-y:auto;scrollbar-width:none;
  }
  .el-modal::-webkit-scrollbar{display:none;}
  .el-modal::before {
    content:'';position:absolute;top:0;left:12%;right:12%;height:1px;
    background:linear-gradient(90deg,transparent,rgba(201,168,76,.55),transparent);
    animation:el-glow-line .6s ease both;
  }
  .el-modal-header {
    display:flex;align-items:center;justify-content:space-between;margin-bottom:1.5rem;
  }
  .el-modal-title {
    font-family:'Cinzel',serif;font-size:18px;font-weight:500;
    color:#e8d59e;letter-spacing:.04em;
  }
  .el-btn-close {
    width:30px;height:30px;border-radius:8px;border:none;
    background:rgba(201,168,76,.08);color:rgba(201,168,76,.5);
    display:flex;align-items:center;justify-content:center;
    cursor:pointer;transition:background .2s,color .2s;
  }
  .el-btn-close:hover{background:rgba(201,168,76,.16);color:#e8d59e;}

  /* ── Form ── */
  .el-form-group{display:flex;flex-direction:column;gap:6px;margin-bottom:1rem;}
  .el-form-label{font-size:11px;font-weight:500;letter-spacing:.09em;text-transform:uppercase;color:rgba(201,168,76,.55);}
  .el-form-input,.el-form-select {
    background:rgba(255,255,255,.035);
    border:.5px solid rgba(201,168,76,.18);
    border-radius:10px;height:42px;
    color:#e8d59e;font-size:13px;font-family:'Inter',sans-serif;
    padding:0 13px;outline:none;
    transition:border-color .2s,box-shadow .2s;
  }
  .el-form-input::placeholder{color:rgba(201,168,76,.2);}
  .el-form-input:focus,.el-form-select:focus{
    border-color:rgba(201,168,76,.5);box-shadow:0 0 0 3px rgba(201,168,76,.07);
  }
  .el-form-select option{background:#0d0a04;color:#e8d59e;}
  .el-form-input[type="datetime-local"]::-webkit-calendar-picker-indicator{
    filter:invert(.5) sepia(1) hue-rotate(5deg);cursor:pointer;
  }
  .el-modal-footer{display:flex;gap:10px;justify-content:flex-end;margin-top:.5rem;}
  .el-btn-cancel{
    padding:9px 16px;border-radius:9px;
    border:.5px solid rgba(201,168,76,.2);
    background:transparent;color:rgba(201,168,76,.5);
    font-size:13px;font-family:'Inter',sans-serif;cursor:pointer;
    transition:background .2s,color .2s;
  }
  .el-btn-cancel:hover{background:rgba(201,168,76,.07);color:#e8d59e;}
`;

function injectStyles() {
  if (document.getElementById("vf-elections-styles")) return;
  const el = document.createElement("style");
  el.id = "vf-elections-styles";
  el.textContent = CSS;
  document.head.appendChild(el);
}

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
    <div className="el-overlay" onClick={onClose}>
      <div className="el-modal" onClick={(e) => e.stopPropagation()}>
        <div className="el-modal-header">
          <h2 className="el-modal-title">{title}</h2>
          <button className="el-btn-close" onClick={onClose}>
            <X size={14} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* ─── Election Card ──────────────────────────────────────────────── */
function ElectionCard({ e, index, onToggle }) {
  const active = e.isActive;
  return (
    <div
      className={`el-card${active ? " el-card--active" : ""}`}
      style={{ animationDelay: `${index * 0.07}s` }}
    >
      {/* Icon */}
      <div
        className={`el-icon-box el-icon-box--${active ? "active" : "inactive"}`}
      >
        <div className={`el-icon-ring${active ? "" : " el-icon-ring--gold"}`} />
        <div className="el-icon-inner">
          <Calendar
            size={20}
            color={active ? "#4ade80" : "rgba(201,168,76,.55)"}
          />
        </div>
      </div>

      {/* Body */}
      <div className="el-card-body">
        <div className="el-card-top">
          <span className="el-card-title">{e.titre}</span>
          <span
            className={`el-badge el-badge--${active ? "active" : "inactive"}`}
          >
            <span className="el-badge-dot" />
            {active ? "Actif" : "Inactif"}
          </span>
        </div>
        <div className="el-meta">
          <span className="el-meta-item">
            <MapPin size={12} /> {e.fokontanyNom}
          </span>
          <span className="el-meta-item">
            <Calendar size={12} />
            {new Date(e.dateScrutin).toLocaleDateString("fr-FR", {
              dateStyle: "long",
            })}
          </span>
          <span className="el-meta-item">
            <Users size={12} /> {e.nbCandidats} candidat
            {e.nbCandidats !== 1 ? "s" : ""}
          </span>
          <span className="el-meta-item">
            <Vote size={12} /> {e.nbVotes} vote{e.nbVotes !== 1 ? "s" : ""}
          </span>
        </div>
      </div>

      {/* Toggle */}
      <button
        className={`el-btn-toggle el-btn-toggle--${active ? "deactivate" : "activate"}`}
        onClick={() => onToggle(e.id, e.isActive)}
      >
        {active ? <ToggleRight size={16} /> : <ToggleLeft size={16} />}
        {active ? "Désactiver" : "Activer"}
      </button>
    </div>
  );
}

/* ─── Page ───────────────────────────────────────────────────────── */
export default function Elections() {
  const [elections, setElections] = useState([]);
  const [fokontanys, setFokontanys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    titre: "",
    dateScrutin: "",
    fokontanyId: "",
  });

  useEffect(() => {
    injectStyles();
  }, []);

  const load = () => {
    setLoading(true);
    Promise.all([electionAPI.getAll(), fokontanyAPI.getAll()])
      .then(([e, f]) => {
        setElections(e.data);
        setFokontanys(f.data);
      })
      .catch(() => toast.error("Erreur chargement"))
      .finally(() => setLoading(false));
  };
  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await electionAPI.create({
        titre: form.titre,
        dateScrutin: new Date(form.dateScrutin).toISOString(),
        fokontanyId: Number(form.fokontanyId),
      });
      toast.success("Élection créée");
      setModalOpen(false);
      setForm({ titre: "", dateScrutin: "", fokontanyId: "" });
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Erreur");
    }
  };

  const handleToggle = async (id, current) => {
    try {
      await electionAPI.toggle(id, !current);
      toast.success(`Élection ${!current ? "activée" : "désactivée"}`);
      load();
    } catch {
      toast.error("Erreur");
    }
  };

  /* Stats */
  const nbActive = elections.filter((e) => e.isActive).length;
  const nbInactive = elections.length - nbActive;
  const totalVotes = elections.reduce((s, e) => s + (e.nbVotes || 0), 0);

  return (
    <div className="el-page">
      {/* Header */}
      <div className="el-header">
        <div>
          <h1 className="el-title">Élections</h1>
          <p className="el-subtitle">
            {elections.length} élection{elections.length !== 1 ? "s" : ""}{" "}
            configurée{elections.length !== 1 ? "s" : ""}
          </p>
        </div>
        <button className="el-btn-primary" onClick={() => setModalOpen(true)}>
          <Plus size={15} /> Nouvelle élection
        </button>
      </div>

      {/* Summary */}
      {elections.length > 0 && (
        <div className="el-summary">
          <div className="el-sum-card">
            <div className="el-sum-label">Total</div>
            <div className="el-sum-val">{elections.length}</div>
          </div>
          <div className="el-sum-card">
            <div className="el-sum-label">Actives</div>
            <div className="el-sum-val el-sum-val--green">{nbActive}</div>
          </div>
          <div className="el-sum-card">
            <div className="el-sum-label">Inactives</div>
            <div className="el-sum-val el-sum-val--muted">{nbInactive}</div>
          </div>
          <div className="el-sum-card">
            <div className="el-sum-label">Votes totaux</div>
            <div className="el-sum-val">{totalVotes}</div>
          </div>
        </div>
      )}

      {/* Content */}
      {loading ? (
        <div className="el-spinner-wrap">
          <div className="el-spinner" />
        </div>
      ) : elections.length === 0 ? (
        <div className="el-empty">
          <div className="el-empty-icon">
            <Calendar size={30} />
          </div>
          <p className="el-empty-text">Aucune élection configurée</p>
          <button
            className="el-btn-primary"
            style={{ marginTop: 4 }}
            onClick={() => setModalOpen(true)}
          >
            <Plus size={14} /> Créer la première élection
          </button>
        </div>
      ) : (
        <div className="el-list">
          {elections.map((e, i) => (
            <ElectionCard key={e.id} e={e} index={i} onToggle={handleToggle} />
          ))}
        </div>
      )}

      {/* Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Nouvelle élection"
      >
        <form onSubmit={handleCreate}>
          <div className="el-form-group">
            <label className="el-form-label">Titre de l'élection</label>
            <input
              className="el-form-input"
              required
              placeholder="Élection Président Fokontany 2025"
              value={form.titre}
              onChange={(e) =>
                setForm((p) => ({ ...p, titre: e.target.value }))
              }
            />
          </div>
          <div className="el-form-group">
            <label className="el-form-label">Date du scrutin</label>
            <input
              className="el-form-input"
              type="datetime-local"
              required
              value={form.dateScrutin}
              onChange={(e) =>
                setForm((p) => ({ ...p, dateScrutin: e.target.value }))
              }
            />
          </div>
          <div className="el-form-group">
            <label className="el-form-label">Fokontany concerné</label>
            <select
              className="el-form-select"
              required
              value={form.fokontanyId}
              onChange={(e) =>
                setForm((p) => ({ ...p, fokontanyId: e.target.value }))
              }
            >
              <option value="">— Sélectionner —</option>
              {fokontanys.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.nom}
                </option>
              ))}
            </select>
          </div>
          <div className="el-modal-footer">
            <button
              type="button"
              className="el-btn-cancel"
              onClick={() => setModalOpen(false)}
            >
              Annuler
            </button>
            <button type="submit" className="el-btn-primary">
              <Plus size={14} /> Créer
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

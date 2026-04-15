import { useEffect, useState } from "react";
import {
  CheckCircle,
  Vote as VoteIcon,
  BarChart2,
  Trophy,
  Lock,
  MapPin,
  ChevronRight,
  Shield,
} from "lucide-react";
import toast from "react-hot-toast";
import { electionAPI, candidatAPI, voteAPI } from "../services/api";

/* ─── Styles ──────────────────────────────────────────────────────── */
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;500;600&family=Inter:wght@300;400;500&display=swap');

  @keyframes vp-fadeUp   { from{opacity:0;transform:translateY(18px)} to{opacity:1;transform:translateY(0)} }
  @keyframes vp-fadeIn   { from{opacity:0} to{opacity:1} }
  @keyframes vp-shimmer  { 0%{background-position:-200% center} 100%{background-position:200% center} }
  @keyframes vp-spin     { to{transform:rotate(360deg)} }
  @keyframes vp-float    { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-7px)} }
  @keyframes vp-rotate   { to{transform:rotate(360deg)} }
  @keyframes vp-pulse-green { 0%,100%{box-shadow:0 0 0 0 rgba(74,222,128,.35)} 50%{box-shadow:0 0 0 14px rgba(74,222,128,0)} }
  @keyframes vp-pulse-gold  { 0%,100%{box-shadow:0 0 0 0 rgba(201,168,76,.3)}  50%{box-shadow:0 0 0 10px rgba(201,168,76,0)} }
  @keyframes vp-card-in  { from{opacity:0;transform:translateY(14px) scale(.98)} to{opacity:1;transform:translateY(0) scale(1)} }
  @keyframes vp-select-in{ from{opacity:0;transform:scale(.96)} to{opacity:1;transform:scale(1)} }
  @keyframes vp-check-draw { from{stroke-dashoffset:60} to{stroke-dashoffset:0} }
  @keyframes vp-hash-in  { from{opacity:0;transform:translateY(6px)} to{opacity:1;transform:translateY(0)} }
  @keyframes vp-bar-grow { from{width:0} to{width:var(--w)} }
  @keyframes vp-glow     { from{width:0} to{width:100%} }
  @keyframes vp-row-in   { from{opacity:0;transform:translateX(-8px)} to{opacity:1;transform:translateX(0)} }
  @keyframes vp-badge    { 0%{transform:scale(.75)} 60%{transform:scale(1.1)} 100%{transform:scale(1)} }
  @keyframes vp-count    { from{opacity:0;transform:translateY(6px)} to{opacity:1;transform:translateY(0)} }
  @keyframes vp-winner-glow {
    0%,100%{box-shadow:0 0 0 0 rgba(201,168,76,.2),inset 0 0 0 .5px rgba(201,168,76,.25)}
    50%{box-shadow:0 0 20px 4px rgba(201,168,76,.1),inset 0 0 0 .5px rgba(201,168,76,.35)}
  }

  /* ── Page ── */
  .vp-page { font-family:'Inter',sans-serif; animation:vp-fadeIn .4s ease; }

  /* ── Hero ── */
  .vp-hero {
    text-align:center;margin-bottom:2.25rem;
    animation:vp-fadeUp .5s ease both;
  }
  .vp-hero-icon-wrap {
    position:relative;width:72px;height:72px;
    margin:0 auto 1.2rem;
    display:flex;align-items:center;justify-content:center;
    animation:vp-float 3.5s ease-in-out infinite;
  }
  .vp-hero-ring {
    position:absolute;inset:-4px;border-radius:50%;
    background:conic-gradient(rgba(201,168,76,.7) 0deg,transparent 180deg,rgba(201,168,76,.2) 360deg);
    animation:vp-rotate 4.5s linear infinite;
  }
  .vp-hero-inner {
    position:relative;z-index:1;
    width:72px;height:72px;border-radius:50%;
    background:rgba(201,168,76,.1);
    display:flex;align-items:center;justify-content:center;
    color:#c9a84c;
    animation:vp-pulse-gold 3s ease-out 1.5s infinite;
  }
  .vp-title {
    font-family:'Cinzel',serif;font-size:28px;font-weight:500;
    color:#e8d59e;letter-spacing:.04em;margin-bottom:6px;
  }
  .vp-sub { font-size:13px;color:rgba(201,168,76,.42);letter-spacing:.03em; }

  /* ── Election selector card ── */
  .vp-selector {
    position:relative;
    background:rgba(12,9,3,.78);
    border:.5px solid rgba(201,168,76,.15);
    border-radius:14px;padding:1.25rem 1.4rem;
    backdrop-filter:blur(12px);
    margin-bottom:1.25rem;
    animation:vp-fadeUp .5s .1s ease both;
  }
  .vp-selector-label {
    font-size:11px;font-weight:500;letter-spacing:.09em;
    text-transform:uppercase;color:rgba(201,168,76,.5);margin-bottom:7px;
  }
  .vp-select {
    width:100%;height:42px;
    background:rgba(255,255,255,.035);
    border:.5px solid rgba(201,168,76,.18);border-radius:10px;
    color:#e8d59e;font-size:13px;font-family:'Inter',sans-serif;
    padding:0 13px;outline:none;
    transition:border-color .2s,box-shadow .2s;
  }
  .vp-select:focus{border-color:rgba(201,168,76,.5);box-shadow:0 0 0 3px rgba(201,168,76,.07);}
  .vp-select option{background:#0d0a04;color:#e8d59e;}

  /* ── Election info banner ── */
  .vp-election-info {
    display:flex;align-items:center;gap:10px;
    padding:12px 16px;
    background:rgba(201,168,76,.05);
    border:.5px solid rgba(201,168,76,.14);
    border-radius:11px;margin-bottom:1.5rem;
    font-size:13px;color:rgba(201,168,76,.7);
    animation:vp-fadeUp .4s ease both;
  }

  /* ── Candidate card ── */
  .vp-candidate {
    position:relative;
    display:flex;align-items:center;gap:14px;
    padding:1rem 1.25rem;
    background:rgba(12,9,3,.75);
    border:.5px solid rgba(201,168,76,.12);
    border-radius:14px;
    cursor:pointer;
    transition:border-color .2s,transform .15s,background .2s;
    animation:vp-card-in .45s ease both;
    overflow:hidden;
    margin-bottom:10px;
  }
  .vp-candidate::before{
    content:'';position:absolute;top:0;left:6%;right:6%;height:1px;
    background:linear-gradient(90deg,transparent,rgba(201,168,76,.15),transparent);
  }
  .vp-candidate:hover{border-color:rgba(201,168,76,.28);transform:translateY(-1px);}
  .vp-candidate--selected{
    border-color:rgba(201,168,76,.45) !important;
    background:rgba(201,168,76,.07) !important;
  }
  .vp-candidate--selected::after{
    content:'';
    position:absolute;left:0;top:15%;bottom:15%;
    width:2.5px;border-radius:2px;
    background:linear-gradient(180deg,transparent,#c9a84c,transparent);
  }

  /* ── Avatar ── */
  .vp-avatar {
    width:48px;height:48px;border-radius:50%;flex-shrink:0;
    background:linear-gradient(135deg,#c9a84c,#7a5010);
    display:flex;align-items:center;justify-content:center;
    font-family:'Cinzel',serif;font-size:14px;font-weight:600;color:#0d0a04;
    position:relative;
  }
  .vp-avatar img{width:100%;height:100%;border-radius:50%;object-fit:cover;}
  .vp-avatar-ring{
    position:absolute;inset:-2px;border-radius:50%;
    background:conic-gradient(rgba(201,168,76,.5) 0deg,transparent 200deg,rgba(201,168,76,.15) 360deg);
    z-index:-1;
  }

  .vp-cand-name{font-size:14px;font-weight:500;color:#e8d59e;margin-bottom:3px;}
  .vp-cand-prog{font-size:12px;color:rgba(201,168,76,.42);line-height:1.45;}

  /* Radio dot */
  .vp-radio{
    width:22px;height:22px;border-radius:50%;flex-shrink:0;
    border:.5px solid rgba(201,168,76,.25);
    display:flex;align-items:center;justify-content:center;
    background:transparent;
    transition:border-color .2s,background .2s,box-shadow .2s;
  }
  .vp-candidate--selected .vp-radio{
    border-color:#c9a84c;background:#c9a84c;
  }
  .vp-radio svg polyline{stroke-dasharray:20;stroke-dashoffset:20;}
  .vp-candidate--selected .vp-radio svg polyline{
    animation:vp-check-draw .3s ease forwards;
  }

  /* ── Vote button ── */
  .vp-btn-vote {
    position:relative;overflow:hidden;
    width:100%;height:52px;
    border:none;border-radius:13px;
    background:linear-gradient(135deg,#c9a84c 0%,#9e7222 100%);
    color:#0d0a04;font-size:15px;font-weight:500;
    font-family:'Inter',sans-serif;cursor:pointer;
    display:flex;align-items:center;justify-content:center;gap:10px;
    transition:transform .15s,filter .2s,opacity .2s;
    animation:vp-fadeUp .5s ease both;
  }
  .vp-btn-vote::after{
    content:'';position:absolute;inset:0;
    background:linear-gradient(90deg,transparent,rgba(255,255,255,.22),transparent);
    background-size:200% 100%;
    animation:vp-shimmer 2.5s 1s linear infinite;
  }
  .vp-btn-vote:hover:not(:disabled){filter:brightness(1.12);transform:translateY(-1px);}
  .vp-btn-vote:active:not(:disabled){transform:scale(.98);}
  .vp-btn-vote:disabled{opacity:.45;cursor:not-allowed;transform:none;}

  .vp-lock-hint{
    text-align:center;margin-top:12px;
    display:flex;align-items:center;justify-content:center;gap:6px;
    font-size:11.5px;color:rgba(201,168,76,.3);letter-spacing:.03em;
    animation:vp-fadeUp .5s .1s ease both;
  }

  /* ── Spinner ── */
  .vp-spinner{
    width:16px;height:16px;border-radius:50%;
    border:2px solid rgba(13,10,4,.3);border-top-color:#0d0a04;
    animation:vp-spin .7s linear infinite;
  }
  .vp-spinner-lg{
    width:36px;height:36px;border-radius:50%;
    border:2px solid rgba(201,168,76,.1);border-top-color:#c9a84c;
    animation:vp-spin .8s linear infinite;
  }
  .vp-spinner-wrap{display:flex;align-items:center;justify-content:center;height:60vh;}

  /* ── Empty state ── */
  .vp-empty{
    display:flex;flex-direction:column;align-items:center;
    justify-content:center;gap:16px;padding:4rem 2rem;
    background:rgba(12,9,3,.6);
    border:.5px solid rgba(201,168,76,.1);border-radius:16px;
    text-align:center;
  }
  .vp-empty-icon{
    width:72px;height:72px;border-radius:50%;
    background:rgba(201,168,76,.07);
    display:flex;align-items:center;justify-content:center;
    color:rgba(201,168,76,.3);
    animation:vp-float 3s ease-in-out infinite;
  }
  .vp-empty-title{font-family:'Cinzel',serif;font-size:18px;font-weight:500;color:rgba(201,168,76,.5);}
  .vp-empty-sub{font-size:13px;color:rgba(201,168,76,.28);max-width:320px;line-height:1.6;}

  /* ── Success screen ── */
  .vp-success {
    display:flex;align-items:center;justify-content:center;min-height:70vh;
    animation:vp-fadeIn .5s ease;
  }
  .vp-success-card {
    position:relative;
    width:100%;max-width:480px;
    background:rgba(12,9,3,.88);
    border:.5px solid rgba(74,222,128,.2);
    border-radius:22px;padding:3rem 2.5rem;
    text-align:center;
    backdrop-filter:blur(14px);
    overflow:hidden;
  }
  .vp-success-card::before{
    content:'';position:absolute;top:0;left:10%;right:10%;height:1px;
    background:linear-gradient(90deg,transparent,rgba(74,222,128,.5),transparent);
    animation:vp-glow .7s ease both;
  }
  .vp-success-circle{
    width:80px;height:80px;border-radius:50%;
    background:rgba(74,222,128,.1);
    display:flex;align-items:center;justify-content:center;
    margin:0 auto 1.5rem;
    animation:vp-pulse-green 3s ease-out 1s infinite;
  }
  .vp-success-circle svg polyline{
    stroke-dasharray:60;stroke-dashoffset:60;
    animation:vp-check-draw .7s .3s ease forwards;
  }
  .vp-success-title{
    font-family:'Cinzel',serif;font-size:22px;font-weight:500;
    color:#e8d59e;margin-bottom:8px;
  }
  .vp-success-sub{font-size:13px;color:rgba(201,168,76,.42);margin-bottom:1.75rem;line-height:1.6;}
  .vp-hash-box{
    background:rgba(255,255,255,.03);
    border:.5px solid rgba(201,168,76,.12);
    border-radius:10px;padding:13px 16px;margin-bottom:1.25rem;
    text-align:left;
    animation:vp-hash-in .5s .6s ease both;opacity:0;animation-fill-mode:both;
  }
  .vp-hash-label{font-size:10px;letter-spacing:.08em;text-transform:uppercase;color:rgba(201,168,76,.38);margin-bottom:6px;}
  .vp-hash-val{
    font-family:'Courier New',monospace;font-size:11.5px;
    color:rgba(201,168,76,.55);word-break:break-all;line-height:1.5;
  }
  .vp-success-note{font-size:11.5px;color:rgba(201,168,76,.28);line-height:1.6;}

  /* ═══════════════════════════════════════
     RÉSULTATS
  ════════════════════════════════════════ */
  .rs-page { font-family:'Inter',sans-serif; animation:vp-fadeIn .4s ease; }
  .rs-header{
    display:flex;align-items:flex-start;justify-content:space-between;gap:16px;
    margin-bottom:2rem;animation:vp-fadeUp .5s ease both;
  }
  .rs-title{
    font-family:'Cinzel',serif;font-size:26px;font-weight:500;
    color:#e8d59e;letter-spacing:.04em;margin-bottom:4px;
  }
  .rs-subtitle{font-size:13px;color:rgba(201,168,76,.42);letter-spacing:.04em;}

  /* Stats */
  .rs-stats{
    display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));
    gap:12px;margin-bottom:1.75rem;
  }
  .rs-stat{
    position:relative;
    background:rgba(12,9,3,.78);
    border:.5px solid rgba(201,168,76,.13);
    border-radius:14px;padding:1.1rem 1.3rem;
    backdrop-filter:blur(10px);
    animation:vp-card-in .5s ease both;
    overflow:hidden;
    transition:border-color .2s,transform .2s;
  }
  .rs-stat:hover{border-color:rgba(201,168,76,.25);transform:translateY(-2px);}
  .rs-stat--winner{animation:vp-winner-glow 3s ease infinite;}
  .rs-stat-label{font-size:10.5px;letter-spacing:.07em;text-transform:uppercase;color:rgba(201,168,76,.35);margin-bottom:5px;}
  .rs-stat-val{
    font-family:'Cinzel',serif;font-size:26px;font-weight:500;
    color:#e8d59e;line-height:1;margin-bottom:3px;
    animation:vp-count .5s ease;
  }
  .rs-stat-sub{font-size:11px;color:rgba(201,168,76,.3);}
  .rs-stat-icon{
    position:absolute;right:14px;top:14px;
    color:rgba(201,168,76,.2);
  }

  /* Results list */
  .rs-card{
    position:relative;
    background:rgba(12,9,3,.78);
    border:.5px solid rgba(201,168,76,.13);
    border-radius:16px;padding:1.5rem;
    backdrop-filter:blur(12px);
    animation:vp-card-in .5s .15s ease both;
    overflow:hidden;
  }
  .rs-card::before{
    content:'';position:absolute;top:0;left:8%;right:8%;height:1px;
    background:linear-gradient(90deg,transparent,rgba(201,168,76,.18),transparent);
  }
  .rs-card-title{
    font-size:14px;font-weight:500;color:#e8d59e;
    margin-bottom:1.25rem;letter-spacing:.02em;
  }

  .rs-row{
    margin-bottom:1.25rem;
    animation:vp-row-in .4s ease both;
  }
  .rs-row:last-child{margin-bottom:0;}
  .rs-row-top{
    display:flex;align-items:center;gap:12px;margin-bottom:8px;
  }
  .rs-avatar{
    width:36px;height:36px;border-radius:50%;flex-shrink:0;
    background:linear-gradient(135deg,#c9a84c,#7a5010);
    display:flex;align-items:center;justify-content:center;
    font-family:'Cinzel',serif;font-size:11px;font-weight:600;color:#0d0a04;
  }
  .rs-avatar img{width:100%;height:100%;border-radius:50%;object-fit:cover;}
  .rs-cand-name{flex:1;font-size:13px;color:#e8d59e;}
  .rs-cand-name--winner{color:#e8d59e;font-weight:500;}
  .rs-pct{font-size:14px;font-weight:500;color:#e8d59e;}
  .rs-votes{font-size:11px;color:rgba(201,168,76,.35);margin-left:6px;}

  .rs-track{
    height:6px;border-radius:3px;
    background:rgba(201,168,76,.08);overflow:hidden;
  }
  .rs-fill{
    height:100%;border-radius:3px;
    animation:vp-bar-grow .9s ease both;
    animation-delay:var(--delay,.2s);
  }
  .rs-fill--winner{background:linear-gradient(90deg,#a07828,#e8d59e);}
  .rs-fill--other {background:linear-gradient(90deg,#1e3a5f,#3b82f6);}

  .rs-trophy{color:#c9a84c;flex-shrink:0;}
`;

function injectStyles() {
  if (document.getElementById("vf-vote-styles")) return;
  const el = document.createElement("style");
  el.id = "vf-vote-styles";
  el.textContent = CSS;
  document.head.appendChild(el);
}

const STATUT_CANDIDAT_NAMES = ["EnAttente", "Valide", "Rejete"];
const normalizeCandidat = (c) => ({
  ...c,
  statut:
    typeof c.statut === "number"
      ? (STATUT_CANDIDAT_NAMES[c.statut] ?? "EnAttente")
      : c.statut,
});

// ═══════════════════════════════════════
// PAGE DE VOTE
// ═══════════════════════════════════════
export function VotePage() {
  const [elections, setElections] = useState([]);
  const [selectedElection, setSelectedElection] = useState(null);
  const [candidats, setCandidats] = useState([]);
  const [selected, setSelected] = useState(null);
  const [voted, setVoted] = useState(false);
  const [voteHash, setVoteHash] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    injectStyles();
  }, []);

  useEffect(() => {
    electionAPI
      .getAll()
      .then((r) => {
        const active = r.data.filter((e) => e.isActive);
        setElections(active);
        if (active.length === 1) setSelectedElection(active[0]);
      })
      .catch(() => toast.error("Erreur chargement élections"))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selectedElection) return;
    candidatAPI
      .getAll(selectedElection.id)
      .then((r) =>
        setCandidats(
          r.data.map(normalizeCandidat).filter((c) => c.statut === "Valide"),
        ),
      )
      .catch(() => toast.error("Erreur chargement candidats"));
  }, [selectedElection]);

  const handleVote = async () => {
    if (!selected || !selectedElection) return;
    setSubmitting(true);
    try {
      const { data } = await voteAPI.voter({
        electionId: selectedElection.id,
        candidatId: selected,
      });
      setVoteHash(data.hash);
      setVoted(true);
      toast.success("Vote enregistré avec succès !");
    } catch (err) {
      toast.error(err.response?.data?.message || "Erreur lors du vote");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading)
    return (
      <div className="vp-spinner-wrap">
        <div className="vp-spinner-lg" />
      </div>
    );

  /* ── Succès ── */
  if (voted)
    return (
      <div className="vp-success">
        <div className="vp-success-card">
          <div className="vp-success-circle">
            <svg width="38" height="38" viewBox="0 0 24 24" fill="none">
              <polyline
                points="4,12 9,17 20,7"
                stroke="#4ade80"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <h1 className="vp-success-title">Vote enregistré !</h1>
          <p className="vp-success-sub">
            Votre vote a été enregistré de manière sécurisée et anonyme.
            <br />
            Il ne peut pas être modifié.
          </p>
          {voteHash && (
            <div className="vp-hash-box">
              <div className="vp-hash-label">Hash de vérification</div>
              <div className="vp-hash-val">{voteHash}</div>
            </div>
          )}
          <p className="vp-success-note">
            Conservez ce code pour vérifier que votre vote a bien été
            comptabilisé.
          </p>
        </div>
      </div>
    );

  /* ── Aucun scrutin ── */
  if (elections.length === 0)
    return (
      <div style={{ maxWidth: 480, margin: "4rem auto" }}>
        <div className="vp-empty">
          <div className="vp-empty-icon">
            <VoteIcon size={30} />
          </div>
          <div className="vp-empty-title">Aucun scrutin en cours</div>
          <div className="vp-empty-sub">
            Il n'y a actuellement aucune élection active. Revenez plus tard.
          </div>
        </div>
      </div>
    );

  return (
    <div className="vp-page" style={{ maxWidth: 680, margin: "0 auto" }}>
      {/* Hero */}
      <div className="vp-hero">
        <div className="vp-hero-icon-wrap">
          <div className="vp-hero-ring" />
          <div className="vp-hero-inner">
            <VoteIcon size={30} />
          </div>
        </div>
        <h1 className="vp-title">Voter</h1>
        <p className="vp-sub">
          Votre vote est sécurisé, anonyme et non modifiable
        </p>
      </div>

      {/* Sélecteur élection */}
      {elections.length > 1 && (
        <div className="vp-selector">
          <div className="vp-selector-label">Sélectionner l'élection</div>
          <select
            className="vp-select"
            value={selectedElection?.id || ""}
            onChange={(e) =>
              setSelectedElection(
                elections.find((el) => el.id === Number(e.target.value)) ||
                  null,
              )
            }
          >
            {elections.map((e) => (
              <option key={e.id} value={e.id}>
                {e.titre}
              </option>
            ))}
          </select>
        </div>
      )}

      {selectedElection && (
        <>
          {/* Info banner */}
          <div className="vp-election-info">
            <MapPin
              size={13}
              style={{ color: "rgba(201,168,76,.55)", flexShrink: 0 }}
            />
            <span>{selectedElection.fokontanyNom}</span>
            <span style={{ color: "rgba(201,168,76,.25)" }}>·</span>
            <span style={{ color: "#e8d59e" }}>{selectedElection.titre}</span>
          </div>

          {/* Candidats */}
          {candidats.length === 0 ? (
            <div className="vp-empty" style={{ marginBottom: "1.5rem" }}>
              <div className="vp-empty-icon">
                <VoteIcon size={24} />
              </div>
              <div className="vp-empty-sub">
                Aucun candidat validé pour cette élection
              </div>
            </div>
          ) : (
            <div style={{ marginBottom: "1.5rem" }}>
              {candidats.map((c, i) => (
                <div
                  key={c.id}
                  className={`vp-candidate${selected === c.id ? " vp-candidate--selected" : ""}`}
                  style={{ animationDelay: `${i * 0.07}s` }}
                  onClick={() => setSelected(c.id)}
                >
                  <div style={{ position: "relative", flexShrink: 0 }}>
                    <div className="vp-avatar-ring" />
                    <div className="vp-avatar">
                      {c.photoUrl ? (
                        <img src={c.photoUrl} alt="" />
                      ) : (
                        `${c.prenom?.[0]}${c.nom?.[0]}`
                      )}
                    </div>
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="vp-cand-name">
                      {c.prenom} {c.nom}
                    </div>
                    {c.programme && (
                      <div className="vp-cand-prog">
                        {c.programme.length > 100
                          ? c.programme.slice(0, 100) + "…"
                          : c.programme}
                      </div>
                    )}
                  </div>
                  <div className="vp-radio">
                    {selected === c.id && (
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                      >
                        <polyline
                          points="4,12 9,17 20,7"
                          stroke="#0d0a04"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          <button
            className="vp-btn-vote"
            disabled={!selected || submitting}
            onClick={handleVote}
          >
            {submitting ? (
              <>
                <div className="vp-spinner" /> Enregistrement…
              </>
            ) : (
              <>
                <VoteIcon size={18} /> Confirmer mon vote
              </>
            )}
          </button>

          <div className="vp-lock-hint">
            <Lock size={11} /> Votre vote est anonyme — une fois confirmé, il ne
            peut pas être modifié.
          </div>
        </>
      )}
    </div>
  );
}

// ═══════════════════════════════════════
// PAGE RÉSULTATS
// ═══════════════════════════════════════
export function ResultatsPage() {
  const [elections, setElections] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [resultats, setResultats] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    injectStyles();
  }, []);

  useEffect(() => {
    electionAPI.getAll().then((r) => setElections(r.data));
  }, []);

  useEffect(() => {
    if (!selectedId) return;
    setLoading(true);
    voteAPI
      .getResults(selectedId)
      .then((r) => setResultats(r.data))
      .catch(() => toast.error("Erreur chargement"))
      .finally(() => setLoading(false));
  }, [selectedId]);

  const winner = resultats?.resultats?.reduce(
    (a, b) => (a.nbVotes > b.nbVotes ? a : b),
    { nbVotes: -1 },
  );
  const sorted = resultats
    ? [...resultats.resultats].sort((a, b) => b.nbVotes - a.nbVotes)
    : [];

  return (
    <div className="rs-page">
      {/* Header */}
      <div className="rs-header">
        <div>
          <h1 className="rs-title">Résultats</h1>
          <p className="rs-subtitle">Résultats en temps réel des scrutins</p>
        </div>
      </div>

      {/* Selector */}
      <div className="vp-selector" style={{ marginBottom: "1.5rem" }}>
        <div className="vp-selector-label">Sélectionner une élection</div>
        <select
          className="vp-select"
          value={selectedId}
          onChange={(e) => setSelectedId(e.target.value)}
        >
          <option value="">— Choisir une élection —</option>
          {elections.map((e) => (
            <option key={e.id} value={e.id}>
              {e.titre} — {e.fokontanyNom}
            </option>
          ))}
        </select>
      </div>

      {/* Loading */}
      {loading && (
        <div className="vp-spinner-wrap">
          <div className="vp-spinner-lg" />
        </div>
      )}

      {/* Results */}
      {resultats && !loading && (
        <>
          {/* KPI cards */}
          <div className="rs-stats">
            <div className="rs-stat" style={{ animationDelay: ".0s" }}>
              <VoteIcon size={16} className="rs-stat-icon" />
              <div className="rs-stat-label">Total votants</div>
              <div className="rs-stat-val">{resultats.totalVotants}</div>
              <div className="rs-stat-sub">
                sur {resultats.totalElecteurs} électeurs
              </div>
            </div>
            <div className="rs-stat" style={{ animationDelay: ".08s" }}>
              <BarChart2 size={16} className="rs-stat-icon" />
              <div className="rs-stat-label">Taux participation</div>
              <div className="rs-stat-val">{resultats.tauxParticipation}%</div>
              <div className="rs-stat-sub">du corps électoral</div>
            </div>
            {winner?.nbVotes > 0 && (
              <div
                className="rs-stat rs-stat--winner"
                style={{ animationDelay: ".16s" }}
              >
                <Trophy
                  size={16}
                  className="rs-stat-icon"
                  style={{ color: "#c9a84c" }}
                />
                <div className="rs-stat-label">En tête</div>
                <div
                  className="rs-stat-val"
                  style={{ fontSize: 18, lineHeight: 1.3 }}
                >
                  {winner.nomComplet}
                </div>
                <div className="rs-stat-sub">{winner.nbVotes} votes</div>
              </div>
            )}
          </div>

          {/* Results breakdown */}
          <div className="rs-card">
            <div className="rs-card-title">Résultats par candidat</div>
            {sorted.length === 0 ? (
              <div className="vp-empty">
                <VoteIcon size={24} />
                <span style={{ color: "rgba(201,168,76,.28)", fontSize: 13 }}>
                  Aucun vote enregistré
                </span>
              </div>
            ) : (
              sorted.map((c, i) => (
                <div
                  key={c.candidatId}
                  className="rs-row"
                  style={{ animationDelay: `${i * 0.07}s` }}
                >
                  <div className="rs-row-top">
                    {i === 0 && c.nbVotes > 0 && (
                      <Trophy size={15} className="rs-trophy" />
                    )}
                    <div className="rs-avatar">
                      {c.photoUrl ? (
                        <img src={c.photoUrl} alt="" />
                      ) : (
                        c.nomComplet
                          .split(" ")
                          .map((n) => n[0])
                          .join("")
                          .slice(0, 2)
                      )}
                    </div>
                    <span
                      className={`rs-cand-name${i === 0 && c.nbVotes > 0 ? " rs-cand-name--winner" : ""}`}
                    >
                      {c.nomComplet}
                    </span>
                    <span className="rs-pct">{c.pourcentage}%</span>
                    <span className="rs-votes">({c.nbVotes} votes)</span>
                  </div>
                  <div className="rs-track">
                    <div
                      className={`rs-fill rs-fill--${i === 0 && c.nbVotes > 0 ? "winner" : "other"}`}
                      style={{
                        "--w": `${c.pourcentage}%`,
                        width: `${c.pourcentage}%`,
                        "--delay": `${i * 0.08 + 0.25}s`,
                      }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </>
      )}

      {/* Nothing selected yet */}
      {!selectedId && !loading && (
        <div className="vp-empty">
          <div className="vp-empty-icon">
            <BarChart2 size={28} />
          </div>
          <div className="vp-empty-sub">
            Sélectionnez une élection pour afficher les résultats.
          </div>
        </div>
      )}
    </div>
  );
}

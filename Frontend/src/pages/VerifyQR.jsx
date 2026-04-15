import { useState } from "react";
import { useEffect } from "react";
import {
  QrCode,
  CheckCircle,
  XCircle,
  Search,
  Shield,
  MapPin,
  User,
  CreditCard,
} from "lucide-react";
import toast from "react-hot-toast";
import { verifyAPI } from "../services/api";

/* ─── Styles ──────────────────────────────────────────────────────── */
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;500;600&family=Inter:wght@300;400;500&display=swap');

  @keyframes qr-fadeUp    { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
  @keyframes qr-fadeIn    { from{opacity:0} to{opacity:1} }
  @keyframes qr-shimmer   { 0%{background-position:-200% center} 100%{background-position:200% center} }
  @keyframes qr-spin      { to{transform:rotate(360deg)} }
  @keyframes qr-rotate    { to{transform:rotate(360deg)} }
  @keyframes qr-float     { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-7px)} }
  @keyframes qr-pulse-blue{ 0%,100%{box-shadow:0 0 0 0 rgba(96,165,250,.3)} 50%{box-shadow:0 0 0 12px rgba(96,165,250,0)} }
  @keyframes qr-pulse-green{0%,100%{box-shadow:0 0 0 0 rgba(74,222,128,.3)} 50%{box-shadow:0 0 0 12px rgba(74,222,128,0)} }
  @keyframes qr-result-in { from{opacity:0;transform:translateY(14px) scale(.98)} to{opacity:1;transform:translateY(0) scale(1)} }
  @keyframes qr-scan-line { 0%{top:10%} 100%{top:90%} }
  @keyframes qr-glow-line { from{width:0} to{width:100%} }
  @keyframes qr-check-draw{ from{stroke-dashoffset:60} to{stroke-dashoffset:0} }
  @keyframes qr-field-in  { from{opacity:0;transform:translateX(-8px)} to{opacity:1;transform:translateX(0)} }
  @keyframes qr-badge     { 0%{transform:scale(.75)} 60%{transform:scale(1.1)} 100%{transform:scale(1)} }
  @keyframes qr-corners   { from{opacity:0;transform:scale(1.2)} to{opacity:1;transform:scale(1)} }

  /* ── Page ── */
  .qr-page {
    font-family:'Inter',sans-serif;
    max-width:540px;margin:0 auto;
    animation:qr-fadeIn .4s ease;
  }

  /* ── Hero ── */
  .qr-hero {
    text-align:center;margin-bottom:2.5rem;
    animation:qr-fadeUp .5s ease both;
  }

  .qr-icon-wrap {
    position:relative;
    width:80px;height:80px;
    margin:0 auto 1.25rem;
    display:flex;align-items:center;justify-content:center;
    animation:qr-float 3.5s ease-in-out infinite;
  }
  .qr-icon-ring {
    position:absolute;inset:-4px;border-radius:22px;
    background:conic-gradient(rgba(96,165,250,.7) 0deg,transparent 160deg,rgba(96,165,250,.2) 360deg);
    animation:qr-rotate 4s linear infinite;
  }
  .qr-icon-inner {
    position:relative;z-index:1;
    width:80px;height:80px;border-radius:20px;
    background:rgba(96,165,250,.1);
    display:flex;align-items:center;justify-content:center;
    color:#60a5fa;
    animation:qr-pulse-blue 3s ease-out 1.5s infinite;
  }

  /* Scan corners animation */
  .qr-corners {
    position:absolute;inset:-8px;
    animation:qr-corners .6s .3s ease both;
  }
  .qr-corner {
    position:absolute;width:14px;height:14px;
  }
  .qr-corner--tl{top:0;left:0;border-top:2px solid #60a5fa;border-left:2px solid #60a5fa;border-radius:3px 0 0 0;}
  .qr-corner--tr{top:0;right:0;border-top:2px solid #60a5fa;border-right:2px solid #60a5fa;border-radius:0 3px 0 0;}
  .qr-corner--bl{bottom:0;left:0;border-bottom:2px solid #60a5fa;border-left:2px solid #60a5fa;border-radius:0 0 0 3px;}
  .qr-corner--br{bottom:0;right:0;border-bottom:2px solid #60a5fa;border-right:2px solid #60a5fa;border-radius:0 0 3px 0;}

  .qr-title {
    font-family:'Cinzel',serif;font-size:26px;font-weight:500;
    color:#e8d59e;letter-spacing:.04em;margin-bottom:6px;
  }
  .qr-sub {font-size:13px;color:rgba(201,168,76,.42);letter-spacing:.03em;line-height:1.5;}

  /* ── Input card ── */
  .qr-card {
    position:relative;
    background:rgba(12,9,3,.78);
    border:.5px solid rgba(201,168,76,.16);
    border-radius:18px;padding:1.75rem;
    backdrop-filter:blur(12px);
    margin-bottom:1.25rem;
    animation:qr-fadeUp .5s .12s ease both;
    overflow:hidden;
  }
  .qr-card::before {
    content:'';position:absolute;top:0;left:10%;right:10%;height:1px;
    background:linear-gradient(90deg,transparent,rgba(201,168,76,.4),transparent);
    animation:qr-glow-line .8s ease both;
  }

  /* ── Input field ── */
  .qr-input-wrap { position:relative;margin-bottom:1.25rem; }
  .qr-label {
    display:block;font-size:11px;font-weight:500;
    letter-spacing:.09em;text-transform:uppercase;
    color:rgba(201,168,76,.52);margin-bottom:7px;
  }
  .qr-input {
    width:100%;height:48px;
    background:rgba(255,255,255,.035);
    border:.5px solid rgba(201,168,76,.18);
    border-radius:11px;
    color:#e8d59e;font-size:13px;font-family:'Courier New',monospace;
    letter-spacing:.04em;
    padding:0 14px;outline:none;
    transition:border-color .25s,box-shadow .25s,background .25s;
    box-sizing:border-box;
  }
  .qr-input::placeholder{color:rgba(201,168,76,.18);font-family:'Inter',sans-serif;letter-spacing:0;}
  .qr-input:focus{
    border-color:rgba(96,165,250,.5);
    background:rgba(96,165,250,.04);
    box-shadow:0 0 0 3px rgba(96,165,250,.08);
  }

  /* ── Verify button ── */
  .qr-btn {
    position:relative;overflow:hidden;
    width:100%;height:48px;
    border:none;border-radius:11px;
    background:linear-gradient(135deg,#3b82f6 0%,#1d4ed8 100%);
    color:#fff;font-size:14px;font-weight:500;
    font-family:'Inter',sans-serif;cursor:pointer;
    display:flex;align-items:center;justify-content:center;gap:9px;
    transition:transform .15s,filter .2s;
  }
  .qr-btn::after {
    content:'';position:absolute;inset:0;
    background:linear-gradient(90deg,transparent,rgba(255,255,255,.18),transparent);
    background-size:200% 100%;
    animation:qr-shimmer 2.5s 1s linear infinite;
  }
  .qr-btn:hover:not(:disabled){filter:brightness(1.15);transform:translateY(-1px);}
  .qr-btn:active:not(:disabled){transform:scale(.98);}
  .qr-btn:disabled{opacity:.5;cursor:not-allowed;transform:none;}

  .qr-spinner{
    width:16px;height:16px;border-radius:50%;
    border:2px solid rgba(255,255,255,.3);border-top-color:#fff;
    animation:qr-spin .7s linear infinite;
  }

  /* ── Result card ── */
  .qr-result {
    position:relative;
    background:rgba(12,9,3,.82);
    border-radius:18px;padding:1.75rem;
    backdrop-filter:blur(12px);
    animation:qr-result-in .45s cubic-bezier(.22,1,.36,1) both;
    overflow:hidden;
  }
  .qr-result--found{border:.5px solid rgba(74,222,128,.25);}
  .qr-result--found::before{
    content:'';position:absolute;top:0;left:10%;right:10%;height:1px;
    background:linear-gradient(90deg,transparent,rgba(74,222,128,.5),transparent);
  }
  .qr-result--not-found{border:.5px solid rgba(248,113,113,.22);}
  .qr-result--not-found::before{
    content:'';position:absolute;top:0;left:10%;right:10%;height:1px;
    background:linear-gradient(90deg,transparent,rgba(248,113,113,.45),transparent);
  }

  /* ── Found header ── */
  .qr-found-header{display:flex;align-items:center;gap:14px;margin-bottom:1.5rem;}
  .qr-check-circle{
    width:52px;height:52px;border-radius:50%;flex-shrink:0;
    background:rgba(74,222,128,.1);
    display:flex;align-items:center;justify-content:center;
    animation:qr-pulse-green 2.5s ease-out .5s infinite;
  }
  .qr-check-circle svg polyline{
    stroke-dasharray:60;stroke-dashoffset:60;
    animation:qr-check-draw .6s .2s ease forwards;
  }
  .qr-found-title{font-size:15px;font-weight:500;color:#4ade80;margin-bottom:3px;}
  .qr-found-sub{font-size:12px;color:rgba(74,222,128,.5);letter-spacing:.03em;}

  /* ── Info grid ── */
  .qr-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;}
  .qr-field{
    background:rgba(255,255,255,.03);
    border:.5px solid rgba(201,168,76,.1);
    border-radius:10px;padding:11px 14px;
    animation:qr-field-in .4s ease both;
  }
  .qr-field:nth-child(1){animation-delay:.05s;}
  .qr-field:nth-child(2){animation-delay:.1s;}
  .qr-field:nth-child(3){animation-delay:.15s;}
  .qr-field:nth-child(4){animation-delay:.2s;}

  .qr-field-label{
    display:flex;align-items:center;gap:5px;
    font-size:10px;letter-spacing:.08em;text-transform:uppercase;
    color:rgba(201,168,76,.38);margin-bottom:5px;
  }
  .qr-field-val{font-size:13px;font-weight:500;color:#e8d59e;}

  /* ── Badge ── */
  .qr-badge{
    display:inline-flex;align-items:center;gap:4px;
    padding:3px 9px;border-radius:5px;
    font-size:11px;font-weight:500;letter-spacing:.03em;
    animation:qr-badge .3s ease;
  }
  .qr-badge-dot{width:5px;height:5px;border-radius:50%;}
  .qr-badge--green{background:rgba(74,222,128,.12);color:rgba(74,222,128,.9);}
  .qr-badge--green .qr-badge-dot{background:#4ade80;}
  .qr-badge--gold {background:rgba(201,168,76,.1);color:rgba(201,168,76,.85);}
  .qr-badge--gold  .qr-badge-dot{background:#c9a84c;}
  .qr-badge--red  {background:rgba(248,113,113,.1);color:rgba(248,113,113,.8);}
  .qr-badge--red   .qr-badge-dot{background:#f87171;}

  /* ── Not found ── */
  .qr-not-found{text-align:center;padding:1rem 0;}
  .qr-x-circle{
    width:60px;height:60px;border-radius:50%;
    background:rgba(248,113,113,.08);
    display:flex;align-items:center;justify-content:center;
    color:#f87171;margin:0 auto 14px;
    animation:qr-float 2.5s ease-in-out infinite;
  }
  .qr-not-found-title{font-size:15px;font-weight:500;color:#f87171;margin-bottom:6px;}
  .qr-not-found-sub{font-size:12.5px;color:rgba(248,113,113,.45);line-height:1.5;}

  /* ── Shield tip ── */
  .qr-tip {
    display:flex;align-items:center;gap:8px;
    margin-top:1rem;padding:10px 14px;
    background:rgba(96,165,250,.05);
    border:.5px solid rgba(96,165,250,.1);border-radius:10px;
    font-size:11.5px;color:rgba(96,165,250,.5);letter-spacing:.03em;
    animation:qr-fadeUp .5s .25s ease both;
  }
`;

function injectStyles() {
  if (document.getElementById("vf-verifyqr-styles")) return;
  const el = document.createElement("style");
  el.id = "vf-verifyqr-styles";
  el.textContent = CSS;
  document.head.appendChild(el);
}

/* ─── Badge statut CIN ───────────────────────────────────────────── */
const CIN_BADGE = {
  Valide: { cls: "qr-badge--green", label: "Validé" },
  EnAttente: { cls: "qr-badge--gold", label: "En attente" },
  Rejete: { cls: "qr-badge--red", label: "Rejeté" },
};

/* ─── Page ───────────────────────────────────────────────────────── */
export default function VerifyQR() {
  const [qrCode, setQrCode] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    injectStyles();
  }, []);

  const handleVerify = async (e) => {
    e.preventDefault();
    if (!qrCode.trim()) return;
    setLoading(true);
    setResult(null);
    try {
      const { data } = await verifyAPI.verify(qrCode.trim());
      setResult({ ...data, found: true });
    } catch (err) {
      if (err.response?.status === 404) {
        setResult({ found: false });
      } else {
        toast.error("Erreur de vérification");
      }
    } finally {
      setLoading(false);
    }
  };

  const cinBadge = result?.found
    ? CIN_BADGE[result.statutCIN] || CIN_BADGE.EnAttente
    : null;

  return (
    <div className="qr-page">
      {/* Hero */}
      <div className="qr-hero">
        <div className="qr-icon-wrap">
          <div className="qr-icon-ring" />
          <div className="qr-icon-inner">
            <QrCode size={32} />
          </div>
          <div className="qr-corners">
            <div className="qr-corner qr-corner--tl" />
            <div className="qr-corner qr-corner--tr" />
            <div className="qr-corner qr-corner--bl" />
            <div className="qr-corner qr-corner--br" />
          </div>
        </div>
        <h1 className="qr-title">Vérification QR</h1>
        <p className="qr-sub">
          Entrez le code QR pour vérifier
          <br />
          l'identité d'un citoyen
        </p>
      </div>

      {/* Input card */}
      <div className="qr-card">
        <form onSubmit={handleVerify}>
          <div className="qr-input-wrap">
            <label className="qr-label">Code QR · Identifiant unique</label>
            <input
              className="qr-input"
              placeholder="Collez le code QR ici…"
              value={qrCode}
              onChange={(e) => {
                setQrCode(e.target.value);
                setResult(null);
              }}
              autoFocus
            />
          </div>
          <button
            className="qr-btn"
            type="submit"
            disabled={loading || !qrCode.trim()}
          >
            {loading ? (
              <>
                <div className="qr-spinner" /> Vérification en cours…
              </>
            ) : (
              <>
                <Search size={16} /> Vérifier l'identité
              </>
            )}
          </button>
        </form>
      </div>

      {/* Tip */}
      {!result && (
        <div className="qr-tip">
          <Shield size={13} />
          Les données sont vérifiées en temps réel dans la base sécurisée.
        </div>
      )}

      {/* Result */}
      {result &&
        (result.found ? (
          <div className="qr-result qr-result--found">
            {/* Header */}
            <div className="qr-found-header">
              <div className="qr-check-circle">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <polyline
                    points="4,12 9,17 20,7"
                    stroke="#4ade80"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <div>
                <div className="qr-found-title">Citoyen vérifié</div>
                <div className="qr-found-sub">
                  Identité confirmée dans le système
                </div>
              </div>
            </div>

            {/* Fields grid */}
            <div className="qr-grid">
              <div className="qr-field">
                <div className="qr-field-label">
                  <User size={10} /> Prénom
                </div>
                <div className="qr-field-val">{result.prenom}</div>
              </div>
              <div className="qr-field">
                <div className="qr-field-label">
                  <User size={10} /> Nom
                </div>
                <div className="qr-field-val">{result.nom}</div>
              </div>
              <div className="qr-field">
                <div className="qr-field-label">
                  <MapPin size={10} /> Fokontany
                </div>
                <div className="qr-field-val">{result.fokontany}</div>
              </div>
              <div className="qr-field">
                <div className="qr-field-label">
                  <CreditCard size={10} /> Statut CIN
                </div>
                <div className="qr-field-val">
                  <span className={`qr-badge ${cinBadge.cls}`}>
                    <span className="qr-badge-dot" />
                    {cinBadge.label}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="qr-result qr-result--not-found">
            <div className="qr-not-found">
              <div className="qr-x-circle">
                <XCircle size={28} />
              </div>
              <div className="qr-not-found-title">Code non reconnu</div>
              <div className="qr-not-found-sub">
                Aucun citoyen trouvé avec ce code QR.
                <br />
                Vérifiez le code et réessayez.
              </div>
            </div>
          </div>
        ))}
    </div>
  );
}

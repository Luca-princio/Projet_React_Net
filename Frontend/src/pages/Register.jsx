import { useState, useEffect, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import toast from "react-hot-toast";
import { UserPlus, ShieldCheck, Eye, EyeOff } from "lucide-react";
import { authAPI } from "../services/api";
import { useAuthStore } from "../store/authStore";

/* ─── Styles ──────────────────────────────────────────────────────── */
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;500;600&family=Inter:wght@300;400;500&display=swap');

  @keyframes vf-fadeUp {
    from { opacity:0; transform:translateY(22px); }
    to   { opacity:1; transform:translateY(0);    }
  }
  @keyframes vf-shimmer {
    0%   { background-position:-200% center; }
    100% { background-position: 200% center; }
  }
  @keyframes vf-pulse-ring {
    0%   { box-shadow:0 0 0 0px  rgba(201,168,76,.4); }
    70%  { box-shadow:0 0 0 12px rgba(201,168,76,0);  }
    100% { box-shadow:0 0 0 0px  rgba(201,168,76,0);  }
  }
  @keyframes vf-pulse-green {
    0%   { box-shadow:0 0 0 0px  rgba(74,222,128,.35); }
    70%  { box-shadow:0 0 0 12px rgba(74,222,128,0);  }
    100% { box-shadow:0 0 0 0px  rgba(74,222,128,0);  }
  }
  @keyframes vf-float {
    0%,100% { transform:translateY(0);   }
    50%      { transform:translateY(-7px); }
  }
  @keyframes vf-spin { to { transform:rotate(360deg); } }
  @keyframes vf-twinkle {
    0%,100% { opacity:.1;  transform:scale(1);   }
    50%      { opacity:.5;  transform:scale(1.35); }
  }
  @keyframes vf-lineGrow {
    from { width:0; }
    to   { width:100%; }
  }
  @keyframes vf-rotate-border { to { transform:rotate(360deg); } }
  @keyframes vf-shake {
    0%,100% { transform:translateX(0);    }
    20%      { transform:translateX(-9px); }
    40%      { transform:translateX( 9px); }
    60%      { transform:translateX(-5px); }
    80%      { transform:translateX( 5px); }
  }
  @keyframes vf-successIn {
    from { opacity:0; transform:scale(.9); }
    to   { opacity:1; transform:scale(1);  }
  }
  @keyframes vf-checkDraw {
    from { stroke-dashoffset:28; }
    to   { stroke-dashoffset:0;  }
  }
  @keyframes vf-strength-fill {
    from { width:0; }
  }
  @keyframes vf-otp-cursor {
    0%,100% { opacity:1; }
    50%      { opacity:0; }
  }
  @keyframes vf-digit-pop {
    0%   { transform:scale(.7) translateY(6px); opacity:0; }
    60%  { transform:scale(1.15); }
    100% { transform:scale(1) translateY(0); opacity:1; }
  }

  .vf-page {
    min-height:100vh;
    background:
      radial-gradient(ellipse at 30% 20%, #1c1408 0%, transparent 60%),
      radial-gradient(ellipse at 70% 80%, #1a1205 0%, transparent 60%),
      #070503;
    display:flex; align-items:center; justify-content:center;
    padding:2rem 1rem;
    font-family:'Inter',sans-serif;
    position:relative; overflow:hidden;
  }

  .vf-stars { position:absolute; inset:0; pointer-events:none; z-index:0; }
  .vf-star {
    position:absolute; border-radius:50%; background:#c9a84c;
    animation:vf-twinkle var(--d) var(--dl) infinite ease-in-out;
  }
  .vf-grid {
    position:absolute; inset:0; pointer-events:none; z-index:0;
    background-image:
      linear-gradient(rgba(201,168,76,.03) 1px,transparent 1px),
      linear-gradient(90deg,rgba(201,168,76,.03) 1px,transparent 1px);
    background-size:48px 48px;
  }

  /* ── Card ── */
  .vf-card {
    position:relative; z-index:1;
    width:100%; max-width:430px;
    background:rgba(12,9,3,.88);
    border:.5px solid rgba(201,168,76,.22);
    border-radius:22px;
    padding:2.5rem 2.25rem 2rem;
    backdrop-filter:blur(18px);
    animation:vf-fadeUp .7s cubic-bezier(.22,1,.36,1) both;
  }
  .vf-card::before {
    content:'';
    position:absolute; top:0; left:12%; right:12%; height:1px;
    background:linear-gradient(90deg,transparent,rgba(201,168,76,.65),transparent);
    border-radius:99px;
    animation:vf-lineGrow 1s .4s ease both;
  }

  /* ── Emblem ── */
  .vf-emblem-wrap { display:flex; justify-content:center; margin-bottom:1.4rem; }
  .vf-emblem {
    position:relative; width:72px; height:72px;
    display:flex; align-items:center; justify-content:center;
    animation:vf-float 3.5s ease-in-out infinite;
  }
  .vf-emblem-ring {
    position:absolute; inset:-4px; border-radius:50%;
    background:conic-gradient(rgba(201,168,76,.8) 0deg,transparent 180deg,rgba(201,168,76,.3) 360deg);
    animation:vf-rotate-border 4s linear infinite;
  }
  .vf-emblem-inner {
    position:relative; z-index:1;
    width:72px; height:72px; border-radius:50%;
    background:linear-gradient(135deg,#c9a84c 0%,#7a5010 100%);
    display:flex; align-items:center; justify-content:center;
    font-family:'Cinzel',serif; font-size:22px; font-weight:600;
    color:#0d0a04; letter-spacing:1px;
    animation:vf-pulse-ring 2.8s ease-out 1.2s infinite;
  }
  .vf-emblem-inner--green {
    background:linear-gradient(135deg,#16a34a 0%,#064e25 100%);
    color:#e8f5e9;
    animation:vf-pulse-green 2.8s ease-out 1.2s infinite;
  }

  .vf-title {
    font-family:'Cinzel',serif; font-size:24px; font-weight:500;
    color:#e8d59e; text-align:center; letter-spacing:.04em; margin-bottom:4px;
  }
  .vf-sub {
    font-size:12px; letter-spacing:.07em; text-transform:uppercase;
    color:rgba(201,168,76,.42); text-align:center; margin-bottom:2rem;
    line-height:1.6;
  }
  .vf-sub strong { color:#c9a84c; font-weight:500; text-transform:none; letter-spacing:0; }

  /* ── Fields ── */
  .vf-field {
    margin-bottom:.9rem;
    animation:vf-fadeUp .5s ease both;
  }
  .vf-field:nth-child(1){animation-delay:.12s;}
  .vf-field:nth-child(2){animation-delay:.2s;}
  .vf-field:nth-child(3){animation-delay:.28s;}

  .vf-label {
    display:block; font-size:11px; font-weight:500;
    letter-spacing:.09em; text-transform:uppercase;
    color:rgba(201,168,76,.58); margin-bottom:6px;
  }
  .vf-input-wrap { position:relative; }
  .vf-input {
    width:100%; height:45px;
    background:rgba(255,255,255,.035);
    border:.5px solid rgba(201,168,76,.18);
    border-radius:11px;
    color:#e8d59e; font-size:14px; font-family:'Inter',sans-serif;
    padding:0 46px 0 14px;
    outline:none;
    transition:border-color .25s,background .25s,box-shadow .25s;
  }
  .vf-input::placeholder { color:rgba(201,168,76,.2); }
  .vf-input:focus {
    border-color:rgba(201,168,76,.55);
    background:rgba(201,168,76,.05);
    box-shadow:0 0 0 3px rgba(201,168,76,.08);
  }
  .vf-input--error { border-color:rgba(220,80,80,.5) !important; }
  .vf-input--ok    { border-color:rgba(74,222,128,.4) !important; }

  .vf-eye {
    position:absolute; right:12px; top:50%; transform:translateY(-50%);
    background:none; border:none; padding:4px; cursor:pointer;
    color:rgba(201,168,76,.35); transition:color .2s;
    display:flex; align-items:center;
  }
  .vf-eye:hover { color:rgba(201,168,76,.75); }

  /* ── Password strength ── */
  .vf-strength { margin-top:6px; display:flex; gap:4px; }
  .vf-strength-bar {
    flex:1; height:3px; border-radius:2px;
    background:rgba(201,168,76,.1);
    overflow:hidden;
  }
  .vf-strength-fill {
    height:100%; border-radius:2px;
    animation:vf-strength-fill .35s ease;
    transition:background .3s;
  }
  .vf-strength-label {
    font-size:11px; margin-top:4px; letter-spacing:.04em;
    transition:color .3s;
  }

  /* ── Match indicator ── */
  .vf-match {
    font-size:11px; margin-top:5px; letter-spacing:.04em;
    display:flex; align-items:center; gap:5px;
  }
  .vf-match-dot {
    width:6px; height:6px; border-radius:50%;
    transition:background .25s;
  }

  /* ── Submit button ── */
  .vf-btn {
    position:relative; overflow:hidden;
    width:100%; height:48px;
    margin-top:1.5rem;
    border:none; border-radius:11px;
    background:linear-gradient(135deg,#c9a84c 0%,#9e7222 100%);
    color:#0d0a04; font-size:15px; font-weight:500;
    font-family:'Inter',sans-serif; cursor:pointer;
    display:flex; align-items:center; justify-content:center; gap:9px;
    transition:transform .15s,filter .2s;
    animation:vf-fadeUp .5s .36s ease both;
  }
  .vf-btn::after {
    content:'';
    position:absolute; inset:0;
    background:linear-gradient(90deg,transparent 0%,rgba(255,255,255,.22) 50%,transparent 100%);
    background-size:200% 100%;
    animation:vf-shimmer 2.8s 1.2s linear infinite;
  }
  .vf-btn:hover:not(:disabled){filter:brightness(1.12);transform:translateY(-1px);}
  .vf-btn:active:not(:disabled){transform:scale(.985);}
  .vf-btn:disabled{opacity:.6;cursor:not-allowed;transform:none;}

  .vf-spinner {
    width:16px; height:16px;
    border:2px solid rgba(13,10,4,.3);
    border-top-color:#0d0a04;
    border-radius:50%;
    animation:vf-spin .7s linear infinite;
  }

  /* ── Links ── */
  .vf-link-row {
    text-align:center; margin-top:1.25rem;
    font-size:13px; color:rgba(201,168,76,.38);
    animation:vf-fadeUp .5s .45s ease both;
  }
  .vf-link-row a { color:#c9a84c; text-decoration:none; font-weight:500; transition:color .2s; }
  .vf-link-row a:hover { color:#e8d59e; }

  /* ── Shake ── */
  .vf-shake { animation:vf-shake .4s ease !important; }

  /* ── Success overlay ── */
  .vf-success {
    position:absolute; inset:0; border-radius:22px;
    background:rgba(9,7,3,.96);
    display:flex; flex-direction:column;
    align-items:center; justify-content:center; gap:14px;
    opacity:0; pointer-events:none; transition:opacity .3s;
  }
  .vf-success.vf-success--show { opacity:1; pointer-events:all; animation:vf-successIn .4s ease; }
  .vf-check {
    width:60px; height:60px; border-radius:50%;
    border:1.5px solid rgba(74,222,128,.5);
    display:flex; align-items:center; justify-content:center;
  }
  .vf-check polyline { stroke-dasharray:28; stroke-dashoffset:28; }
  .vf-success--show .vf-check polyline { animation:vf-checkDraw .55s .1s ease forwards; }
  .vf-success-title { font-family:'Cinzel',serif; font-size:16px; font-weight:500; color:#e8d59e; }
  .vf-success-sub   { font-size:12px; color:rgba(74,222,128,.55); letter-spacing:.04em; }

  /* ── OTP boxes ── */
  .vf-otp-wrap {
    display:flex; gap:10px; justify-content:center;
    margin:1.5rem 0;
  }
  .vf-otp-box {
    width:50px; height:58px;
    background:rgba(255,255,255,.035);
    border:.5px solid rgba(201,168,76,.18);
    border-radius:12px;
    display:flex; align-items:center; justify-content:center;
    font-size:24px; font-weight:500; font-family:'Cinzel',serif;
    color:#e8d59e; letter-spacing:0;
    transition:border-color .2s, background .2s, box-shadow .2s;
    position:relative;
  }
  .vf-otp-box--active {
    border-color:rgba(201,168,76,.6);
    background:rgba(201,168,76,.06);
    box-shadow:0 0 0 3px rgba(201,168,76,.1);
  }
  .vf-otp-box--filled {
    border-color:rgba(201,168,76,.35);
    animation:vf-digit-pop .25s ease;
  }
  .vf-otp-box--error {
    border-color:rgba(220,80,80,.5);
    background:rgba(220,80,80,.04);
  }
  .vf-otp-cursor {
    width:1.5px; height:28px; background:#c9a84c;
    animation:vf-otp-cursor 1s step-start infinite;
  }
  /* Hidden real input for OTP */
  .vf-otp-real {
    position:absolute; opacity:0; pointer-events:none;
    width:1px; height:1px;
  }

  .vf-otp-hint {
    text-align:center; font-size:12px;
    color:rgba(201,168,76,.35); margin-top:-.5rem; margin-bottom:.5rem;
    letter-spacing:.04em;
  }
`;

function injectStyles() {
  if (document.getElementById("vf-auth-styles")) return;
  const el = document.createElement("style");
  el.id = "vf-auth-styles";
  el.textContent = CSS;
  document.head.appendChild(el);
}

/* ─── Étoiles ────────────────────────────────────────────────────── */
function Stars() {
  const stars = Array.from({ length: 30 }, (_, i) => ({
    id: i,
    left: `${Math.random() * 100}%`,
    top: `${Math.random() * 100}%`,
    size: Math.random() > 0.72 ? 4 : 2,
    d: `${2.4 + Math.random() * 3}s`,
    dl: `${Math.random() * 4}s`,
  }));
  return (
    <div className="vf-stars">
      {stars.map((s) => (
        <div
          key={s.id}
          className="vf-star"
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

/* ─── Force du mot de passe ──────────────────────────────────────── */
function getStrength(pw) {
  if (!pw) return 0;
  let s = 0;
  if (pw.length >= 8) s++;
  if (/[A-Z]/.test(pw)) s++;
  if (/[0-9]/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  return s;
}
const STRENGTH_COLORS = ["#e24b4a", "#ef9f27", "#c9a84c", "#4ade80"];
const STRENGTH_LABELS = ["Faible", "Moyen", "Bon", "Fort"];

function PasswordStrength({ password }) {
  const s = getStrength(password);
  if (!password) return null;
  return (
    <>
      <div className="vf-strength">
        {[0, 1, 2, 3].map((i) => (
          <div className="vf-strength-bar" key={i}>
            {i < s && (
              <div
                className="vf-strength-fill"
                style={{ width: "100%", background: STRENGTH_COLORS[s - 1] }}
              />
            )}
          </div>
        ))}
      </div>
      <div
        className="vf-strength-label"
        style={{ color: STRENGTH_COLORS[s - 1] }}
      >
        {STRENGTH_LABELS[s - 1]}
      </div>
    </>
  );
}

/* ─── REGISTER ───────────────────────────────────────────────────── */
export function Register() {
  const [form, setForm] = useState({ email: "", password: "", confirm: "" });
  const [showPw, setShowPw] = useState(false);
  const [showCf, setShowCf] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();
  const cardRef = useRef(null);

  useEffect(() => {
    injectStyles();
  }, []);

  const shake = () => {
    const el = cardRef.current;
    if (!el) return;
    el.classList.remove("vf-shake");
    void el.offsetWidth;
    el.classList.add("vf-shake");
    el.addEventListener("animationend", () => el.classList.remove("vf-shake"), {
      once: true,
    });
  };

  const match = form.confirm ? form.password === form.confirm : null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) {
      toast.error("Mots de passe différents");
      shake();
      return;
    }
    setLoading(true);
    try {
      await authAPI.register({ email: form.email, password: form.password });
      setSuccess(true);
      toast.success("Inscription réussie ! Vérifiez votre OTP.");
      setTimeout(
        () => navigate(`/verify-otp?email=${encodeURIComponent(form.email)}`),
        1600,
      );
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Erreur lors de l'inscription",
      );
      shake();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="vf-page">
      <Stars />
      <div className="vf-grid" />

      <div className="vf-card" ref={cardRef}>
        {/* Emblem */}
        <div className="vf-emblem-wrap">
          <div className="vf-emblem">
            <div className="vf-emblem-ring" />
            <div className="vf-emblem-inner">VF</div>
          </div>
        </div>

        <h1 className="vf-title">Inscription</h1>
        <p className="vf-sub">Créez votre compte électeur</p>

        <form
          onSubmit={handleSubmit}
          style={{ display: "flex", flexDirection: "column" }}
        >
          {/* Email */}
          <div className="vf-field">
            <label className="vf-label">Adresse email</label>
            <div className="vf-input-wrap">
              <input
                className="vf-input"
                type="email"
                placeholder="votre@email.mg"
                required
                value={form.email}
                onChange={(e) =>
                  setForm((p) => ({ ...p, email: e.target.value }))
                }
              />
            </div>
          </div>

          {/* Mot de passe */}
          <div className="vf-field">
            <label className="vf-label">Mot de passe</label>
            <div className="vf-input-wrap">
              <input
                className="vf-input"
                type={showPw ? "text" : "password"}
                placeholder="Min. 8 caractères"
                required
                minLength={8}
                value={form.password}
                onChange={(e) =>
                  setForm((p) => ({ ...p, password: e.target.value }))
                }
              />
              <button
                type="button"
                className="vf-eye"
                onClick={() => setShowPw((p) => !p)}
              >
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            <PasswordStrength password={form.password} />
          </div>

          {/* Confirmation */}
          <div className="vf-field">
            <label className="vf-label">Confirmer</label>
            <div className="vf-input-wrap">
              <input
                className={`vf-input ${match === true ? "vf-input--ok" : match === false ? "vf-input--error" : ""}`}
                type={showCf ? "text" : "password"}
                placeholder="Répétez le mot de passe"
                required
                value={form.confirm}
                onChange={(e) =>
                  setForm((p) => ({ ...p, confirm: e.target.value }))
                }
              />
              <button
                type="button"
                className="vf-eye"
                onClick={() => setShowCf((p) => !p)}
              >
                {showCf ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {match !== null && (
              <div className="vf-match">
                <div
                  className="vf-match-dot"
                  style={{ background: match ? "#4ade80" : "#e24b4a" }}
                />
                <span
                  style={{
                    fontSize: 11,
                    color: match ? "rgba(74,222,128,.7)" : "rgba(226,75,74,.7)",
                    letterSpacing: ".04em",
                  }}
                >
                  {match ? "Mots de passe identiques" : "Ne correspondent pas"}
                </span>
              </div>
            )}
          </div>

          <button className="vf-btn" type="submit" disabled={loading}>
            {loading ? (
              <>
                <div className="vf-spinner" /> Inscription…
              </>
            ) : (
              <>
                <UserPlus size={16} /> S'inscrire
              </>
            )}
          </button>
        </form>

        <div className="vf-link-row">
          Déjà inscrit ? <Link to="/login">Se connecter</Link>
        </div>

        {/* Overlay succès */}
        <div className={`vf-success ${success ? "vf-success--show" : ""}`}>
          <div className="vf-check">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
              <polyline
                points="4,12 9,17 20,7"
                stroke="#4ade80"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <span className="vf-success-title">Compte créé !</span>
          <span className="vf-success-sub">Vérification de votre OTP…</span>
        </div>
      </div>
    </div>
  );
}

/* ─── OTP Input ──────────────────────────────────────────────────── */
function OtpInput({ value, onChange, hasError }) {
  const digits = value.split("").concat(Array(6).fill("")).slice(0, 6);
  const inputRef = useRef(null);
  const active = value.length < 6 ? value.length : -1;

  const handleKey = (e) => {
    if (e.key === "Backspace") {
      onChange(value.slice(0, -1));
    } else if (/^\d$/.test(e.key) && value.length < 6) {
      onChange(value + e.key);
    }
    e.preventDefault();
  };

  return (
    <div className="vf-otp-wrap" onClick={() => inputRef.current?.focus()}>
      <input
        ref={inputRef}
        className="vf-otp-real"
        type="tel"
        inputMode="numeric"
        onKeyDown={handleKey}
        onChange={() => {}}
        value={value}
        maxLength={6}
        autoFocus
      />
      {digits.map((d, i) => (
        <div
          key={i}
          className={[
            "vf-otp-box",
            active === i ? "vf-otp-box--active" : "",
            d ? "vf-otp-box--filled" : "",
            hasError ? "vf-otp-box--error" : "",
          ].join(" ")}
        >
          {d ? d : active === i ? <div className="vf-otp-cursor" /> : null}
        </div>
      ))}
    </div>
  );
}

/* ─── VERIFY OTP ─────────────────────────────────────────────────── */
export function VerifyOtp() {
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [success, setSuccess] = useState(false);
  const { login } = useAuthStore();
  const navigate = useNavigate();
  const cardRef = useRef(null);
  const email = new URLSearchParams(window.location.search).get("email") || "";

  useEffect(() => {
    injectStyles();
  }, []);

  const shake = () => {
    const el = cardRef.current;
    if (!el) return;
    el.classList.remove("vf-shake");
    void el.offsetWidth;
    el.classList.add("vf-shake");
    el.addEventListener("animationend", () => el.classList.remove("vf-shake"), {
      once: true,
    });
  };

  const handleOtpChange = (val) => {
    setOtp(val);
    setHasError(false);
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (otp.length !== 6) {
      shake();
      setHasError(true);
      return;
    }
    setLoading(true);
    try {
      const { data } = await authAPI.verifyOtp({ email, otp });
      login({ token: data.token, role: data.role, userId: data.userId });
      setSuccess(true);
      toast.success("Compte vérifié !");
      setTimeout(() => navigate("/vote"), 1600);
    } catch (err) {
      toast.error(err.response?.data?.message || "OTP invalide");
      setHasError(true);
      shake();
      setOtp("");
    } finally {
      setLoading(false);
    }
  };

  /* Auto-submit quand 6 chiffres saisis */
  useEffect(() => {
    if (otp.length === 6) handleSubmit();
  }, [otp]);

  return (
    <div className="vf-page">
      <Stars />
      <div className="vf-grid" />

      <div className="vf-card" ref={cardRef}>
        {/* Emblem vert */}
        <div className="vf-emblem-wrap">
          <div className="vf-emblem">
            <div
              className="vf-emblem-ring"
              style={{
                background:
                  "conic-gradient(rgba(74,222,128,.7) 0deg,transparent 180deg,rgba(74,222,128,.25) 360deg)",
              }}
            />
            <div className="vf-emblem-inner vf-emblem-inner--green">
              <ShieldCheck size={28} />
            </div>
          </div>
        </div>

        <h1 className="vf-title">Vérification</h1>
        <p className="vf-sub">
          Code envoyé à<br />
          <strong>{email}</strong>
        </p>

        <form onSubmit={handleSubmit}>
          <OtpInput
            value={otp}
            onChange={handleOtpChange}
            hasError={hasError}
          />

          <p className="vf-otp-hint">
            {otp.length < 6
              ? `${6 - otp.length} chiffre${6 - otp.length > 1 ? "s" : ""} restant${6 - otp.length > 1 ? "s" : ""}`
              : "Vérification…"}
          </p>

          <button
            className="vf-btn"
            type="submit"
            disabled={loading || otp.length !== 6}
            style={{
              background: "linear-gradient(135deg,#16a34a 0%,#064e25 100%)",
              color: "#e8f5e9",
            }}
          >
            {loading ? (
              <>
                <div
                  className="vf-spinner"
                  style={{ borderTopColor: "#e8f5e9" }}
                />{" "}
                Vérification…
              </>
            ) : (
              <>
                <ShieldCheck size={16} /> Vérifier
              </>
            )}
          </button>
        </form>

        <div className="vf-link-row" style={{ marginTop: "1rem" }}>
          <Link
            to="/register"
            style={{ color: "rgba(201,168,76,.5)", fontSize: 12 }}
          >
            ← Retour à l'inscription
          </Link>
        </div>

        {/* Overlay succès */}
        <div className={`vf-success ${success ? "vf-success--show" : ""}`}>
          <div className="vf-check">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
              <polyline
                points="4,12 9,17 20,7"
                stroke="#4ade80"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <span className="vf-success-title">Identité vérifiée !</span>
          <span className="vf-success-sub">Redirection vers le vote…</span>
        </div>
      </div>
    </div>
  );
}

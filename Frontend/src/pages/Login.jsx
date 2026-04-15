import { useState, useEffect, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import toast from "react-hot-toast";
import { LogIn, Eye, EyeOff } from "lucide-react";
import { authAPI } from "../services/api";
import { useAuthStore } from "../store/authStore";

/* ─── Styles injectés une seule fois ─────────────────────────────── */
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;500;600&family=Inter:wght@300;400;500&display=swap');

  @keyframes vf-fadeUp {
    from { opacity: 0; transform: translateY(24px); }
    to   { opacity: 1; transform: translateY(0);    }
  }
  @keyframes vf-shimmer {
    0%   { background-position: -200% center; }
    100% { background-position:  200% center; }
  }
  @keyframes vf-pulse-ring {
    0%   { box-shadow: 0 0 0 0px  rgba(201,168,76,.4); }
    70%  { box-shadow: 0 0 0 12px rgba(201,168,76,0);  }
    100% { box-shadow: 0 0 0 0px  rgba(201,168,76,0);  }
  }
  @keyframes vf-float {
    0%,100% { transform: translateY(0px);  }
    50%      { transform: translateY(-7px); }
  }
  @keyframes vf-spin { to { transform: rotate(360deg); } }
  @keyframes vf-twinkle {
    0%,100% { opacity:.1;  transform:scale(1);   }
    50%      { opacity:.55; transform:scale(1.4); }
  }
  @keyframes vf-lineGrow {
    from { width: 0; }
    to   { width: 100%; }
  }
  @keyframes vf-checkDraw {
    from { stroke-dashoffset: 28; }
    to   { stroke-dashoffset: 0;  }
  }
  @keyframes vf-shake {
    0%,100% { transform: translateX(0);   }
    20%      { transform: translateX(-9px); }
    40%      { transform: translateX( 9px); }
    60%      { transform: translateX(-5px); }
    80%      { transform: translateX( 5px); }
  }
  @keyframes vf-successIn {
    from { opacity: 0; transform: scale(.9); }
    to   { opacity: 1; transform: scale(1);  }
  }
  @keyframes vf-rotate-border {
    to { transform: rotate(360deg); }
  }

  .vf-page {
    min-height: 100vh;
    background: #09070200;
    background: radial-gradient(ellipse at 30% 20%, #1c1408 0%, #09070200 60%),
                radial-gradient(ellipse at 70% 80%, #1a1205 0%, #09070200 60%),
                #070503;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 2rem 1rem;
    font-family: 'Inter', sans-serif;
    position: relative;
    overflow: hidden;
  }

  /* Étoiles */
  .vf-stars { position: absolute; inset: 0; pointer-events: none; z-index: 0; }
  .vf-star {
    position: absolute;
    border-radius: 50%;
    background: #c9a84c;
    animation: vf-twinkle var(--d) var(--dl) infinite ease-in-out;
  }

  /* Grille de fond subtile */
  .vf-grid {
    position: absolute; inset: 0; pointer-events: none; z-index: 0;
    background-image:
      linear-gradient(rgba(201,168,76,.03) 1px, transparent 1px),
      linear-gradient(90deg, rgba(201,168,76,.03) 1px, transparent 1px);
    background-size: 48px 48px;
  }

  /* Carte */
  .vf-card {
    position: relative; z-index: 1;
    width: 100%; max-width: 420px;
    background: rgba(12, 9, 3, 0.88);
    border: .5px solid rgba(201,168,76,.22);
    border-radius: 22px;
    padding: 2.75rem 2.25rem 2rem;
    backdrop-filter: blur(18px);
    animation: vf-fadeUp .7s cubic-bezier(.22,1,.36,1) both;
  }
  .vf-card::before {
    content: '';
    position: absolute; top: 0; left: 12%; right: 12%; height: 1px;
    background: linear-gradient(90deg, transparent, rgba(201,168,76,.65), transparent);
    border-radius: 99px;
    animation: vf-lineGrow 1s .4s ease both;
  }

  /* Emblem tournant */
  .vf-emblem-wrap {
    display: flex; justify-content: center;
    margin-bottom: 1.5rem;
  }
  .vf-emblem {
    position: relative;
    width: 72px; height: 72px;
    display: flex; align-items: center; justify-content: center;
    animation: vf-float 3.5s ease-in-out infinite;
  }
  .vf-emblem-ring {
    position: absolute; inset: -4px;
    border-radius: 50%;
    background: conic-gradient(rgba(201,168,76,.8) 0deg, transparent 180deg, rgba(201,168,76,.3) 360deg);
    animation: vf-rotate-border 4s linear infinite;
  }
  .vf-emblem-inner {
    position: relative; z-index: 1;
    width: 72px; height: 72px; border-radius: 50%;
    background: linear-gradient(135deg, #c9a84c 0%, #7a5010 100%);
    display: flex; align-items: center; justify-content: center;
    font-family: 'Cinzel', serif;
    font-size: 22px; font-weight: 600;
    color: #0d0a04;
    letter-spacing: 1px;
    animation: vf-pulse-ring 2.8s ease-out 1.2s infinite;
  }

  .vf-title {
    font-family: 'Cinzel', serif;
    font-size: 26px; font-weight: 500;
    color: #e8d59e;
    text-align: center;
    letter-spacing: .04em;
    margin-bottom: 4px;
  }
  .vf-sub {
    font-size: 11.5px; letter-spacing: .08em;
    color: rgba(201,168,76,.45);
    text-align: center;
    text-transform: uppercase;
    margin-bottom: 2.25rem;
  }

  /* Groupes de formulaire */
  .vf-field {
    margin-bottom: 1rem;
    animation: vf-fadeUp .55s ease both;
  }
  .vf-field:nth-child(1) { animation-delay: .15s; }
  .vf-field:nth-child(2) { animation-delay: .25s; }

  .vf-label {
    display: block;
    font-size: 11px; font-weight: 500;
    letter-spacing: .09em;
    text-transform: uppercase;
    color: rgba(201,168,76,.6);
    margin-bottom: 7px;
  }

  .vf-input-wrap { position: relative; }

  .vf-input {
    width: 100%; height: 46px;
    background: rgba(255,255,255,.035);
    border: .5px solid rgba(201,168,76,.18);
    border-radius: 11px;
    color: #e8d59e;
    font-size: 14px;
    font-family: 'Inter', sans-serif;
    padding: 0 46px 0 14px;
    outline: none;
    transition: border-color .25s, background .25s, box-shadow .25s;
    -webkit-appearance: none;
  }
  .vf-input::placeholder { color: rgba(201,168,76,.2); }
  .vf-input:focus {
    border-color: rgba(201,168,76,.55);
    background: rgba(201,168,76,.05);
    box-shadow: 0 0 0 3px rgba(201,168,76,.08);
  }

  .vf-eye {
    position: absolute; right: 12px; top: 50%; transform: translateY(-50%);
    background: none; border: none; padding: 4px; cursor: pointer;
    color: rgba(201,168,76,.35);
    transition: color .2s;
    display: flex; align-items: center;
  }
  .vf-eye:hover { color: rgba(201,168,76,.75); }

  /* Bouton principal */
  .vf-btn {
    position: relative; overflow: hidden;
    width: 100%; height: 48px;
    margin-top: 1.75rem;
    border: none; border-radius: 11px;
    background: linear-gradient(135deg, #c9a84c 0%, #9e7222 100%);
    color: #0d0a04;
    font-size: 15px; font-weight: 500;
    font-family: 'Inter', sans-serif;
    cursor: pointer;
    display: flex; align-items: center; justify-content: center; gap: 9px;
    transition: transform .15s, filter .2s;
    animation: vf-fadeUp .55s .35s ease both;
  }
  .vf-btn::after {
    content: '';
    position: absolute; inset: 0;
    background: linear-gradient(90deg, transparent 0%, rgba(255,255,255,.22) 50%, transparent 100%);
    background-size: 200% 100%;
    animation: vf-shimmer 2.8s 1.2s linear infinite;
  }
  .vf-btn:hover:not(:disabled) { filter: brightness(1.12); transform: translateY(-1px); }
  .vf-btn:active:not(:disabled) { transform: scale(.985); }
  .vf-btn:disabled { opacity: .65; cursor: not-allowed; transform: none; }

  .vf-spinner {
    width: 16px; height: 16px;
    border: 2px solid rgba(13,10,4,.3);
    border-top-color: #0d0a04;
    border-radius: 50%;
    animation: vf-spin .7s linear infinite;
  }

  /* Séparateur & liens */
  .vf-divider {
    display: flex; align-items: center; gap: 10px;
    margin: 1.5rem 0 0;
  }
  .vf-divider-line { flex: 1; height: .5px; background: rgba(201,168,76,.1); }
  .vf-divider-text { font-size: 11px; letter-spacing: .06em; color: rgba(201,168,76,.3); }

  .vf-link-row {
    text-align: center; margin-top: 1.25rem;
    font-size: 13px; color: rgba(201,168,76,.38);
    animation: vf-fadeUp .55s .45s ease both;
  }
  .vf-link-row a { color: #c9a84c; text-decoration: none; font-weight: 500; transition: color .2s; }
  .vf-link-row a:hover { color: #e8d59e; }

  /* Démo box */
  .vf-demo {
    margin-top: 1.25rem;
    padding: 11px 14px;
    background: rgba(201,168,76,.04);
    border: .5px solid rgba(201,168,76,.1);
    border-radius: 10px;
    font-size: 12px; line-height: 1.65;
    color: rgba(201,168,76,.4);
    animation: vf-fadeUp .55s .55s ease both;
  }
  .vf-demo strong { color: rgba(201,168,76,.65); font-weight: 500; }

  /* Overlay de succès */
  .vf-success {
    position: absolute; inset: 0; border-radius: 22px;
    background: rgba(9,7,3,.96);
    display: flex; flex-direction: column;
    align-items: center; justify-content: center; gap: 14px;
    opacity: 0; pointer-events: none;
    transition: opacity .3s;
  }
  .vf-success.vf-success--show {
    opacity: 1; pointer-events: all;
    animation: vf-successIn .4s ease;
  }
  .vf-check {
    width: 60px; height: 60px; border-radius: 50%;
    border: 1.5px solid rgba(201,168,76,.5);
    display: flex; align-items: center; justify-content: center;
  }
  .vf-check polyline {
    stroke-dasharray: 28;
    stroke-dashoffset: 28;
  }
  .vf-success--show .vf-check polyline {
    animation: vf-checkDraw .55s .1s ease forwards;
  }
  .vf-success-title { font-family: 'Cinzel', serif; font-size: 16px; font-weight: 500; color: #e8d59e; }
  .vf-success-sub { font-size: 12px; color: rgba(201,168,76,.4); letter-spacing: .04em; }

  /* Shake */
  .vf-shake { animation: vf-shake .4s ease !important; }
`;

function injectStyles() {
  if (document.getElementById("vf-login-styles")) return;
  const el = document.createElement("style");
  el.id = "vf-login-styles";
  el.textContent = CSS;
  document.head.appendChild(el);
}

/* ─── Étoiles aléatoires ─────────────────────────────────────────── */
function Stars() {
  const stars = Array.from({ length: 32 }, (_, i) => ({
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

/* ─── Composant principal ────────────────────────────────────────── */
export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const { login } = useAuthStore();
  const navigate = useNavigate();
  const cardRef = useRef(null);

  useEffect(() => {
    injectStyles();
  }, []);

  const shake = () => {
    const el = cardRef.current;
    if (!el) return;
    el.classList.add("vf-shake");
    el.addEventListener("animationend", () => el.classList.remove("vf-shake"), {
      once: true,
    });
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (!form.email || !form.password) {
      shake();
      return;
    }
    setLoading(true);
    try {
      const { data } = await authAPI.login(form);
      login({ token: data.token, role: data.role, userId: data.userId });
      setSuccess(true);
      toast.success("Connexion réussie !");
      setTimeout(
        () => navigate(data.role === "Electeur" ? "/vote" : "/dashboard"),
        1600,
      );
    } catch (err) {
      toast.error(err.response?.data?.message || "Identifiants incorrects");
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

        <h1 className="vf-title">Connexion</h1>
        <p className="vf-sub">Vote Fokontany · République de Madagascar</p>

        {/* Formulaire */}
        <form
          onSubmit={handleSubmit}
          style={{ display: "flex", flexDirection: "column" }}
        >
          <div className="vf-field">
            <label className="vf-label">Adresse email</label>
            <div className="vf-input-wrap">
              <input
                className="vf-input"
                type="email"
                placeholder="votre@email.mg"
                value={form.email}
                onChange={(e) =>
                  setForm((p) => ({ ...p, email: e.target.value }))
                }
                onKeyDown={(e) =>
                  e.key === "Enter" && document.getElementById("vf-pw")?.focus()
                }
                required
              />
            </div>
          </div>

          <div className="vf-field">
            <label className="vf-label">Mot de passe</label>
            <div className="vf-input-wrap">
              <input
                id="vf-pw"
                className="vf-input"
                type={showPw ? "text" : "password"}
                placeholder="••••••••"
                value={form.password}
                onChange={(e) =>
                  setForm((p) => ({ ...p, password: e.target.value }))
                }
                onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                required
              />
              <button
                type="button"
                className="vf-eye"
                onClick={() => setShowPw((p) => !p)}
                aria-label="Afficher/masquer"
              >
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button className="vf-btn" type="submit" disabled={loading}>
            {loading ? (
              <>
                <div className="vf-spinner" /> Connexion…
              </>
            ) : (
              <>
                <LogIn size={16} /> Se connecter
              </>
            )}
          </button>
        </form>

        <div className="vf-link-row">
          Pas encore inscrit ? <Link to="/register">Créer un compte</Link>
        </div>

        <div className="vf-divider">
          <div className="vf-divider-line" />
          <span className="vf-divider-text">Compte démo</span>
          <div className="vf-divider-line" />
        </div>

        <div className="vf-demo">
          <strong>Admin :</strong> admin@votefokontany.mg
          <br />
          Mot de passe : Admin@1234
        </div>

        {/* Overlay succès */}
        <div className={`vf-success ${success ? "vf-success--show" : ""}`}>
          <div className="vf-check">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
              <polyline
                points="4,12 9,17 20,7"
                stroke="#c9a84c"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <span className="vf-success-title">Connexion réussie !</span>
          <span className="vf-success-sub">Redirection en cours…</span>
        </div>
      </div>
    </div>
  );
}

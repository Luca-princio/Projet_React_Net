import { useEffect, useState } from "react";
import { Plus, Trash2, Edit2, X, Search, UserCheck } from "lucide-react";
import toast from "react-hot-toast";
import { useAuthStore } from "../store/authStore";
import { authAPI, citoyenAPI, fokontanyAPI } from "../services/api";

/* ─── Styles ──────────────────────────────────────────────────────── */
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;500;600&family=Inter:wght@300;400;500&display=swap');

  @keyframes cy-fadeUp  { from{opacity:0;transform:translateY(18px)} to{opacity:1;transform:translateY(0)} }
  @keyframes cy-fadeIn  { from{opacity:0} to{opacity:1} }
  @keyframes cy-shimmer { 0%{background-position:-200% center} 100%{background-position:200% center} }
  @keyframes cy-spin    { to{transform:rotate(360deg)} }
  @keyframes cy-float   { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-5px)} }
  @keyframes cy-row-in  { from{opacity:0;transform:translateX(-10px)} to{opacity:1;transform:translateX(0)} }
  @keyframes cy-badge   { 0%{transform:scale(.7)} 60%{transform:scale(1.1)} 100%{transform:scale(1)} }
  @keyframes cy-overlay { from{opacity:0} to{opacity:1} }
  @keyframes cy-modal   { from{opacity:0;transform:translateY(18px) scale(.97)} to{opacity:1;transform:translateY(0) scale(1)} }
  @keyframes cy-pulse   { 0%,100%{box-shadow:0 0 0 0 rgba(201,168,76,.35)} 50%{box-shadow:0 0 0 8px rgba(201,168,76,0)} }
  @keyframes cy-del-shake { 0%,100%{transform:translateX(0)} 25%{transform:translateX(-4px)} 75%{transform:translateX(4px)} }
  @keyframes cy-search-glow { 0%,100%{box-shadow:0 0 0 0 rgba(201,168,76,0)} 50%{box-shadow:0 0 0 4px rgba(201,168,76,.08)} }

  /* ── Page wrapper ── */
  .cy-page { font-family:'Inter',sans-serif; animation:cy-fadeIn .4s ease; }

  /* ── Header ── */
  .cy-header {
    display:flex;align-items:flex-start;justify-content:space-between;gap:16px;
    margin-bottom:2rem;
    animation:cy-fadeUp .5s ease both;
  }
  .cy-title {
    font-family:'Cinzel',serif;font-size:26px;font-weight:500;
    color:#e8d59e;letter-spacing:.04em;margin-bottom:4px;
  }
  .cy-subtitle { font-size:13px;color:rgba(201,168,76,.45);letter-spacing:.04em; }

  /* ── Buttons ── */
  .cy-btn-primary {
    position:relative;overflow:hidden;
    display:flex;align-items:center;gap:8px;
    padding:10px 18px;border-radius:11px;border:none;
    background:linear-gradient(135deg,#c9a84c 0%,#9e7222 100%);
    color:#0d0a04;font-size:13px;font-weight:500;
    font-family:'Inter',sans-serif;cursor:pointer;white-space:nowrap;
    transition:transform .15s,filter .2s;
  }
  .cy-btn-primary::after {
    content:'';position:absolute;inset:0;
    background:linear-gradient(90deg,transparent,rgba(255,255,255,.22),transparent);
    background-size:200% 100%;
    animation:cy-shimmer 2.5s 1s linear infinite;
  }
  .cy-btn-primary:hover{filter:brightness(1.12);transform:translateY(-1px);}
  .cy-btn-primary:active{transform:scale(.98);}

  .cy-btn-icon {
    width:30px;height:30px;border-radius:8px;border:none;cursor:pointer;
    display:flex;align-items:center;justify-content:center;
    transition:background .2s,transform .15s,filter .2s;
    font-family:'Inter',sans-serif;
  }
  .cy-btn-edit {
    background:rgba(201,168,76,.08);color:rgba(201,168,76,.6);
    border:.5px solid rgba(201,168,76,.15);
  }
  .cy-btn-edit:hover{background:rgba(201,168,76,.18);color:#e8d59e;transform:scale(1.08);}
  .cy-btn-delete {
    background:rgba(248,113,113,.08);color:rgba(248,113,113,.6);
    border:.5px solid rgba(248,113,113,.15);
  }
  .cy-btn-delete:hover{background:rgba(248,113,113,.18);color:#f87171;animation:cy-del-shake .3s ease;}

  /* ── Search bar ── */
  .cy-search {
    display:flex;align-items:center;gap:10px;
    padding:11px 16px;
    background:rgba(12,9,3,.75);
    border:.5px solid rgba(201,168,76,.14);
    border-radius:13px;
    margin-bottom:1.5rem;
    backdrop-filter:blur(10px);
    transition:border-color .25s,box-shadow .25s;
    animation:cy-fadeUp .5s .1s ease both;
  }
  .cy-search:focus-within {
    border-color:rgba(201,168,76,.4);
    animation:cy-search-glow 1.5s ease infinite;
  }
  .cy-search-icon{color:rgba(201,168,76,.35);flex-shrink:0;}
  .cy-search input {
    flex:1;background:none;border:none;outline:none;
    color:#e8d59e;font-size:13px;font-family:'Inter',sans-serif;
  }
  .cy-search input::placeholder{color:rgba(201,168,76,.22);}
  .cy-search-count {
    font-size:11px;color:rgba(201,168,76,.3);
    white-space:nowrap;letter-spacing:.04em;
  }

  /* ── Table wrapper ── */
  .cy-table-wrap {
    background:rgba(12,9,3,.75);
    border:.5px solid rgba(201,168,76,.14);
    border-radius:16px;
    overflow:hidden;
    backdrop-filter:blur(10px);
    animation:cy-fadeUp .5s .18s ease both;
  }

  table.cy-table { width:100%;border-collapse:collapse; }

  table.cy-table thead tr {
    background:rgba(201,168,76,.06);
    border-bottom:.5px solid rgba(201,168,76,.12);
  }
  table.cy-table th {
    padding:12px 16px;
    text-align:left;
    font-size:10.5px;font-weight:500;letter-spacing:.1em;
    text-transform:uppercase;color:rgba(201,168,76,.5);
    white-space:nowrap;
  }

  table.cy-table tbody tr {
    border-bottom:.5px solid rgba(201,168,76,.06);
    transition:background .18s;
    animation:cy-row-in .35s ease both;
  }
  table.cy-table tbody tr:last-child{border-bottom:none;}
  table.cy-table tbody tr:hover{background:rgba(201,168,76,.04);}

  table.cy-table td {
    padding:13px 16px;
    font-size:13px;color:rgba(201,168,76,.65);
    vertical-align:middle;
  }

  /* ── Avatar ── */
  .cy-avatar {
    width:34px;height:34px;border-radius:50%;flex-shrink:0;
    background:linear-gradient(135deg,#c9a84c,#7a5010);
    display:flex;align-items:center;justify-content:center;
    font-family:'Cinzel',serif;font-size:11px;font-weight:600;
    color:#0d0a04;letter-spacing:.5px;
    position:relative;
  }
  .cy-avatar-ring {
    position:absolute;inset:-2px;border-radius:50%;
    background:conic-gradient(rgba(201,168,76,.5) 0deg,transparent 200deg,rgba(201,168,76,.15) 360deg);
    z-index:-1;
  }
  .cy-name {font-size:13px;font-weight:500;color:#e8d59e;}
  .cy-cin-mono {font-family:'Courier New',monospace;font-size:12px;letter-spacing:.06em;}

  /* ── Badges ── */
  .cy-badge {
    display:inline-flex;align-items:center;gap:5px;
    padding:3px 9px;border-radius:6px;
    font-size:11px;font-weight:500;letter-spacing:.03em;
    animation:cy-badge .3s ease;
  }
  .cy-badge-dot{width:5px;height:5px;border-radius:50%;}
  .cy-badge--gold   {background:rgba(201,168,76,.1);color:rgba(201,168,76,.85);}
  .cy-badge--gold   .cy-badge-dot{background:#c9a84c;}
  .cy-badge--green  {background:rgba(74,222,128,.1);color:rgba(74,222,128,.85);}
  .cy-badge--green  .cy-badge-dot{background:#4ade80;}
  .cy-badge--red    {background:rgba(248,113,113,.1);color:rgba(248,113,113,.8);}
  .cy-badge--red    .cy-badge-dot{background:#f87171;}

  /* ── Empty / Loading ── */
  .cy-empty {
    display:flex;flex-direction:column;align-items:center;
    justify-content:center;gap:12px;padding:4rem 2rem;
  }
  .cy-empty-icon {
    width:64px;height:64px;border-radius:50%;
    background:rgba(201,168,76,.07);
    display:flex;align-items:center;justify-content:center;
    color:rgba(201,168,76,.3);
    animation:cy-float 3s ease-in-out infinite;
  }
  .cy-empty-text{font-size:13px;color:rgba(201,168,76,.3);letter-spacing:.04em;}
  .cy-spinner{
    width:32px;height:32px;border-radius:50%;
    border:2px solid rgba(201,168,76,.1);border-top-color:#c9a84c;
    animation:cy-spin .8s linear infinite;
  }

  /* ── Modal ── */
  .cy-overlay {
    position:fixed;inset:0;z-index:300;
    background:rgba(4,3,1,.78);backdrop-filter:blur(8px);
    display:flex;align-items:center;justify-content:center;padding:1rem;
    animation:cy-overlay .25s ease;
  }
  .cy-modal {
    width:100%;max-width:500px;
    background:rgba(10,7,2,.96);
    border:.5px solid rgba(201,168,76,.22);
    border-radius:20px;padding:2rem;position:relative;
    animation:cy-modal .35s cubic-bezier(.22,1,.36,1);
    max-height:90vh;overflow-y:auto;scrollbar-width:none;
  }
  .cy-modal::-webkit-scrollbar{display:none;}
  .cy-modal::before {
    content:'';position:absolute;top:0;left:12%;right:12%;height:1px;
    background:linear-gradient(90deg,transparent,rgba(201,168,76,.55),transparent);
  }
  .cy-modal-header {
    display:flex;align-items:center;justify-content:space-between;
    margin-bottom:1.5rem;
  }
  .cy-modal-title {
    font-family:'Cinzel',serif;font-size:18px;font-weight:500;
    color:#e8d59e;letter-spacing:.04em;
  }
  .cy-btn-close {
    width:30px;height:30px;border-radius:8px;border:none;
    background:rgba(201,168,76,.08);color:rgba(201,168,76,.5);
    display:flex;align-items:center;justify-content:center;
    cursor:pointer;transition:background .2s,color .2s;
  }
  .cy-btn-close:hover{background:rgba(201,168,76,.16);color:#e8d59e;}

  /* ── Form ── */
  .cy-form-row{display:grid;grid-template-columns:1fr 1fr;gap:12px;}
  .cy-form-group{display:flex;flex-direction:column;gap:6px;margin-bottom:.9rem;}
  .cy-form-label{font-size:11px;font-weight:500;letter-spacing:.09em;text-transform:uppercase;color:rgba(201,168,76,.55);}
  .cy-form-input,.cy-form-select {
    background:rgba(255,255,255,.035);
    border:.5px solid rgba(201,168,76,.18);
    border-radius:10px;height:42px;
    color:#e8d59e;font-size:13px;font-family:'Inter',sans-serif;
    padding:0 13px;outline:none;
    transition:border-color .2s,box-shadow .2s;
  }
  .cy-form-input::placeholder{color:rgba(201,168,76,.2);}
  .cy-form-input:focus,.cy-form-select:focus {
    border-color:rgba(201,168,76,.5);
    box-shadow:0 0 0 3px rgba(201,168,76,.07);
  }
  .cy-form-select option{background:#0d0a04;color:#e8d59e;}
  .cy-form-input[type="date"]::-webkit-calendar-picker-indicator{filter:invert(.5) sepia(1) hue-rotate(5deg);}

  .cy-modal-footer{display:flex;gap:10px;justify-content:flex-end;margin-top:.5rem;}
  .cy-btn-cancel {
    padding:9px 16px;border-radius:9px;
    border:.5px solid rgba(201,168,76,.2);
    background:transparent;color:rgba(201,168,76,.5);
    font-size:13px;font-family:'Inter',sans-serif;cursor:pointer;
    transition:background .2s,color .2s;
  }
  .cy-btn-cancel:hover{background:rgba(201,168,76,.07);color:#e8d59e;}

  /* ── Confirm dialog ── */
  .cy-confirm {
    position:fixed;inset:0;z-index:400;
    background:rgba(4,3,1,.82);backdrop-filter:blur(8px);
    display:flex;align-items:center;justify-content:center;padding:1rem;
    animation:cy-overlay .2s ease;
  }
  .cy-confirm-box {
    width:100%;max-width:340px;
    background:rgba(10,7,2,.97);
    border:.5px solid rgba(248,113,113,.25);
    border-radius:16px;padding:1.75rem;
    animation:cy-modal .3s cubic-bezier(.22,1,.36,1);
    text-align:center;
  }
  .cy-confirm-icon {
    width:48px;height:48px;border-radius:50%;
    background:rgba(248,113,113,.1);
    display:flex;align-items:center;justify-content:center;
    margin:0 auto 1rem;color:rgba(248,113,113,.7);
  }
  .cy-confirm-title{font-family:'Cinzel',serif;font-size:16px;color:#e8d59e;margin-bottom:8px;}
  .cy-confirm-sub{font-size:12.5px;color:rgba(201,168,76,.4);margin-bottom:1.5rem;line-height:1.5;}
  .cy-confirm-btns{display:flex;gap:10px;justify-content:center;}
  .cy-btn-danger {
    padding:9px 20px;border-radius:9px;border:none;cursor:pointer;
    background:rgba(248,113,113,.15);color:#f87171;
    border:.5px solid rgba(248,113,113,.25);
    font-size:13px;font-family:'Inter',sans-serif;
    transition:background .2s,filter .2s;
  }
  .cy-btn-danger:hover{background:rgba(248,113,113,.25);filter:brightness(1.1);}
`;

function injectStyles() {
  if (document.getElementById("vf-citoyens-styles")) return;
  const el = document.createElement("style");
  el.id = "vf-citoyens-styles";
  el.textContent = CSS;
  document.head.appendChild(el);
}

/* ─── Badge statut ───────────────────────────────────────────────── */
const BADGE = {
  EnAttente: { cls: "cy-badge--gold", label: "En attente" },
  Valide: { cls: "cy-badge--green", label: "Validé" },
  Rejete: { cls: "cy-badge--red", label: "Rejeté" },
};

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
    <div className="cy-overlay" onClick={onClose}>
      <div className="cy-modal" onClick={(e) => e.stopPropagation()}>
        <div className="cy-modal-header">
          <h2 className="cy-modal-title">{title}</h2>
          <button className="cy-btn-close" onClick={onClose}>
            <X size={14} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* ─── Confirm dialog ─────────────────────────────────────────────── */
function Confirm({ open, onConfirm, onCancel }) {
  if (!open) return null;
  return (
    <div className="cy-confirm">
      <div className="cy-confirm-box">
        <div className="cy-confirm-icon">
          <Trash2 size={20} />
        </div>
        <div className="cy-confirm-title">Supprimer ce citoyen ?</div>
        <div className="cy-confirm-sub">
          Cette action est irréversible.
          <br />
          Le citoyen sera définitivement supprimé.
        </div>
        <div className="cy-confirm-btns">
          <button className="cy-btn-cancel" onClick={onCancel}>
            Annuler
          </button>
          <button className="cy-btn-danger" onClick={onConfirm}>
            <Trash2 size={13} style={{ marginRight: 5 }} />
            Supprimer
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── Page ───────────────────────────────────────────────────────── */
export default function Citoyens() {
  const [citoyens, setCitoyens] = useState([]);
  const [fokontanys, setFokontanys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [confirmId, setConfirmId] = useState(null);
  const authRole = useAuthStore((state) => state.role);
  const [availableUsers, setAvailableUsers] = useState([]);
  const [form, setForm] = useState({
    nom: "",
    prenom: "",
    dateNaissance: "",
    numCIN: "",
    fokontanyId: "",
    utilisateurId: "",
  });

  useEffect(() => {
    injectStyles();
  }, []);

  const load = () => {
    setLoading(true);
    Promise.all([citoyenAPI.getAll(), fokontanyAPI.getAll()])
      .then(async ([c, f]) => {
        setCitoyens(c.data);
        setFokontanys(f.data);

        if (authRole === "Admin" || authRole === "Agent") {
          try {
            const users = await authAPI.getEligibleUsers();
            setAvailableUsers(users.data);
          } catch {
            toast.error("Impossible de charger les utilisateurs disponibles.");
          }
        }
      })
      .catch(() => toast.error("Erreur chargement"))
      .finally(() => setLoading(false));
  };
  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditItem(null);
    setForm({
      nom: "",
      prenom: "",
      dateNaissance: "",
      numCIN: "",
      fokontanyId: fokontanys[0]?.id || "",
      utilisateurId: availableUsers[0]?.id || "",
    });
    setModalOpen(true);
  };

  const openEdit = (c) => {
    setEditItem(c);
    setForm({
      nom: c.nom,
      prenom: c.prenom,
      dateNaissance: c.dateNaissance?.split("T")[0] || "",
      numCIN: c.numCIN || "",
      fokontanyId: fokontanys.find((f) => f.nom === c.fokontanyNom)?.id || "",
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editItem) {
        await citoyenAPI.update(editItem.id, {
          nom: form.nom,
          prenom: form.prenom,
          numCIN: form.numCIN,
          fokontanyId: Number(form.fokontanyId),
        });
        toast.success("Citoyen mis à jour");
      } else {
        await citoyenAPI.create({
          nom: form.nom,
          prenom: form.prenom,
          dateNaissance: form.dateNaissance + "T00:00:00",
          numCIN: form.numCIN || null,
          fokontanyId: Number(form.fokontanyId),
          utilisateurId:
            authRole === "Admin" || authRole === "Agent"
              ? Number(form.utilisateurId)
              : undefined,
        });
        toast.success("Citoyen créé");
      }
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Erreur");
    }
  };

  const handleDelete = async () => {
    try {
      await citoyenAPI.delete(confirmId);
      toast.success("Citoyen supprimé");
      setConfirmId(null);
      load();
    } catch {
      toast.error("Erreur suppression");
    }
  };

  const filtered = citoyens.filter((c) =>
    `${c.nom} ${c.prenom} ${c.numCIN || ""}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  return (
    <div className="cy-page">
      {/* Header */}
      <div className="cy-header">
        <div>
          <h1 className="cy-title">Citoyens</h1>
          <p className="cy-subtitle">
            {citoyens.length} citoyen{citoyens.length !== 1 ? "s" : ""}{" "}
            enregistré{citoyens.length !== 1 ? "s" : ""}
          </p>
        </div>
        <button className="cy-btn-primary" onClick={openCreate}>
          <Plus size={15} /> Nouveau citoyen
        </button>
      </div>

      {/* Search */}
      <div className="cy-search">
        <Search size={15} className="cy-search-icon" />
        <input
          placeholder="Rechercher par nom, prénom ou CIN…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {search && (
          <span className="cy-search-count">
            {filtered.length} résultat{filtered.length !== 1 ? "s" : ""}
          </span>
        )}
      </div>

      {/* Table */}
      <div className="cy-table-wrap">
        <table className="cy-table">
          <thead>
            <tr>
              <th>Nom complet</th>
              <th>Date naissance</th>
              <th>Numéro CIN</th>
              <th>Statut CIN</th>
              <th>Fokontany</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6}>
                  <div className="cy-empty">
                    <div className="cy-spinner" />
                  </div>
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={6}>
                  <div className="cy-empty">
                    <div className="cy-empty-icon">
                      <UserCheck size={28} />
                    </div>
                    <p className="cy-empty-text">
                      {search
                        ? "Aucun résultat pour cette recherche"
                        : "Aucun citoyen enregistré"}
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              filtered.map((c, i) => {
                const badge = BADGE[c.statutCIN] || BADGE.EnAttente;
                return (
                  <tr key={c.id} style={{ animationDelay: `${i * 0.04}s` }}>
                    {/* Nom */}
                    <td>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 10,
                        }}
                      >
                        <div style={{ position: "relative", flexShrink: 0 }}>
                          <div className="cy-avatar-ring" />
                          <div className="cy-avatar">
                            {c.prenom?.[0]}
                            {c.nom?.[0]}
                          </div>
                        </div>
                        <span className="cy-name">
                          {c.prenom} {c.nom}
                        </span>
                      </div>
                    </td>
                    {/* Date */}
                    <td>
                      {c.dateNaissance ? (
                        new Date(c.dateNaissance).toLocaleDateString("fr-FR")
                      ) : (
                        <span style={{ color: "rgba(201,168,76,.25)" }}>—</span>
                      )}
                    </td>
                    {/* CIN */}
                    <td>
                      {c.numCIN ? (
                        <span className="cy-cin-mono">{c.numCIN}</span>
                      ) : (
                        <span
                          style={{
                            color: "rgba(201,168,76,.25)",
                            fontStyle: "italic",
                            fontSize: 12,
                          }}
                        >
                          Non renseigné
                        </span>
                      )}
                    </td>
                    {/* Statut */}
                    <td>
                      <span className={`cy-badge ${badge.cls}`}>
                        <span className="cy-badge-dot" />
                        {badge.label}
                      </span>
                    </td>
                    {/* Fokontany */}
                    <td style={{ color: "rgba(201,168,76,.5)", fontSize: 12 }}>
                      {c.fokontanyNom}
                    </td>
                    {/* Actions */}
                    <td>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button
                          className="cy-btn-icon cy-btn-edit"
                          onClick={() => openEdit(c)}
                          title="Modifier"
                        >
                          <Edit2 size={13} />
                        </button>
                        <button
                          className="cy-btn-icon cy-btn-delete"
                          onClick={() => setConfirmId(c.id)}
                          title="Supprimer"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Modal create/edit */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editItem ? "Modifier le citoyen" : "Nouveau citoyen"}
      >
        <form onSubmit={handleSubmit}>
          <div className="cy-form-row">
            <div className="cy-form-group">
              <label className="cy-form-label">Prénom</label>
              <input
                className="cy-form-input"
                required
                placeholder="Jean"
                value={form.prenom}
                onChange={(e) =>
                  setForm((p) => ({ ...p, prenom: e.target.value }))
                }
              />
            </div>
            <div className="cy-form-group">
              <label className="cy-form-label">Nom</label>
              <input
                className="cy-form-input"
                required
                placeholder="Rakoto"
                value={form.nom}
                onChange={(e) =>
                  setForm((p) => ({ ...p, nom: e.target.value }))
                }
              />
            </div>
          </div>

          {!editItem && (
            <div className="cy-form-group">
              <label className="cy-form-label">Date de naissance</label>
              <input
                className="cy-form-input"
                type="date"
                required
                value={form.dateNaissance}
                onChange={(e) =>
                  setForm((p) => ({ ...p, dateNaissance: e.target.value }))
                }
              />
            </div>
          )}

          <div className="cy-form-group">
            <label className="cy-form-label">Numéro CIN (optionnel)</label>
            <input
              className="cy-form-input"
              placeholder="XXX XXX XXX XXX"
              value={form.numCIN}
              onChange={(e) =>
                setForm((p) => ({ ...p, numCIN: e.target.value }))
              }
            />
          </div>

          <div className="cy-form-group">
            <label className="cy-form-label">Fokontany</label>
            <select
              className="cy-form-select"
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

          {(authRole === "Admin" || authRole === "Agent") && (
            <div className="cy-form-group">
              <label className="cy-form-label">Compte utilisateur</label>
              <select
                className="cy-form-select"
                required
                value={form.utilisateurId}
                onChange={(e) =>
                  setForm((p) => ({ ...p, utilisateurId: e.target.value }))
                }
              >
                <option value="">— Choisir un utilisateur —</option>
                {availableUsers.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.email}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="cy-modal-footer">
            <button
              type="button"
              className="cy-btn-cancel"
              onClick={() => setModalOpen(false)}
            >
              Annuler
            </button>
            <button type="submit" className="cy-btn-primary">
              {editItem ? (
                <>
                  <Edit2 size={13} /> Mettre à jour
                </>
              ) : (
                <>
                  <Plus size={13} /> Créer
                </>
              )}
            </button>
          </div>
        </form>
      </Modal>

      {/* Confirm delete */}
      <Confirm
        open={!!confirmId}
        onConfirm={handleDelete}
        onCancel={() => setConfirmId(null)}
      />
    </div>
  );
}

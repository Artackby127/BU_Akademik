import { useCallback, useEffect, useState } from "react";
import {
  Award,
  BookOpen,
  Calendar,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  FolderKanban,
  GraduationCap,
  KeyRound,
  Layers,
  LayoutDashboard,
  Lightbulb,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  UserCog,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import ActivityCard from "../components/ActivityCard";
import Pagination from "../components/Pagination";
import { ACTIVITY_CATEGORIES, CATEGORY_MAP } from "../config/activitySchemas";
import { useAuth } from "../context/AuthContext";

const CATEGORY_ICONS = {
  publications: BookOpen,
  projects: FolderKanban,
  theses: GraduationCap,
  patents: Lightbulb,
  awards: Award,
  courses: Calendar,
  events: Users,
  memberships: Layers,
};

const GROUP_ROLES = ["Grup Lideri", "Eş Lider", "Araştırmacı", "Danışman"];

function ActivityFormModal({ category, initialItem, groups, onClose, onSaved }) {
  const schema = CATEGORY_MAP[category];
  const [formData, setFormData] = useState(() => {
    const base = {};
    schema.fields.forEach((f) => {
      if (initialItem && initialItem[f.name] !== undefined && initialItem[f.name] !== null) {
        base[f.name] = initialItem[f.name];
      } else if (f.defaultValue !== undefined) {
        base[f.name] = f.defaultValue;
      } else {
        base[f.name] = "";
      }
    });
    return base;
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field.name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    const payload = { ...formData };
    schema.fields.forEach((f) => {
      if ((f.type === "date" || f.type === "number" || f.type === "group_select") && payload[f.name] === "") {
        payload[f.name] = null;
      }
    });

    try {
      if (initialItem?.id) {
        await api.updateActivity(schema.endpoint, initialItem.id, payload);
      } else {
        await api.createActivity(schema.endpoint, payload);
      }
      onSaved();
    } catch (err) {
      setError(err.message || "Kayıt sırasında hata oluştu.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
          <h2 style={{ fontSize: "1.25rem", color: "var(--navy-950)" }}>
            {initialItem?.id ? `${schema.singular} Düzenle` : `Yeni ${schema.singular} Ekle`}
          </h2>
          <button type="button" className="btn btn-outline btn-sm" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="form-grid">
          {schema.fields.map((field) => {
            if (field.type === "checkbox") {
              return (
                <div className="form-group full" key={field.name}>
                  <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.9rem", cursor: "pointer" }}>
                    <input
                      type="checkbox"
                      checked={Boolean(formData[field.name])}
                      onChange={(e) => handleChange(field, e.target.checked)}
                    />
                    {field.label}
                  </label>
                </div>
              );
            }

            if (field.type === "select") {
              return (
                <div className={`form-group ${field.full ? "full" : ""}`} key={field.name}>
                  <label className="form-label">{field.label}</label>
                  <select
                    className="form-control"
                    value={formData[field.name] ?? ""}
                    onChange={(e) => handleChange(field, e.target.value)}
                  >
                    {field.options.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              );
            }

            if (field.type === "group_select") {
              return (
                <div className={`form-group ${field.full ? "full" : ""}`} key={field.name}>
                  <label className="form-label">{field.label}</label>
                  <select
                    className="form-control"
                    value={formData[field.name] ?? ""}
                    onChange={(e) => handleChange(field, e.target.value ? Number(e.target.value) : "")}
                  >
                    <option value="">Bağlı Grup Yok</option>
                    {groups.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.short_code ? `${g.short_code} - ` : ""}
                        {g.name}
                      </option>
                    ))}
                  </select>
                </div>
              );
            }

            if (field.type === "textarea") {
              return (
                <div className="form-group full" key={field.name}>
                  <label className="form-label">{field.label}</label>
                  <textarea
                    className="form-control"
                    value={formData[field.name] ?? ""}
                    onChange={(e) => handleChange(field, e.target.value)}
                  />
                </div>
              );
            }

            return (
              <div className={`form-group ${field.full ? "full" : ""}`} key={field.name}>
                <label className="form-label">
                  {field.label} {field.required ? "*" : ""}
                </label>
                <input
                  type={field.type}
                  className="form-control"
                  required={field.required}
                  value={formData[field.name] ?? ""}
                  onChange={(e) => handleChange(field, e.target.value)}
                />
              </div>
            );
          })}

          <div
            className="form-group full"
            style={{ display: "flex", flexDirection: "row", justifyContent: "flex-end", gap: 10, marginTop: 8 }}
          >
            <button type="button" className="btn btn-outline" onClick={onClose}>
              İptal
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? "Kaydediliyor..." : "Kaydet"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function GroupManageModal({ groupSlug, allResearchers, onClose, onUpdated }) {
  const [group, setGroup] = useState(null);
  const [editForm, setEditForm] = useState(null);
  const [selectedResearcherId, setSelectedResearcherId] = useState("");
  const [memberRole, setMemberRole] = useState("Araştırmacı");
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [loading, setLoading] = useState(true);

  const loadDetail = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.getGroup(groupSlug);
      setGroup(data);
      setEditForm({
        name: data.name || "",
        short_code: data.short_code || "",
        department: data.department || "",
        description: data.description || "",
        research_topics: data.research_topics || "",
        founded_year: data.founded_year || 2026,
        contact_email: data.contact_email || "",
      });
    } finally {
      setLoading(false);
    }
  }, [groupSlug]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  const handleSaveGroup = async (e) => {
    e.preventDefault();
    setMsg({ type: "", text: "" });
    try {
      await api.updateGroup(groupSlug, editForm);
      setMsg({ type: "success", text: "Grup bilgileri güncellendi." });
      await loadDetail();
      onUpdated();
    } catch (err) {
      setMsg({ type: "error", text: err.message });
    }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!selectedResearcherId) return;
    setMsg({ type: "", text: "" });
    try {
      await api.addGroupMember(groupSlug, {
        researcher_id: Number(selectedResearcherId),
        role: memberRole,
      });
      setSelectedResearcherId("");
      setMsg({ type: "success", text: "Üye gruba eklendi / güncellendi." });
      await loadDetail();
      onUpdated();
    } catch (err) {
      setMsg({ type: "error", text: err.message });
    }
  };

  const handleRemoveMember = async (researcherId) => {
    setMsg({ type: "", text: "" });
    try {
      await api.removeGroupMember(groupSlug, researcherId);
      setMsg({ type: "success", text: "Üye gruptan çıkarıldı." });
      await loadDetail();
      onUpdated();
    } catch (err) {
      setMsg({ type: "error", text: err.message });
    }
  };

  const handleDeleteGroup = async () => {
    if (!window.confirm("Bu araştırma grubunu silmek istediğinize emin misiniz?")) return;
    try {
      await api.deleteGroup(groupSlug);
      onUpdated();
      onClose();
    } catch (err) {
      setMsg({ type: "error", text: err.message });
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <h2 style={{ fontSize: "1.25rem", color: "var(--navy-950)" }}>
            Araştırma Grubu Yönetimi
          </h2>
          <button type="button" className="btn btn-outline btn-sm" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        {msg.text && (
          <div className={`alert ${msg.type === "error" ? "alert-error" : "alert-success"}`}>{msg.text}</div>
        )}

        {loading || !editForm ? (
          <div className="empty-state">Grup detayları yükleniyor...</div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
            {/* Üye Yönetimi */}
            <div style={{ border: "1px solid var(--border)", borderRadius: 10, padding: 16 }}>
              <h3 style={{ fontSize: "1.02rem", marginBottom: 10 }}>Grup Üyeleri ({group.members?.length || 0})</h3>
              <form
                onSubmit={handleAddMember}
                style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}
              >
                <select
                  className="form-control"
                  style={{ flex: 2, minWidth: 180 }}
                  value={selectedResearcherId}
                  onChange={(e) => setSelectedResearcherId(e.target.value)}
                  required
                >
                  <option value="">Akademisyen seçin...</option>
                  {allResearchers.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.profile?.title ? `${r.profile.title} ` : ""}
                      {r.full_name} ({r.profile?.department})
                    </option>
                  ))}
                </select>
                <select
                  className="form-control"
                  style={{ flex: 1, minWidth: 140 }}
                  value={memberRole}
                  onChange={(e) => setMemberRole(e.target.value)}
                >
                  {GROUP_ROLES.map((role) => (
                    <option key={role} value={role}>
                      {role}
                    </option>
                  ))}
                </select>
                <button type="submit" className="btn btn-primary btn-sm">
                  <UserPlus size={14} />
                  Üye Ekle
                </button>
              </form>

              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {(group.members || []).map((m) => (
                  <div
                    key={m.id}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "8px 12px",
                      background: "var(--bg-subtle)",
                      borderRadius: 8,
                    }}
                  >
                    <div>
                      <strong>
                        {m.title ? `${m.title} ` : ""}
                        {m.full_name}
                      </strong>{" "}
                      <span className="badge badge-teal" style={{ marginLeft: 6 }}>
                        {m.role}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => handleRemoveMember(m.researcher_id)}
                    >
                      <Trash2 size={13} />
                      Çıkar
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Grup Bilgileri Güncelleme */}
            <form onSubmit={handleSaveGroup} className="form-grid">
              <div className="form-group">
                <label className="form-label">Grup Adı *</label>
                <input
                  className="form-control"
                  required
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Kısa Kod</label>
                <input
                  className="form-control"
                  value={editForm.short_code}
                  onChange={(e) => setEditForm({ ...editForm, short_code: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Bölüm</label>
                <input
                  className="form-control"
                  value={editForm.department}
                  onChange={(e) => setEditForm({ ...editForm, department: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">İletişim E-postası</label>
                <input
                  type="email"
                  className="form-control"
                  value={editForm.contact_email}
                  onChange={(e) => setEditForm({ ...editForm, contact_email: e.target.value })}
                />
              </div>
              <div className="form-group full">
                <label className="form-label">Odak Alanları</label>
                <input
                  className="form-control"
                  value={editForm.research_topics}
                  onChange={(e) => setEditForm({ ...editForm, research_topics: e.target.value })}
                />
              </div>
              <div className="form-group full">
                <label className="form-label">Açıklama *</label>
                <textarea
                  className="form-control"
                  required
                  value={editForm.description}
                  onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                />
              </div>
              <div
                className="form-group full"
                style={{ display: "flex", flexDirection: "row", justifyContent: "space-between", gap: 10 }}
              >
                <button type="button" className="btn btn-danger btn-sm" onClick={handleDeleteGroup}>
                  <Trash2 size={14} />
                  Grubu Sil
                </button>
                <button type="submit" className="btn btn-primary">
                  Grup Bilgilerini Kaydet
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { user, refreshUser } = useAuth();
  const isAdmin = Boolean(user?.is_staff || user?.role === "admin");

  const [activeSection, setActiveSection] = useState("overview");
  const [summary, setSummary] = useState(null);
  const [groups, setGroups] = useState([]);
  const [allResearchers, setAllResearchers] = useState([]);
  const [items, setItems] = useState([]);
  const [itemsCount, setItemsCount] = useState(0);
  const [itemsPage, setItemsPage] = useState(1);
  const [itemSearch, setItemSearch] = useState("");
  const [loadingItems, setLoadingItems] = useState(false);
  const [modalState, setModalState] = useState(null);
  const [managingGroupSlug, setManagingGroupSlug] = useState(null);

  // Admin users state
  const [adminUsers, setAdminUsers] = useState([]);
  const [adminUsersCount, setAdminUsersCount] = useState(0);
  const [adminUsersPage, setAdminUsersPage] = useState(1);
  const [adminMsg, setAdminMsg] = useState({ type: "", text: "" });

  // Admin verification queue state
  const [verifyQueue, setVerifyQueue] = useState([]);
  const [verifyStatusFilter, setVerifyStatusFilter] = useState("Beyan Edildi");
  const [verifyCategoryFilter, setVerifyCategoryFilter] = useState("all");
  const [verifyMsg, setVerifyMsg] = useState({ type: "", text: "" });
  const [loadingVerify, setLoadingVerify] = useState(false);

  // Profile form state
  const [profileForm, setProfileForm] = useState(null);
  const [profileMsg, setProfileMsg] = useState({ type: "", text: "" });
  const [pwForm, setPwForm] = useState({ current_password: "", new_password: "" });
  const [pwMsg, setPwMsg] = useState({ type: "", text: "" });

  // Group creation state
  const [newGroup, setNewGroup] = useState({
    name: "",
    short_code: "",
    department: "Yazılım Mühendisliği",
    description: "",
    research_topics: "",
    founded_year: 2026,
  });
  const [groupMsg, setGroupMsg] = useState({ type: "", text: "" });

  const loadSummary = useCallback(async () => {
    const [sumData, grpData, resData] = await Promise.all([
      api.getDashboardSummary(),
      api.getGroups(),
      api.getResearchers(),
    ]);
    setSummary(sumData);
    setGroups(grpData.results || grpData);
    setAllResearchers(resData.results || resData);
  }, []);

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  useEffect(() => {
    if (user) {
      setProfileForm({
        first_name: user.first_name || "",
        last_name: user.last_name || "",
        email: user.email || "",
        title: user.profile?.title || "",
        department: user.profile?.department || "",
        faculty: user.profile?.faculty || "",
        research_areas: user.profile?.research_areas || "",
        bio: user.profile?.bio || "",
        office_location: user.profile?.office_location || "",
        phone: user.profile?.phone || "",
        orcid_id: user.profile?.orcid_id || "",
        scholar_url: user.profile?.scholar_url || "",
        yoksis_url: user.profile?.yoksis_url || "",
        is_public: user.profile?.is_public ?? true,
      });
    }
  }, [user]);

  const loadCategoryItems = useCallback(async (categoryKey, page = 1, search = "") => {
    const schema = CATEGORY_MAP[categoryKey];
    if (!schema) return;
    setLoadingItems(true);
    try {
      const params = { mine: "true", page };
      if (search.trim()) params.search = search.trim();
      const data = await api.listActivities(schema.endpoint, params);
      setItems(data.results || data);
      setItemsCount(data.count ?? (data.results || data).length);
    } finally {
      setLoadingItems(false);
    }
  }, []);

  const loadAdminUsers = useCallback(async (page = 1) => {
    if (!isAdmin) return;
    const data = await api.getAdminUsers({ page });
    setAdminUsers(data.results || data);
    setAdminUsersCount(data.count ?? (data.results || data).length);
  }, [isAdmin]);

  const loadVerifyQueue = useCallback(async (statusVal = verifyStatusFilter, catVal = verifyCategoryFilter) => {
    if (!isAdmin) return;
    setLoadingVerify(true);
    try {
      const params = {};
      if (statusVal) params.status = statusVal;
      if (catVal && catVal !== "all") params.category = catVal;
      const data = await api.getVerificationQueue(params);
      setVerifyQueue(data.results || []);
    } finally {
      setLoadingVerify(false);
    }
  }, [isAdmin, verifyStatusFilter, verifyCategoryFilter]);

  useEffect(() => {
    if (CATEGORY_MAP[activeSection]) {
      setItemsPage(1);
      setItemSearch("");
      loadCategoryItems(activeSection, 1, "");
    } else if (activeSection === "admin_users") {
      setAdminUsersPage(1);
      loadAdminUsers(1);
    } else if (activeSection === "admin_verify") {
      loadVerifyQueue(verifyStatusFilter, verifyCategoryFilter);
    }
  }, [activeSection, loadCategoryItems, loadAdminUsers, loadVerifyQueue, verifyStatusFilter, verifyCategoryFilter]);

  const handleDelete = async (categoryKey, id) => {
    if (!window.confirm("Bu kaydı silmek istediğinize emin misiniz?")) return;
    const schema = CATEGORY_MAP[categoryKey];
    await api.deleteActivity(schema.endpoint, id);
    await Promise.all([loadCategoryItems(categoryKey, itemsPage, itemSearch), loadSummary()]);
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setProfileMsg({ type: "", text: "" });
    try {
      await api.updateMe({
        first_name: profileForm.first_name,
        last_name: profileForm.last_name,
        email: profileForm.email,
        profile: {
          title: profileForm.title,
          department: profileForm.department,
          faculty: profileForm.faculty,
          research_areas: profileForm.research_areas,
          bio: profileForm.bio,
          office_location: profileForm.office_location,
          phone: profileForm.phone,
          orcid_id: profileForm.orcid_id,
          scholar_url: profileForm.scholar_url,
          yoksis_url: profileForm.yoksis_url,
          is_public: profileForm.is_public,
        },
      });
      await refreshUser();
      setProfileMsg({ type: "success", text: "Profil bilgileriniz güncellendi." });
    } catch (err) {
      setProfileMsg({ type: "error", text: err.message });
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPwMsg({ type: "", text: "" });
    try {
      await api.changePassword(pwForm);
      setPwForm({ current_password: "", new_password: "" });
      setPwMsg({ type: "success", text: "Şifreniz başarıyla değiştirildi." });
    } catch (err) {
      setPwMsg({ type: "error", text: err.message });
    }
  };

  const handleCreateGroup = async (e) => {
    e.preventDefault();
    setGroupMsg({ type: "", text: "" });
    try {
      await api.createGroup(newGroup);
      setNewGroup({
        name: "",
        short_code: "",
        department: "Yazılım Mühendisliği",
        description: "",
        research_topics: "",
        founded_year: 2026,
      });
      await loadSummary();
      setGroupMsg({ type: "success", text: "Araştırma grubu oluşturuldu ve lider olarak atandınız." });
    } catch (err) {
      setGroupMsg({ type: "error", text: err.message });
    }
  };

  const handleUpdateAdminUser = async (targetUserId, patch) => {
    setAdminMsg({ type: "", text: "" });
    try {
      await api.updateAdminUser(targetUserId, patch);
      await loadAdminUsers(adminUsersPage);
      setAdminMsg({ type: "success", text: "Kullanıcı yetki/durumu güncellendi." });
    } catch (err) {
      setAdminMsg({ type: "error", text: err.message });
    }
  };

  const counts = summary?.counts || {};
  const maxYearlyCount = Math.max(1, ...(summary?.yearly_publications || []).map((y) => y.count));

  return (
    <div className="container dashboard-layout">
      {/* Sol Kenar Çubuğu */}
      <aside className="sidebar">
        <div style={{ padding: "8px 10px 14px", borderBottom: "1px solid var(--border)", marginBottom: 8 }}>
          <div style={{ fontSize: "0.78rem", color: "var(--teal-700)", fontWeight: 700 }}>
            {user?.profile?.title || "Akademisyen"}
          </div>
          <div style={{ fontWeight: 700, color: "var(--navy-950)", fontSize: "1rem" }}>{user?.full_name}</div>
          <Link
            to={`/researchers/${user?.id}`}
            style={{
              fontSize: "0.8rem",
              color: "var(--text-light)",
              display: "inline-flex",
              alignItems: "center",
              gap: 4,
              marginTop: 4,
            }}
          >
            Herkese Açık Profilim <ExternalLink size={12} />
          </Link>
        </div>

        <button
          type="button"
          className={`sidebar-item ${activeSection === "overview" ? "active" : ""}`}
          onClick={() => setActiveSection("overview")}
        >
          <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <LayoutDashboard size={16} />
            Özet Kontrol Paneli
          </span>
        </button>

        <div className="sidebar-section">Akademik Faaliyetler (8)</div>
        {ACTIVITY_CATEGORIES.map((cat) => {
          const Icon = CATEGORY_ICONS[cat.key] || BookOpen;
          return (
            <button
              key={cat.key}
              type="button"
              className={`sidebar-item ${activeSection === cat.key ? "active" : ""}`}
              onClick={() => setActiveSection(cat.key)}
            >
              <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Icon size={15} />
                {cat.label}
              </span>
              <span className="badge">{counts[cat.key] ?? 0}</span>
            </button>
          );
        })}

        <div className="sidebar-section">Yönetim & Ayarlar</div>
        <button
          type="button"
          className={`sidebar-item ${activeSection === "groups" ? "active" : ""}`}
          onClick={() => setActiveSection("groups")}
        >
          <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Layers size={15} />
            Araştırma Grupları
          </span>
          <span className="badge">{counts.research_groups ?? 0}</span>
        </button>
        <button
          type="button"
          className={`sidebar-item ${activeSection === "profile" ? "active" : ""}`}
          onClick={() => setActiveSection("profile")}
        >
          <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <UserCog size={15} />
            Profil & Şifre
          </span>
        </button>
        {isAdmin && (
          <>
            <button
              type="button"
              className={`sidebar-item ${activeSection === "admin_verify" ? "active" : ""}`}
              onClick={() => setActiveSection("admin_verify")}
            >
              <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <ShieldCheck size={15} />
                Yönetici: Kayıt Doğrulama
              </span>
            </button>
            <button
              type="button"
              className={`sidebar-item ${activeSection === "admin_users" ? "active" : ""}`}
              onClick={() => setActiveSection("admin_users")}
            >
              <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Users size={15} />
                Yönetici: Kullanıcılar
              </span>
            </button>
          </>
        )}
      </aside>

      {/* Ana İçerik Alanı */}
      <main>
        {activeSection === "overview" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
            <div
              className="card"
              style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 16, alignItems: "center" }}
            >
              <div>
                <h1 style={{ fontSize: "1.5rem", color: "var(--navy-950)" }}>
                  Hoş Geldiniz, {user?.profile?.title} {user?.full_name}
                </h1>
                <p style={{ color: "var(--text-muted)", fontSize: "0.92rem" }}>
                  Toplam <strong>{summary?.total_activities ?? 0}</strong> akademik faaliyet ve{" "}
                  <strong>{summary?.total_citations ?? 0}</strong> atıf kaydınız bulunuyor.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setModalState({ category: "publications", item: null })}
              >
                <Plus size={16} />
                Hızlı Yayın Ekle
              </button>
            </div>

            <div className="grid-4">
              {ACTIVITY_CATEGORIES.map((cat) => (
                <div
                  key={cat.key}
                  className="card card-hover"
                  style={{ cursor: "pointer" }}
                  onClick={() => setActiveSection(cat.key)}
                >
                  <div style={{ fontSize: "0.84rem", color: "var(--text-light)", fontWeight: 600 }}>{cat.label}</div>
                  <div style={{ fontSize: "1.8rem", fontWeight: 700, color: "var(--navy-950)", marginTop: 4 }}>
                    {counts[cat.key] ?? 0}
                  </div>
                </div>
              ))}
            </div>

            {(summary?.yearly_publications || []).length > 0 && (
              <div className="card">
                <h3 style={{ fontSize: "1.05rem", marginBottom: 14 }}>Yıllara Göre Yayın Dağılımı</h3>
                <div style={{ display: "flex", alignItems: "flex-end", gap: 18, height: 140, paddingTop: 16 }}>
                  {summary.yearly_publications.map((yp) => (
                    <div
                      key={yp.year}
                      style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, flex: 1, maxWidth: 80 }}
                    >
                      <span style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--teal-700)" }}>{yp.count}</span>
                      <div
                        style={{
                          width: "100%",
                          height: `${Math.max(18, (yp.count / maxYearlyCount) * 88)}px`,
                          background: "linear-gradient(180deg, var(--primary-light), var(--primary))",
                          borderRadius: "6px 6px 0 0",
                        }}
                      />
                      <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>{yp.year}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {CATEGORY_MAP[activeSection] && (
          <div>
            <div className="section-header">
              <div>
                <h1 className="section-title">{CATEGORY_MAP[activeSection].label}</h1>
                <p className="section-subtitle">{CATEGORY_MAP[activeSection].description}</p>
              </div>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setModalState({ category: activeSection, item: null })}
              >
                <Plus size={16} />
                Yeni {CATEGORY_MAP[activeSection].singular}
              </button>
            </div>

            <form
              className="card"
              onSubmit={(e) => {
                e.preventDefault();
                setItemsPage(1);
                loadCategoryItems(activeSection, 1, itemSearch);
              }}
              style={{ display: "flex", gap: 10, marginBottom: 16, padding: 14 }}
            >
              <input
                type="text"
                className="form-control"
                placeholder={`${CATEGORY_MAP[activeSection].label} içinde ara...`}
                value={itemSearch}
                onChange={(e) => setItemSearch(e.target.value)}
              />
              <button type="submit" className="btn btn-outline btn-sm">
                <Search size={15} />
                Ara
              </button>
            </form>

            {loadingItems ? (
              <div className="empty-state">Kayıtlar yükleniyor...</div>
            ) : items.length === 0 ? (
              <div className="empty-state">
                Bu kriterde {CATEGORY_MAP[activeSection].singular.toLowerCase()} kaydınız bulunmuyor.
              </div>
            ) : (
              <>
                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                  {items.map((item) => (
                    <div key={item.id} style={{ position: "relative" }}>
                      <ActivityCard category={activeSection} item={item} showOwner={false} showVerificationNote={true} />
                      <div style={{ position: "absolute", top: 16, right: 16, display: "flex", gap: 8, alignItems: "center" }}>
                        <span className={`badge ${item.is_public ? "badge-info" : "badge-amber"}`}>
                          {item.is_public ? (
                            <>
                              <Eye size={12} /> Açık
                            </>
                          ) : (
                            <>
                              <EyeOff size={12} /> Taslak
                            </>
                          )}
                        </span>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => setModalState({ category: activeSection, item })}
                        >
                          <Edit3 size={14} />
                          Düzenle
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(activeSection, item.id)}
                        >
                          <Trash2 size={14} />
                          Sil
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                <Pagination
                  count={itemsCount}
                  page={itemsPage}
                  onPageChange={(newPage) => {
                    setItemsPage(newPage);
                    loadCategoryItems(activeSection, newPage, itemSearch);
                  }}
                />
              </>
            )}
          </div>
        )}

        {activeSection === "groups" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
            <div className="card">
              <h2 style={{ fontSize: "1.2rem", marginBottom: 6 }}>Yeni Araştırma Grubu Oluştur</h2>
              <p style={{ fontSize: "0.88rem", color: "var(--text-muted)", marginBottom: 16 }}>
                Bölüm içi laboratuvar veya çalışma grubu tanımlayın. Oluşturduğunuzda grup lideri olarak atanırsınız.
              </p>
              {groupMsg.text && (
                <div className={`alert ${groupMsg.type === "error" ? "alert-error" : "alert-success"}`}>
                  {groupMsg.text}
                </div>
              )}
              <form onSubmit={handleCreateGroup} className="form-grid">
                <div className="form-group">
                  <label className="form-label">Grup Adı *</label>
                  <input
                    className="form-control"
                    required
                    value={newGroup.name}
                    onChange={(e) => setNewGroup({ ...newGroup, name: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Kısa Kod</label>
                  <input
                    className="form-control"
                    placeholder="YZ-LAB"
                    value={newGroup.short_code}
                    onChange={(e) => setNewGroup({ ...newGroup, short_code: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Bölüm</label>
                  <input
                    className="form-control"
                    value={newGroup.department}
                    onChange={(e) => setNewGroup({ ...newGroup, department: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Kuruluş Yılı</label>
                  <input
                    type="number"
                    className="form-control"
                    value={newGroup.founded_year}
                    onChange={(e) => setNewGroup({ ...newGroup, founded_year: Number(e.target.value) })}
                  />
                </div>
                <div className="form-group full">
                  <label className="form-label">Odak Alanları (virgülle ayırın)</label>
                  <input
                    className="form-control"
                    value={newGroup.research_topics}
                    onChange={(e) => setNewGroup({ ...newGroup, research_topics: e.target.value })}
                  />
                </div>
                <div className="form-group full">
                  <label className="form-label">Tanım ve Amaç *</label>
                  <textarea
                    className="form-control"
                    required
                    value={newGroup.description}
                    onChange={(e) => setNewGroup({ ...newGroup, description: e.target.value })}
                  />
                </div>
                <div className="form-group full">
                  <button type="submit" className="btn btn-primary" style={{ alignSelf: "flex-start" }}>
                    <Plus size={16} />
                    Araştırma Grubu Oluştur
                  </button>
                </div>
              </form>
            </div>

            <div className="grid-2">
              {groups.map((grp) => (
                <div key={grp.id} className="card">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span className="badge badge-navy">{grp.short_code || "LAB"}</span>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => setManagingGroupSlug(grp.slug)}
                    >
                      <Edit3 size={14} />
                      Üyeleri & Grubu Yönet
                    </button>
                  </div>
                  <Link to={`/groups/${grp.slug}`}>
                    <h3 style={{ fontSize: "1.08rem", marginTop: 10, color: "var(--navy-950)" }}>{grp.name}</h3>
                  </Link>
                  <p style={{ fontSize: "0.86rem", color: "var(--text-muted)", marginTop: 4 }}>{grp.description}</p>
                  <div style={{ display: "flex", gap: 14, marginTop: 12, fontSize: "0.82rem", color: "var(--teal-700)", fontWeight: 600 }}>
                    <span>{grp.member_count} Üye</span>
                    <span>{grp.publication_count} Yayın</span>
                    <span>{grp.project_count} Proje</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeSection === "profile" && profileForm && (
          <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
            <div className="card">
              <h2 style={{ fontSize: "1.2rem", marginBottom: 16 }}>Akademik Profil ve İletişim Bilgileri</h2>
              {profileMsg.text && (
                <div className={`alert ${profileMsg.type === "error" ? "alert-error" : "alert-success"}`}>
                  {profileMsg.text}
                </div>
              )}
              <form onSubmit={handleProfileSave} className="form-grid">
                <div className="form-group">
                  <label className="form-label">Ad</label>
                  <input
                    className="form-control"
                    value={profileForm.first_name}
                    onChange={(e) => setProfileForm({ ...profileForm, first_name: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Soyad</label>
                  <input
                    className="form-control"
                    value={profileForm.last_name}
                    onChange={(e) => setProfileForm({ ...profileForm, last_name: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">E-posta</label>
                  <input
                    type="email"
                    className="form-control"
                    value={profileForm.email}
                    onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Unvan</label>
                  <input
                    className="form-control"
                    value={profileForm.title}
                    onChange={(e) => setProfileForm({ ...profileForm, title: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Bölüm</label>
                  <input
                    className="form-control"
                    value={profileForm.department}
                    onChange={(e) => setProfileForm({ ...profileForm, department: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Fakülte</label>
                  <input
                    className="form-control"
                    value={profileForm.faculty}
                    onChange={(e) => setProfileForm({ ...profileForm, faculty: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Ofis</label>
                  <input
                    className="form-control"
                    value={profileForm.office_location}
                    onChange={(e) => setProfileForm({ ...profileForm, office_location: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Telefon</label>
                  <input
                    className="form-control"
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">ORCID ID</label>
                  <input
                    className="form-control"
                    value={profileForm.orcid_id}
                    onChange={(e) => setProfileForm({ ...profileForm, orcid_id: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Google Scholar URL</label>
                  <input
                    type="url"
                    className="form-control"
                    value={profileForm.scholar_url}
                    onChange={(e) => setProfileForm({ ...profileForm, scholar_url: e.target.value })}
                  />
                </div>
                <div className="form-group full">
                  <label className="form-label">Çalışma Alanları (virgülle ayırın)</label>
                  <input
                    className="form-control"
                    value={profileForm.research_areas}
                    onChange={(e) => setProfileForm({ ...profileForm, research_areas: e.target.value })}
                  />
                </div>
                <div className="form-group full">
                  <label className="form-label">Biyografi</label>
                  <textarea
                    className="form-control"
                    value={profileForm.bio}
                    onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                  />
                </div>
                <div className="form-group full">
                  <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
                    <input
                      type="checkbox"
                      checked={profileForm.is_public}
                      onChange={(e) => setProfileForm({ ...profileForm, is_public: e.target.checked })}
                    />
                    Araştırmacı profilimi ziyaretçilere açık olarak yayınla
                  </label>
                </div>
                <div className="form-group full">
                  <button type="submit" className="btn btn-primary" style={{ alignSelf: "flex-start" }}>
                    Profili Güncelle
                  </button>
                </div>
              </form>
            </div>

            <div className="card">
              <h2 style={{ fontSize: "1.2rem", marginBottom: 16 }}>
                <KeyRound size={18} style={{ verticalAlign: "-3px", marginRight: 6 }} />
                Şifre Güncelleme
              </h2>
              {pwMsg.text && (
                <div className={`alert ${pwMsg.type === "error" ? "alert-error" : "alert-success"}`}>
                  {pwMsg.text}
                </div>
              )}
              <form onSubmit={handlePasswordChange} className="form-grid">
                <div className="form-group">
                  <label className="form-label">Mevcut Şifre</label>
                  <input
                    type="password"
                    className="form-control"
                    required
                    value={pwForm.current_password}
                    onChange={(e) => setPwForm({ ...pwForm, current_password: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Yeni Şifre (en az 8 karakter)</label>
                  <input
                    type="password"
                    className="form-control"
                    required
                    minLength={8}
                    value={pwForm.new_password}
                    onChange={(e) => setPwForm({ ...pwForm, new_password: e.target.value })}
                  />
                </div>
                <div className="form-group full">
                  <button type="submit" className="btn btn-navy" style={{ alignSelf: "flex-start" }}>
                    Şifreyi Güncelle
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {activeSection === "admin_users" && isAdmin && (
          <div>
            <div className="section-header">
              <div>
                <h1 className="section-title">Yönetici: Akademisyen ve Yetki Yönetimi</h1>
                <p className="section-subtitle">
                  Kayıtlı kullanıcıların rollerini (Akademisyen / Bölüm Yöneticisi) ve hesap durumlarını yönetin
                </p>
              </div>
            </div>
            {adminMsg.text && (
              <div className={`alert ${adminMsg.type === "error" ? "alert-error" : "alert-success"}`}>
                {adminMsg.text}
              </div>
            )}
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {adminUsers.map((u) => (
                <div
                  key={u.id}
                  className="card"
                  style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 12, alignItems: "center" }}
                >
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                      <span style={{ fontWeight: 700, color: "var(--navy-950)" }}>
                        {u.profile?.title ? `${u.profile.title} ` : ""}
                        {u.full_name} <span style={{ fontWeight: 400, color: "var(--text-light)" }}>({u.username})</span>
                      </span>
                      <span className={`badge ${u.is_active ? "badge-info" : "badge-amber"}`}>
                        {u.is_active ? "Aktif" : "Onay Bekliyor / Pasif"}
                      </span>
                    </div>
                    <div style={{ fontSize: "0.84rem", color: "var(--text-muted)" }}>
                      {u.email} • {u.profile?.department}
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <select
                      className="form-control"
                      style={{ width: "auto" }}
                      value={u.role}
                      disabled={u.id === user.id}
                      onChange={(e) => handleUpdateAdminUser(u.id, { role: e.target.value })}
                    >
                      <option value="academic">Akademisyen</option>
                      <option value="admin">Bölüm Yöneticisi</option>
                    </select>
                    <button
                      type="button"
                      className={`btn btn-sm ${u.is_active ? "btn-outline" : "btn-primary"}`}
                      disabled={u.id === user.id}
                      onClick={() => handleUpdateAdminUser(u.id, { is_active: !u.is_active })}
                    >
                      {u.is_active ? "Pasife Al" : "Onayla / Aktifleştir"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <Pagination
              count={adminUsersCount}
              page={adminUsersPage}
              onPageChange={(newPage) => {
                setAdminUsersPage(newPage);
                loadAdminUsers(newPage);
              }}
            />
          </div>
        )}

        {activeSection === "admin_verify" && isAdmin && (
          <div>
            <div className="section-header">
              <div>
                <h1 className="section-title">Yönetici: Akademik Kayıt Doğrulama</h1>
                <p className="section-subtitle">
                  Akademisyenlerin girdiği kayıtları ve DOI / proje kodu / doğrulama bağlantılarını inceleyip onaylayın
                </p>
              </div>
            </div>

            {verifyMsg.text && (
              <div className={`alert ${verifyMsg.type === "error" ? "alert-error" : "alert-success"}`}>
                {verifyMsg.text}
              </div>
            )}

            <div className="card" style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 16, padding: 14 }}>
              <select
                className="form-control"
                style={{ width: "auto", minWidth: 180 }}
                value={verifyStatusFilter}
                onChange={(e) => setVerifyStatusFilter(e.target.value)}
              >
                <option value="">Tüm Durumlar</option>
                <option value="Beyan Edildi">Beyan Edildi (Bekleyen)</option>
                <option value="Doğrulandı">Doğrulandı</option>
                <option value="Düzeltme Gerekli">Düzeltme Gerekli</option>
              </select>

              <select
                className="form-control"
                style={{ width: "auto", minWidth: 180 }}
                value={verifyCategoryFilter}
                onChange={(e) => setVerifyCategoryFilter(e.target.value)}
              >
                <option value="all">Tüm Kategoriler</option>
                {ACTIVITY_CATEGORIES.map((cat) => (
                  <option key={cat.key} value={cat.key}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            {loadingVerify ? (
              <div className="empty-state">Doğrulama kayıtları yükleniyor...</div>
            ) : verifyQueue.length === 0 ? (
              <div className="empty-state">Seçili filtreye uygun kayıt bulunmuyor.</div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {verifyQueue.map((item) => {
                  const schema = CATEGORY_MAP[item.category];
                  return (
                    <div key={`${item.category}-${item.id}`} className="card">
                      <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10, marginBottom: 10 }}>
                        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                          <span className="badge badge-navy">{item.category_label}</span>
                          <span className="badge">{item.owner_title ? `${item.owner_title} ` : ""}{item.owner_name}</span>
                          <span className={`badge ${item.verification_status === "Doğrulandı" ? "badge-info" : item.verification_status === "Düzeltme Gerekli" ? "badge-amber" : ""}`}>
                            {item.verification_status}
                          </span>
                        </div>
                        <div style={{ display: "flex", gap: 8 }}>
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={async () => {
                              setVerifyMsg({ type: "", text: "" });
                              try {
                                await api.verifyActivity(schema.endpoint, item.id, {
                                  verification_status: "Doğrulandı",
                                  verification_note: "",
                                });
                                setVerifyMsg({ type: "success", text: "Kayıt kurum onaylı olarak doğrulandı." });
                                await loadVerifyQueue();
                              } catch (err) {
                                setVerifyMsg({ type: "error", text: err.message });
                              }
                            }}
                          >
                            <ShieldCheck size={14} />
                            Doğrula
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={async () => {
                              const note = window.prompt("Akademisyene iletilecek düzeltme notu:", item.verification_note || "Lütfen kaynak bağlantısı veya kodu kontrol edin.");
                              if (note === null) return;
                              setVerifyMsg({ type: "", text: "" });
                              try {
                                await api.verifyActivity(schema.endpoint, item.id, {
                                  verification_status: "Düzeltme Gerekli",
                                  verification_note: note,
                                });
                                setVerifyMsg({ type: "success", text: "Düzeltme talebi kaydedildi." });
                                await loadVerifyQueue();
                              } catch (err) {
                                setVerifyMsg({ type: "error", text: err.message });
                              }
                            }}
                          >
                            Düzeltme İste
                          </button>
                        </div>
                      </div>
                      <ActivityCard category={item.category} item={item} showOwner={false} showVerificationNote={true} />
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>

      {modalState && (
        <ActivityFormModal
          category={modalState.category}
          initialItem={modalState.item}
          groups={groups}
          onClose={() => setModalState(null)}
          onSaved={async () => {
            const cat = modalState.category;
            setModalState(null);
            await loadSummary();
            if (activeSection === cat) {
              await loadCategoryItems(cat, itemsPage, itemSearch);
            } else {
              setActiveSection(cat);
            }
          }}
        />
      )}

      {managingGroupSlug && (
        <GroupManageModal
          groupSlug={managingGroupSlug}
          allResearchers={allResearchers}
          onClose={() => setManagingGroupSlug(null)}
          onUpdated={loadSummary}
        />
      )}
    </div>
  );
}

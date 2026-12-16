import { useState } from "react";
import { CheckCircle2, UserPlus } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function RegisterPage() {
  const [form, setForm] = useState({
    username: "",
    email: "",
    first_name: "",
    last_name: "",
    title: "Dr. Öğr. Üyesi",
    department: "Yazılım Mühendisliği",
    research_areas: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    setSubmitting(true);
    try {
      const res = await register(form);
      if (res?.pending_approval) {
        setSuccessMsg(
          res.detail ||
            "Kaydınız alındı. Bölüm yöneticisi onayının ardından hesabınızla giriş yapabilirsiniz."
        );
      } else {
        navigate("/dashboard");
      }
    } catch (err) {
      setError(err.message || "Kayıt oluşturulamadı.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container section" style={{ maxWidth: 620 }}>
      <div className="card" style={{ padding: 28 }}>
        <h1 className="section-title" style={{ fontSize: "1.5rem", marginBottom: 6 }}>
          Yeni Akademisyen Kaydı
        </h1>
        <p className="section-subtitle" style={{ marginBottom: 20 }}>
          Akademisyen hesabı başvurunuz bölüm yöneticisi onayının ardından aktif edilir.
        </p>

        {error && <div className="alert alert-error">{error}</div>}
        {successMsg ? (
          <div className="alert alert-success" style={{ padding: 20 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 700, marginBottom: 8 }}>
              <CheckCircle2 size={18} />
              Kayıt Talebiniz Alındı
            </div>
            <p style={{ marginBottom: 14 }}>{successMsg}</p>
            <Link to="/login" className="btn btn-primary btn-sm">
              Giriş Sayfasına Dön
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="form-grid">
            <div className="form-group">
              <label className="form-label">Ad</label>
              <input name="first_name" className="form-control" required value={form.first_name} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label className="form-label">Soyad</label>
              <input name="last_name" className="form-control" required value={form.last_name} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label className="form-label">Kullanıcı Adı</label>
              <input name="username" className="form-control" required value={form.username} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label className="form-label">Kurumsal E-posta</label>
              <input name="email" type="email" className="form-control" required value={form.email} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label className="form-label">Unvan</label>
              <select name="title" className="form-control" value={form.title} onChange={handleChange}>
                <option value="Prof. Dr.">Prof. Dr.</option>
                <option value="Doç. Dr.">Doç. Dr.</option>
                <option value="Dr. Öğr. Üyesi">Dr. Öğr. Üyesi</option>
                <option value="Öğr. Gör. Dr.">Öğr. Gör. Dr.</option>
                <option value="Arş. Gör. Dr.">Arş. Gör. Dr.</option>
                <option value="Arş. Gör.">Arş. Gör.</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Bölüm</label>
              <input name="department" className="form-control" value={form.department} onChange={handleChange} />
            </div>
            <div className="form-group full">
              <label className="form-label">Çalışma Alanları (virgülle ayırın)</label>
              <input
                name="research_areas"
                className="form-control"
                placeholder="Yapay Zeka, Yazılım Mimarisi, Dağıtık Sistemler"
                value={form.research_areas}
                onChange={handleChange}
              />
            </div>
            <div className="form-group full">
              <label className="form-label">Şifre (en az 8 karakter)</label>
              <input
                name="password"
                type="password"
                className="form-control"
                required
                minLength={8}
                value={form.password}
                onChange={handleChange}
              />
            </div>
            <div className="form-group full">
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                <UserPlus size={16} />
                {submitting ? "Başvuru gönderiliyor..." : "Kayıt Başvurusu Gönder"}
              </button>
            </div>
          </form>
        )}

        <p style={{ marginTop: 18, fontSize: "0.88rem", color: "var(--text-muted)", textAlign: "center" }}>
          Zaten hesabınız var mı?{" "}
          <Link to="/login" style={{ color: "var(--teal-700)", fontWeight: 600 }}>
            Giriş Yapın
          </Link>
        </p>
      </div>
    </div>
  );
}

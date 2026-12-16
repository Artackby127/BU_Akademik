import { useEffect, useState } from "react";
import { BookOpen, FolderKanban, Mail, Users } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api/client";
import ActivityCard from "../components/ActivityCard";

export default function GroupDetailPage() {
  const { slug } = useParams();
  const [group, setGroup] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    api
      .getGroup(slug)
      .then(setGroup)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <div className="container section">Grup bilgileri yükleniyor...</div>;
  if (error || !group) {
    return (
      <div className="container section">
        <div className="alert alert-error">{error || "Araştırma grubu bulunamadı."}</div>
      </div>
    );
  }

  return (
    <div className="container section">
      {/* Üst Tanıtım Kartı */}
      <div className="card" style={{ padding: 28, marginBottom: 28 }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center", marginBottom: 10 }}>
          <span className="badge badge-navy">{group.short_code || "LAB"}</span>
          <span className="badge badge-teal">{group.department}</span>
          {group.founded_year && <span className="badge">Kuruluş: {group.founded_year}</span>}
        </div>
        <h1 style={{ fontSize: "1.9rem", color: "var(--navy-950)", marginBottom: 10 }}>{group.name}</h1>
        <p style={{ color: "var(--text-muted)", maxWidth: 860, marginBottom: 14 }}>{group.description}</p>
        {group.contact_email && (
          <p style={{ fontSize: "0.88rem", color: "var(--text-light)" }}>
            <Mail size={14} style={{ verticalAlign: "-2px", marginRight: 6 }} />
            İletişim: {group.contact_email}
          </p>
        )}
        <div className="tags-row">
          {(group.topics_list || []).map((t) => (
            <span className="badge" key={t}>
              {t}
            </span>
          ))}
        </div>
      </div>

      {/* Grup Üyeleri */}
      <section style={{ marginBottom: 36 }}>
        <h2 className="section-title" style={{ marginBottom: 14 }}>
          <Users size={20} style={{ verticalAlign: "-3px", marginRight: 8 }} />
          Grup Üyeleri ({group.members?.length || 0})
        </h2>
        <div className="grid-3">
          {(group.members || []).map((m) => (
            <Link to={`/researchers/${m.researcher_id}`} key={m.id} className="card card-hover">
              <span className="badge badge-teal" style={{ marginBottom: 6 }}>
                {m.role}
              </span>
              <h3 style={{ fontSize: "1.02rem", color: "var(--navy-950)" }}>
                {m.title ? `${m.title} ` : ""}
                {m.full_name}
              </h3>
              <p style={{ fontSize: "0.84rem", color: "var(--text-light)" }}>{m.department}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Ortak Projeler */}
      <section style={{ marginBottom: 36 }}>
        <h2 className="section-title" style={{ marginBottom: 14 }}>
          <FolderKanban size={20} style={{ verticalAlign: "-3px", marginRight: 8 }} />
          Yürütülen Ortak Projeler ({group.projects?.length || 0})
        </h2>
        {(group.projects || []).length === 0 ? (
          <div className="empty-state">Bu gruba bağlı proje kaydı bulunmuyor.</div>
        ) : (
          <div className="grid-2">
            {group.projects.map((proj) => (
              <ActivityCard key={proj.id} category="projects" item={proj} />
            ))}
          </div>
        )}
      </section>

      {/* Ortak Yayınlar */}
      <section>
        <h2 className="section-title" style={{ marginBottom: 14 }}>
          <BookOpen size={20} style={{ verticalAlign: "-3px", marginRight: 8 }} />
          Ortak Yayınlar ({group.publications?.length || 0})
        </h2>
        {(group.publications || []).length === 0 ? (
          <div className="empty-state">Bu gruba bağlı yayın kaydı bulunmuyor.</div>
        ) : (
          <div className="grid-2">
            {group.publications.map((pub) => (
              <ActivityCard key={pub.id} category="publications" item={pub} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

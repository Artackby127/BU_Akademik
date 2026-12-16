import { useEffect, useState } from "react";
import { Download, ExternalLink, Layers, Mail, MapPin, Phone, Printer } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api/client";
import ActivityCard from "../components/ActivityCard";
import { ACTIVITY_CATEGORIES } from "../config/activitySchemas";

function exportPublicationsToBibtex(researcher) {
  const pubs = researcher?.activities?.publications || [];
  const typeMap = {
    Makale: "article",
    Bildiri: "inproceedings",
    Kitap: "book",
    "Kitap Bölümü": "incollection",
    "Ön Baskı": "misc",
  };

  const entries = pubs.map((pub, idx) => {
    const entryType = typeMap[pub.publication_type] || "misc";
    const key = `${researcher.username.replace(/[^a-z0-9]/gi, "")}_${pub.year}_${idx + 1}`;
    const fields = [
      `  title = {${pub.title}}`,
      `  author = {${pub.authors}}`,
      entryType === "inproceedings" ? `  booktitle = {${pub.venue}}` : `  journal = {${pub.venue}}`,
      `  year = {${pub.year}}`,
      pub.doi ? `  doi = {${pub.doi}}` : null,
      pub.url ? `  url = {${pub.url}}` : null,
    ].filter(Boolean);
    return `@${entryType}{${key},\n${fields.join(",\n")}\n}`;
  });

  const blob = new Blob([entries.join("\n\n")], { type: "application/x-bibtex;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${researcher.username}_yayinlar.bib`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function ResearcherProfilePage() {
  const { id } = useParams();
  const [researcher, setResearcher] = useState(null);
  const [activeTab, setActiveTab] = useState("publications");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    api
      .getResearcher(id)
      .then((data) => {
        setResearcher(data);
        const firstWithData = ACTIVITY_CATEGORIES.find(
          (c) => (data.activities?.[c.key] || []).length > 0
        );
        if (firstWithData) setActiveTab(firstWithData.key);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="container section">Profil yükleniyor...</div>;
  if (error || !researcher) {
    return (
      <div className="container section">
        <div className="alert alert-error">{error || "Araştırmacı bulunamadı."}</div>
      </div>
    );
  }

  const profile = researcher.profile || {};
  const initials =
    `${researcher.first_name?.[0] || ""}${researcher.last_name?.[0] || ""}` || researcher.username[0];
  const currentList = researcher.activities?.[activeTab] || [];
  const pubCount = (researcher.activities?.publications || []).length;

  return (
    <div className="container section">
      {/* Profil Üst Kartı */}
      <div className="card" style={{ padding: 28, marginBottom: 24 }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 24, alignItems: "flex-start" }}>
          <div className="avatar avatar-lg">{initials.toUpperCase()}</div>
          <div style={{ flex: 1, minWidth: 260 }}>
            <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center", marginBottom: 6 }}>
                <span className="badge badge-teal">{profile.title || "Akademisyen"}</span>
                <span className="badge badge-navy">{profile.department}</span>
                {profile.faculty && <span className="badge">{profile.faculty}</span>}
              </div>

              <div className="no-print" style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => window.print()}>
                  <Printer size={14} />
                  Özgeçmiş Yazdır / PDF
                </button>
                {pubCount > 0 && (
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => exportPublicationsToBibtex(researcher)}
                  >
                    <Download size={14} />
                    BibTeX İndir
                  </button>
                )}
              </div>
            </div>

            <h1 style={{ fontSize: "1.85rem", color: "var(--navy-950)", marginBottom: 8 }}>
              {profile.title ? `${profile.title} ` : ""}
              {researcher.full_name}
            </h1>
            {profile.bio && (
              <p style={{ color: "var(--text-muted)", maxWidth: 820, marginBottom: 14 }}>{profile.bio}</p>
            )}

            <div style={{ display: "flex", flexWrap: "wrap", gap: 18, fontSize: "0.88rem", color: "var(--text-muted)" }}>
              {researcher.email && (
                <span>
                  <Mail size={14} style={{ verticalAlign: "-2px", marginRight: 5 }} />
                  {researcher.email}
                </span>
              )}
              {profile.office_location && (
                <span>
                  <MapPin size={14} style={{ verticalAlign: "-2px", marginRight: 5 }} />
                  {profile.office_location}
                </span>
              )}
              {profile.phone && (
                <span>
                  <Phone size={14} style={{ verticalAlign: "-2px", marginRight: 5 }} />
                  {profile.phone}
                </span>
              )}
            </div>

            <div className="tags-row" style={{ marginTop: 14 }}>
              {(profile.research_areas_list || []).map((area) => (
                <span className="badge" key={area}>
                  {area}
                </span>
              ))}
            </div>

            <div className="no-print" style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 16 }}>
              {profile.orcid_id && (
                <a
                  href={`https://orcid.org/${profile.orcid_id}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-outline btn-sm"
                >
                  ORCID: {profile.orcid_id} <ExternalLink size={13} />
                </a>
              )}
              {profile.scholar_url && (
                <a href={profile.scholar_url} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm">
                  Google Scholar <ExternalLink size={13} />
                </a>
              )}
              {profile.yoksis_url && (
                <a href={profile.yoksis_url} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm">
                  YÖK Akademik <ExternalLink size={13} />
                </a>
              )}
            </div>
          </div>
        </div>

        {(researcher.research_groups || []).length > 0 && (
          <div style={{ marginTop: 20, paddingTop: 16, borderTop: "1px solid var(--border)" }}>
            <span style={{ fontSize: "0.84rem", fontWeight: 600, color: "var(--text-light)", marginRight: 10 }}>
              <Layers size={14} style={{ verticalAlign: "-2px", marginRight: 5 }} />
              Üye Olduğu Araştırma Grupları:
            </span>
            <div style={{ display: "inline-flex", flexWrap: "wrap", gap: 8, marginTop: 6 }}>
              {researcher.research_groups.map((grp) => (
                <Link key={grp.id} to={`/groups/${grp.slug}`} className="badge badge-teal">
                  {grp.short_code ? `${grp.short_code} — ` : ""}
                  {grp.name} ({grp.role})
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 8 Kategori Sekmeleri */}
      <div className="tabs no-print">
        {ACTIVITY_CATEGORIES.map((cat) => {
          const count = (researcher.activities?.[cat.key] || []).length;
          return (
            <button
              key={cat.key}
              type="button"
              className={`tab-btn ${activeTab === cat.key ? "active" : ""}`}
              onClick={() => setActiveTab(cat.key)}
            >
              {cat.label}
              <span
                style={{
                  background: activeTab === cat.key ? "rgba(255,255,255,0.2)" : "var(--bg-subtle)",
                  padding: "1px 7px",
                  borderRadius: 999,
                  fontSize: "0.75rem",
                }}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {currentList.length === 0 ? (
        <div className="empty-state">Bu kategoride herkese açık kayıt bulunmuyor.</div>
      ) : (
        <div className="grid-2">
          {currentList.map((item) => (
            <ActivityCard key={item.id} category={activeTab} item={item} showOwner={false} />
          ))}
        </div>
      )}
    </div>
  );
}

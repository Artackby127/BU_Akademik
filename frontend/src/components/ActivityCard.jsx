import { AlertTriangle, Building2, Calendar, ExternalLink, ShieldCheck, UserCheck } from "lucide-react";
import { Link } from "react-router-dom";

export default function ActivityCard({ category, item, showOwner = true, showVerificationNote = false }) {
  const renderMeta = () => {
    switch (category) {
      case "publications":
        return (
          <>
            <div className="tags-row" style={{ marginTop: 0, marginBottom: 8 }}>
              <span className="badge badge-navy">{item.publication_type}</span>
              <span className="badge badge-teal">{item.year}</span>
              {item.index_type && <span className="badge">{item.index_type}</span>}
              {item.citation_count > 0 && (
                <span className="badge badge-amber">{item.citation_count} Atıf</span>
              )}
            </div>
            <h4 style={{ fontSize: "1.03rem", marginBottom: 4 }}>{item.title}</h4>
            <p style={{ fontSize: "0.88rem", color: "var(--text-muted)" }}>{item.authors}</p>
            <p style={{ fontSize: "0.86rem", color: "var(--text-light)", marginTop: 2 }}>
              {item.venue}
              {item.volume_issue_pages ? ` • ${item.volume_issue_pages}` : ""}
              {item.doi ? ` • DOI: ${item.doi}` : ""}
            </p>
            {item.abstract && (
              <p style={{ fontSize: "0.86rem", color: "var(--text-muted)", marginTop: 8 }}>
                {item.abstract}
              </p>
            )}
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 10 }}>
              {item.research_group_slug && (
                <Link
                  to={`/groups/${item.research_group_slug}`}
                  className="badge badge-teal"
                  style={{ textDecoration: "none" }}
                >
                  Grup: {item.research_group_name}
                </Link>
              )}
              {item.url && (
                <a
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  style={{ fontSize: "0.84rem", color: "var(--teal-700)", fontWeight: 600, display: "inline-flex", alignItems: "center", gap: 4 }}
                >
                  Kaynağa Git <ExternalLink size={13} />
                </a>
              )}
            </div>
          </>
        );

      case "projects":
        return (
          <>
            <div className="tags-row" style={{ marginTop: 0, marginBottom: 8 }}>
              <span className="badge badge-teal">{item.status}</span>
              <span className="badge badge-navy">{item.role}</span>
              {item.project_code && <span className="badge">{item.project_code}</span>}
            </div>
            <h4 style={{ fontSize: "1.03rem", marginBottom: 4 }}>{item.title}</h4>
            <p style={{ fontSize: "0.88rem", color: "var(--text-muted)" }}>
              <Building2 size={14} style={{ verticalAlign: "-2px", marginRight: 5 }} />
              {item.funding_agency}
              {item.budget ? ` • Bütçe: ${item.budget}` : ""}
            </p>
            {(item.start_date || item.end_date) && (
              <p style={{ fontSize: "0.84rem", color: "var(--text-light)", marginTop: 2 }}>
                <Calendar size={13} style={{ verticalAlign: "-2px", marginRight: 5 }} />
                {item.start_date || "?"} — {item.end_date || "Devam ediyor"}
              </p>
            )}
            {item.summary && (
              <p style={{ fontSize: "0.86rem", color: "var(--text-muted)", marginTop: 8 }}>
                {item.summary}
              </p>
            )}
          </>
        );

      case "theses":
        return (
          <>
            <div className="tags-row" style={{ marginTop: 0, marginBottom: 8 }}>
              <span className="badge badge-navy">{item.level}</span>
              <span className="badge badge-teal">{item.status}</span>
              <span className="badge">{item.year}</span>
            </div>
            <h4 style={{ fontSize: "1.03rem", marginBottom: 4 }}>{item.title}</h4>
            <p style={{ fontSize: "0.88rem", color: "var(--text-muted)" }}>
              Öğrenci: <strong>{item.student_name}</strong> • {item.institute}
            </p>
            {item.summary && (
              <p style={{ fontSize: "0.86rem", color: "var(--text-muted)", marginTop: 8 }}>{item.summary}</p>
            )}
          </>
        );

      case "patents":
        return (
          <>
            <div className="tags-row" style={{ marginTop: 0, marginBottom: 8 }}>
              <span className="badge badge-navy">{item.patent_type}</span>
              <span className="badge badge-teal">{item.status}</span>
              {item.application_number && <span className="badge">{item.application_number}</span>}
            </div>
            <h4 style={{ fontSize: "1.03rem", marginBottom: 4 }}>{item.title}</h4>
            <p style={{ fontSize: "0.84rem", color: "var(--text-light)" }}>
              {item.application_date && `Başvuru: ${item.application_date}`}
              {item.grant_date && ` • Tescil: ${item.grant_date}`}
            </p>
            {item.summary && (
              <p style={{ fontSize: "0.86rem", color: "var(--text-muted)", marginTop: 8 }}>{item.summary}</p>
            )}
          </>
        );

      case "awards":
        return (
          <>
            <div className="tags-row" style={{ marginTop: 0, marginBottom: 8 }}>
              <span className="badge badge-amber">{item.year}</span>
              {item.category && <span className="badge badge-navy">{item.category}</span>}
            </div>
            <h4 style={{ fontSize: "1.03rem", marginBottom: 4 }}>{item.title}</h4>
            <p style={{ fontSize: "0.88rem", color: "var(--text-muted)" }}>{item.institution}</p>
            {item.description && (
              <p style={{ fontSize: "0.86rem", color: "var(--text-muted)", marginTop: 8 }}>{item.description}</p>
            )}
          </>
        );

      case "courses":
        return (
          <>
            <div className="tags-row" style={{ marginTop: 0, marginBottom: 8 }}>
              <span className="badge badge-navy">{item.code}</span>
              <span className="badge badge-teal">{item.level}</span>
              <span className="badge">{item.academic_year} {item.semester}</span>
              <span className="badge">{item.ects} AKTS</span>
            </div>
            <h4 style={{ fontSize: "1.03rem", marginBottom: 4 }}>{item.title}</h4>
            {item.syllabus_summary && (
              <p style={{ fontSize: "0.86rem", color: "var(--text-muted)", marginTop: 6 }}>
                {item.syllabus_summary}
              </p>
            )}
          </>
        );

      case "events":
        return (
          <>
            <div className="tags-row" style={{ marginTop: 0, marginBottom: 8 }}>
              <span className="badge badge-navy">{item.event_type}</span>
              <span className="badge badge-teal">{item.role}</span>
              {item.event_date && <span className="badge">{item.event_date}</span>}
            </div>
            <h4 style={{ fontSize: "1.03rem", marginBottom: 4 }}>{item.title}</h4>
            {item.location && (
              <p style={{ fontSize: "0.86rem", color: "var(--text-light)" }}>{item.location}</p>
            )}
            {item.description && (
              <p style={{ fontSize: "0.86rem", color: "var(--text-muted)", marginTop: 8 }}>{item.description}</p>
            )}
          </>
        );

      case "memberships":
        return (
          <>
            <div className="tags-row" style={{ marginTop: 0, marginBottom: 8 }}>
              <span className="badge badge-navy">{item.role}</span>
              <span className={`badge ${item.is_current ? "badge-teal" : ""}`}>
                {item.start_year} — {item.is_current ? "Devam Ediyor" : item.end_year || ""}
              </span>
            </div>
            <h4 style={{ fontSize: "1.03rem", marginBottom: 4 }}>{item.organization}</h4>
            {item.description && (
              <p style={{ fontSize: "0.86rem", color: "var(--text-muted)", marginTop: 6 }}>{item.description}</p>
            )}
          </>
        );

      default:
        return <h4>{item.title}</h4>;
    }
  };

  return (
    <div className="card">
      {item.verification_status === "Doğrulandı" && (
        <div style={{ marginBottom: 8 }}>
          <span className="badge badge-teal">
            <ShieldCheck size={12} />
            Kurum Doğrulamalı
          </span>
        </div>
      )}
      {item.verification_status === "Düzeltme Gerekli" && (
        <div style={{ marginBottom: 8 }}>
          <span className="badge badge-amber">
            <AlertTriangle size={12} />
            Düzeltme Gerekli
          </span>
        </div>
      )}
      {renderMeta()}
      {item.reference_url && (
        <div style={{ marginTop: 10 }}>
          <a
            href={item.reference_url}
            target="_blank"
            rel="noreferrer"
            style={{
              fontSize: "0.83rem",
              color: "var(--teal-700)",
              fontWeight: 600,
              display: "inline-flex",
              alignItems: "center",
              gap: 4,
            }}
          >
            Doğrulama / Kaynak Bağlantısı <ExternalLink size={13} />
          </a>
        </div>
      )}
      {showVerificationNote && item.verification_note && (
        <div className="alert alert-error" style={{ marginTop: 10, marginBottom: 0, padding: "8px 12px", fontSize: "0.84rem" }}>
          <strong>Yönetici Notu:</strong> {item.verification_note}
        </div>
      )}
      {showOwner && item.owner_name && (
        <div
          style={{
            marginTop: 12,
            paddingTop: 10,
            borderTop: "1px solid var(--border)",
            fontSize: "0.82rem",
            color: "var(--text-light)",
            display: "flex",
            alignItems: "center",
            gap: 6,
          }}
        >
          <UserCheck size={14} />
          <Link to={`/researchers/${item.owner}`} style={{ fontWeight: 600, color: "var(--navy-800)" }}>
            {item.owner_title ? `${item.owner_title} ` : ""}
            {item.owner_name}
          </Link>
        </div>
      )}
    </div>
  );
}

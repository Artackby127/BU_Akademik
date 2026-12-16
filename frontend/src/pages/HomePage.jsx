import { useEffect, useState } from "react";
import { ArrowRight, BookOpen, FolderKanban, GraduationCap, Layers, Search, Sparkles, Users } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api/client";
import ActivityCard from "../components/ActivityCard";

export default function HomePage() {
  const [overview, setOverview] = useState(null);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api
      .getOverview()
      .then(setOverview)
      .catch(() => setOverview(null))
      .finally(() => setLoading(false));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/search?q=${encodeURIComponent(query.trim())}`);
  };

  const counts = overview?.counts || {};
  const statItems = [
    { label: "Araştırmacı", value: counts.researchers ?? 0 },
    { label: "Araştırma Grubu", value: counts.research_groups ?? 0 },
    { label: "Yayın", value: counts.publications ?? 0 },
    { label: "Proje", value: counts.projects ?? 0 },
    { label: "Yönetilen Tez", value: counts.theses ?? 0 },
    { label: "Patent", value: counts.patents ?? 0 },
    { label: "Ödül & Ders", value: (counts.awards ?? 0) + (counts.courses ?? 0) },
  ];

  return (
    <div>
      <section className="hero">
        <div className="container">
          <div className="hero-tag">
            <Sparkles size={14} />
            Akademik Veri Yönetim Platformu
          </div>
          <h1>Bilimsel Faaliyetler, Araştırma Grupları ve Açık Akademisyen Profilleri Tek Merkezde</h1>
          <p>
            Yayınlar, projeler, tezler, patentler, ödüller, verilen dersler, bilimsel etkinlikler ve kurul
            üyelikleri için bütünleşik kurumsal akademik vitrin ve veri yönetim sistemi.
          </p>
          <form className="hero-search" onSubmit={handleSearch}>
            <input
              type="text"
              placeholder="Araştırmacı adı, unvan, çalışma alanı, yayın veya proje başlığı ara..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button type="submit" className="btn btn-primary">
              <Search size={17} />
              Ara
            </button>
          </form>
        </div>
      </section>

      <div className="container">
        <div className="stats-strip">
          {statItems.map((st) => (
            <div className="stat-card" key={st.label}>
              <span className="stat-value">{loading ? "—" : st.value}</span>
              <span className="stat-label">{st.label}</span>
            </div>
          ))}
        </div>

        {/* Araştırmacılar */}
        <section className="section">
          <div className="section-header">
            <div>
              <h2 className="section-title">Öne Çıkan Araştırmacılar</h2>
              <p className="section-subtitle">Bölüm akademisyenlerinin güncel özgeçmiş ve bilimsel çıktıları</p>
            </div>
            <Link to="/researchers" className="btn btn-outline btn-sm">
              <Users size={15} />
              Tüm Araştırmacılar
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="grid-3">
            {(overview?.featured_researchers || []).map((res) => {
              const initials = `${res.first_name?.[0] || ""}${res.last_name?.[0] || ""}` || res.username[0];
              return (
                <Link to={`/researchers/${res.id}`} key={res.id} className="card card-hover">
                  <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
                    <div className="avatar">{initials.toUpperCase()}</div>
                    <div>
                      <span className="badge badge-teal" style={{ marginBottom: 4 }}>
                        {res.profile?.title || "Akademisyen"}
                      </span>
                      <h3 style={{ fontSize: "1.05rem", color: "var(--navy-950)" }}>{res.full_name}</h3>
                      <p style={{ fontSize: "0.84rem", color: "var(--text-light)" }}>
                        {res.profile?.department}
                      </p>
                    </div>
                  </div>
                  <div className="tags-row">
                    {(res.profile?.research_areas_list || []).slice(0, 3).map((area) => (
                      <span className="badge" key={area}>
                        {area}
                      </span>
                    ))}
                  </div>
                  <div
                    style={{
                      display: "flex",
                      gap: 14,
                      marginTop: 14,
                      paddingTop: 12,
                      borderTop: "1px solid var(--border)",
                      fontSize: "0.82rem",
                      color: "var(--text-muted)",
                    }}
                  >
                    <span>
                      <BookOpen size={13} style={{ verticalAlign: "-2px", marginRight: 4 }} />
                      {res.stats?.publications ?? 0} Yayın
                    </span>
                    <span>
                      <FolderKanban size={13} style={{ verticalAlign: "-2px", marginRight: 4 }} />
                      {res.stats?.projects ?? 0} Proje
                    </span>
                    <span>
                      <GraduationCap size={13} style={{ verticalAlign: "-2px", marginRight: 4 }} />
                      {res.stats?.theses ?? 0} Tez
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Araştırma Grupları */}
        <section className="section" style={{ paddingTop: 10 }}>
          <div className="section-header">
            <div>
              <h2 className="section-title">Araştırma Grupları ve Laboratuvarlar</h2>
              <p className="section-subtitle">Bölüm bünyesindeki laboratuvarlar, ekip üyeleri ve ortak çalışmalar</p>
            </div>
            <Link to="/groups" className="btn btn-outline btn-sm">
              <Layers size={15} />
              Tüm Gruplar
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="grid-2">
            {(overview?.featured_groups || []).map((grp) => (
              <Link to={`/groups/${grp.slug}`} key={grp.id} className="card card-hover">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <span className="badge badge-navy">{grp.short_code || "LAB"}</span>
                  <span style={{ fontSize: "0.82rem", color: "var(--text-light)" }}>{grp.department}</span>
                </div>
                <h3 style={{ fontSize: "1.12rem", marginBottom: 6, color: "var(--navy-950)" }}>{grp.name}</h3>
                <p style={{ fontSize: "0.88rem", color: "var(--text-muted)", marginBottom: 12 }}>
                  {grp.description}
                </p>
                <div style={{ display: "flex", gap: 16, fontSize: "0.83rem", fontWeight: 600, color: "var(--teal-700)" }}>
                  <span>{grp.member_count} Üye</span>
                  <span>{grp.publication_count} Ortak Yayın</span>
                  <span>{grp.project_count} Ortak Proje</span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Son Yayınlar & Projeler */}
        <section className="section" style={{ paddingTop: 10 }}>
          <div className="section-header">
            <div>
              <h2 className="section-title">Güncel Bilimsel Yayınlar</h2>
              <p className="section-subtitle">Sisteme eklenen son makale ve bildiriler</p>
            </div>
            <Link to="/search?category=publications" className="btn btn-outline btn-sm">
              Tüm Yayınları Ara
              <ArrowRight size={14} />
            </Link>
          </div>
          <div className="grid-2">
            {(overview?.recent_publications || []).map((pub) => (
              <ActivityCard key={pub.id} category="publications" item={pub} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

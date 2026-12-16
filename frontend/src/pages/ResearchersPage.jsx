import { useEffect, useState } from "react";
import { Search, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import Pagination from "../components/Pagination";

export default function ResearchersPage() {
  const [researchers, setResearchers] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [filterOptions, setFilterOptions] = useState({ departments: [], titles: [] });
  const [q, setQ] = useState("");
  const [title, setTitle] = useState("");
  const [department, setDepartment] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getResearcherFilters().then(setFilterOptions).catch(() => {});
  }, []);

  const fetchResearchers = async (targetPage = page) => {
    setLoading(true);
    try {
      const params = { page: targetPage };
      if (q.trim()) params.q = q.trim();
      if (title) params.title = title;
      if (department) params.department = department;
      const data = await api.getResearchers(params);
      setResearchers(data.results || data);
      setTotalCount(data.count ?? (data.results || data).length);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setPage(1);
    fetchResearchers(1);
  }, [title, department]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchResearchers(1);
  };

  const handlePageChange = (newPage) => {
    setPage(newPage);
    fetchResearchers(newPage);
  };

  return (
    <div className="container section">
      <div className="section-header">
        <div>
          <h1 className="section-title" style={{ fontSize: "1.75rem" }}>
            <Users size={24} style={{ verticalAlign: "-4px", marginRight: 8 }} />
            Araştırmacı Dizini
          </h1>
          <p className="section-subtitle">
            Akademisyenleri isim, unvan, bölüm, çalışma alanı veya yayın başlığına göre filtreleyin
          </p>
        </div>
      </div>

      <form className="card" onSubmit={handleSubmit} style={{ marginBottom: 24 }}>
        <div className="form-grid" style={{ gridTemplateColumns: "2fr 1fr 1fr auto", alignItems: "end" }}>
          <div className="form-group">
            <label className="form-label">Anahtar Kelime</label>
            <input
              type="text"
              className="form-control"
              placeholder="İsim, çalışma alanı, yayın..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Unvan</label>
            <select className="form-control" value={title} onChange={(e) => setTitle(e.target.value)}>
              <option value="">Tümü</option>
              {filterOptions.titles.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Bölüm</label>
            <select className="form-control" value={department} onChange={(e) => setDepartment(e.target.value)}>
              <option value="">Tümü</option>
              {filterOptions.departments.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
          <button type="submit" className="btn btn-primary" style={{ height: 41 }}>
            <Search size={16} />
            Filtrele
          </button>
        </div>
      </form>

      {loading ? (
        <div className="empty-state">Araştırmacılar yükleniyor...</div>
      ) : researchers.length === 0 ? (
        <div className="empty-state">Arama kriterlerine uygun araştırmacı bulunamadı.</div>
      ) : (
        <>
          <div className="grid-3">
            {researchers.map((res) => {
              const initials = `${res.first_name?.[0] || ""}${res.last_name?.[0] || ""}` || res.username[0];
              return (
                <Link to={`/researchers/${res.id}`} key={res.id} className="card card-hover">
                  <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
                    <div className="avatar">{initials.toUpperCase()}</div>
                    <div>
                      <span className="badge badge-teal" style={{ marginBottom: 4 }}>
                        {res.profile?.title || "Akademisyen"}
                      </span>
                      <h3 style={{ fontSize: "1.06rem", color: "var(--navy-950)" }}>{res.full_name}</h3>
                      <p style={{ fontSize: "0.84rem", color: "var(--text-light)" }}>{res.profile?.department}</p>
                    </div>
                  </div>
                  {res.profile?.bio && (
                    <p style={{ fontSize: "0.86rem", color: "var(--text-muted)", marginTop: 10 }}>
                      {res.profile.bio.slice(0, 120)}
                      {res.profile.bio.length > 120 ? "..." : ""}
                    </p>
                  )}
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
                      justifyContent: "space-between",
                      marginTop: 14,
                      paddingTop: 10,
                      borderTop: "1px solid var(--border)",
                      fontSize: "0.8rem",
                      color: "var(--text-muted)",
                    }}
                  >
                    <span>{res.stats?.publications ?? 0} Yayın</span>
                    <span>{res.stats?.projects ?? 0} Proje</span>
                    <span>{res.stats?.courses ?? 0} Ders</span>
                    <span>{res.stats?.patents ?? 0} Patent</span>
                  </div>
                </Link>
              );
            })}
          </div>
          <Pagination count={totalCount} page={page} onPageChange={handlePageChange} />
        </>
      )}
    </div>
  );
}

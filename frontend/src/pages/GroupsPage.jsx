import { useEffect, useState } from "react";
import { Layers, Search } from "lucide-react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import Pagination from "../components/Pagination";

export default function GroupsPage() {
  const [groups, setGroups] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchGroups = async (searchVal = q, targetPage = page) => {
    setLoading(true);
    try {
      const params = { page: targetPage };
      if (searchVal) params.q = searchVal;
      const data = await api.getGroups(params);
      setGroups(data.results || data);
      setTotalCount(data.count ?? (data.results || data).length);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGroups("", 1);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchGroups(q.trim(), 1);
  };

  const handlePageChange = (newPage) => {
    setPage(newPage);
    fetchGroups(q.trim(), newPage);
  };

  return (
    <div className="container section">
      <div className="section-header">
        <div>
          <h1 className="section-title" style={{ fontSize: "1.75rem" }}>
            <Layers size={24} style={{ verticalAlign: "-4px", marginRight: 8 }} />
            Araştırma Grupları ve Laboratuvarlar
          </h1>
          <p className="section-subtitle">
            Bölüm bünyesindeki araştırma laboratuvarlarını, grup üyelerini ve ortak bilimsel çıktıları keşfedin
          </p>
        </div>
      </div>

      <form className="card" onSubmit={handleSubmit} style={{ marginBottom: 24, display: "flex", gap: 10 }}>
        <input
          type="text"
          className="form-control"
          placeholder="Grup adı, kısa kod, bölüm veya odak alanı ara..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <button type="submit" className="btn btn-primary">
          <Search size={16} />
          Ara
        </button>
      </form>

      {loading ? (
        <div className="empty-state">Araştırma grupları yükleniyor...</div>
      ) : groups.length === 0 ? (
        <div className="empty-state">Araştırma grubu bulunamadı.</div>
      ) : (
        <>
          <div className="grid-2">
            {groups.map((grp) => (
              <Link to={`/groups/${grp.slug}`} key={grp.id} className="card card-hover">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <span className="badge badge-navy">{grp.short_code || "GRUP"}</span>
                  <span style={{ fontSize: "0.82rem", color: "var(--text-light)" }}>
                    {grp.department}
                    {grp.founded_year ? ` • Kuruluş: ${grp.founded_year}` : ""}
                  </span>
                </div>
                <h2 style={{ fontSize: "1.2rem", color: "var(--navy-950)", marginBottom: 8 }}>{grp.name}</h2>
                <p style={{ fontSize: "0.9rem", color: "var(--text-muted)", marginBottom: 12 }}>{grp.description}</p>
                <div className="tags-row">
                  {(grp.topics_list || []).map((topic) => (
                    <span className="badge" key={topic}>
                      {topic}
                    </span>
                  ))}
                </div>
                <div
                  style={{
                    display: "flex",
                    gap: 18,
                    marginTop: 16,
                    paddingTop: 12,
                    borderTop: "1px solid var(--border)",
                    fontSize: "0.85rem",
                    fontWeight: 600,
                    color: "var(--teal-700)",
                  }}
                >
                  <span>{grp.member_count} Üye</span>
                  <span>{grp.publication_count} Ortak Yayın</span>
                  <span>{grp.project_count} Ortak Proje</span>
                </div>
              </Link>
            ))}
          </div>
          <Pagination count={totalCount} page={page} onPageChange={handlePageChange} />
        </>
      )}
    </div>
  );
}

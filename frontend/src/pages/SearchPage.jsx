import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { api } from "../api/client";
import ActivityCard from "../components/ActivityCard";
import { ACTIVITY_CATEGORIES } from "../config/activitySchemas";

const SEARCH_CATEGORIES = [
  { key: "all", label: "Tüm Kategoriler" },
  { key: "researchers", label: "Araştırmacılar" },
  { key: "groups", label: "Araştırma Grupları" },
  ...ACTIVITY_CATEGORIES.map((c) => ({ key: c.key, label: c.label })),
];

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [q, setQ] = useState(searchParams.get("q") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "all");
  const [year, setYear] = useState(searchParams.get("year") || "");
  const [results, setResults] = useState({});
  const [loading, setLoading] = useState(false);

  const runSearch = async (queryVal, catVal, yearVal) => {
    setLoading(true);
    try {
      const data = await api.searchAll({
        q: queryVal,
        category: catVal,
        year: yearVal,
      });
      setResults(data.results || {});
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const initialQ = searchParams.get("q") || "";
    const initialCat = searchParams.get("category") || "all";
    const initialYear = searchParams.get("year") || "";
    setQ(initialQ);
    setCategory(initialCat);
    setYear(initialYear);
    runSearch(initialQ, initialCat, initialYear);
  }, [searchParams]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const next = {};
    if (q.trim()) next.q = q.trim();
    if (category && category !== "all") next.category = category;
    if (year.trim()) next.year = year.trim();
    setSearchParams(next);
  };

  const totalCount = Object.values(results).reduce(
    (acc, list) => acc + (Array.isArray(list) ? list.length : 0),
    0
  );

  return (
    <div className="container section">
      <div className="section-header">
        <div>
          <h1 className="section-title" style={{ fontSize: "1.75rem" }}>
            <Search size={24} style={{ verticalAlign: "-4px", marginRight: 8 }} />
            Birleşik Arama ve Kategori Filtreleme
          </h1>
          <p className="section-subtitle">
            Araştırmacılar, araştırma grupları ve 8 akademik faaliyet kategorisi arasında anlık arama yapın
          </p>
        </div>
      </div>

      <form className="card" onSubmit={handleSubmit} style={{ marginBottom: 24 }}>
        <div className="form-grid" style={{ gridTemplateColumns: "2fr 1fr 130px auto", alignItems: "end" }}>
          <div className="form-group">
            <label className="form-label">Aranacak İfade</label>
            <input
              type="text"
              className="form-control"
              placeholder="Başlık, akademisyen, anahtar kelime, TÜBİTAK, DOI..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Kategori</label>
            <select className="form-control" value={category} onChange={(e) => setCategory(e.target.value)}>
              {SEARCH_CATEGORIES.map((c) => (
                <option key={c.key} value={c.key}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Yıl (Opsiyonel)</label>
            <input
              type="number"
              className="form-control"
              placeholder="2025"
              value={year}
              onChange={(e) => setYear(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ height: 41 }}>
            <Search size={16} />
            Ara
          </button>
        </div>
      </form>

      {loading ? (
        <div className="empty-state">Arama sonuçları getiriliyor...</div>
      ) : totalCount === 0 ? (
        <div className="empty-state">Eşleşen kayıt bulunamadı. Farklı bir anahtar kelime deneyebilirsiniz.</div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 30 }}>
          {results.researchers?.length > 0 && (
            <section>
              <h2 className="section-title" style={{ marginBottom: 12 }}>
                Araştırmacılar ({results.researchers.length})
              </h2>
              <div className="grid-3">
                {results.researchers.map((res) => (
                  <Link to={`/researchers/${res.id}`} key={res.id} className="card card-hover">
                    <span className="badge badge-teal">{res.profile?.title}</span>
                    <h3 style={{ fontSize: "1.05rem", marginTop: 6 }}>{res.full_name}</h3>
                    <p style={{ fontSize: "0.85rem", color: "var(--text-light)" }}>{res.profile?.department}</p>
                    <div className="tags-row">
                      {(res.profile?.research_areas_list || []).slice(0, 3).map((a) => (
                        <span className="badge" key={a}>
                          {a}
                        </span>
                      ))}
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {results.groups?.length > 0 && (
            <section>
              <h2 className="section-title" style={{ marginBottom: 12 }}>
                Araştırma Grupları ({results.groups.length})
              </h2>
              <div className="grid-2">
                {results.groups.map((grp) => (
                  <Link to={`/groups/${grp.slug}`} key={grp.id} className="card card-hover">
                    <span className="badge badge-navy">{grp.short_code}</span>
                    <h3 style={{ fontSize: "1.06rem", marginTop: 6 }}>{grp.name}</h3>
                    <p style={{ fontSize: "0.86rem", color: "var(--text-muted)", marginTop: 4 }}>
                      {grp.description}
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {ACTIVITY_CATEGORIES.map((cat) => {
            const items = results[cat.key];
            if (!items || items.length === 0) return null;
            return (
              <section key={cat.key}>
                <h2 className="section-title" style={{ marginBottom: 12 }}>
                  {cat.label} ({items.length})
                </h2>
                <div className="grid-2">
                  {items.map((item) => (
                    <ActivityCard key={item.id} category={cat.key} item={item} />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}

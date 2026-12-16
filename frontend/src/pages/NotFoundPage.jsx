import { Home, Search } from "lucide-react";
import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div className="container section" style={{ maxWidth: 620, textAlign: "center", paddingTop: 72 }}>
      <div className="card" style={{ padding: 40 }}>
        <span className="badge badge-navy" style={{ marginBottom: 12 }}>
          404 Hata Kodu
        </span>
        <h1 className="section-title" style={{ fontSize: "1.9rem", marginBottom: 8 }}>
          Aradığınız Sayfa Bulunamadı
        </h1>
        <p className="section-subtitle" style={{ marginBottom: 24 }}>
          Bağlantı adresi hatalı olabilir veya ilgili kayıt yayından kaldırılmış olabilir.
        </p>
        <div style={{ display: "flex", justifyContent: "center", gap: 12, flexWrap: "wrap" }}>
          <Link to="/" className="btn btn-primary">
            <Home size={16} />
            Ana Sayfaya Dön
          </Link>
          <Link to="/search" className="btn btn-outline">
            <Search size={16} />
            Sistemde Ara
          </Link>
        </div>
      </div>
    </div>
  );
}

import { Link } from "react-router-dom";

const APP_VERSION = typeof __APP_VERSION__ !== "undefined" ? __APP_VERSION__ : "1.0.0";

export default function Footer() {
  return (
    <footer className="footer">
      <div
        className="container"
        style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 16 }}
      >
        <div>
          <strong style={{ color: "var(--header-text)", display: "block", marginBottom: 4 }}>
            BU Akademik — Akademik Veri Yönetim Sistemi (v{APP_VERSION})
          </strong>
          <span>
            Yazılım Mühendisliği Bitirme Projesi • Bilimsel çıktılar, araştırma grupları ve açık araştırmacı profilleri
          </span>
        </div>
        <div style={{ display: "flex", gap: 18, alignItems: "center" }}>
          <Link to="/researchers">Araştırmacılar</Link>
          <Link to="/groups">Araştırma Grupları</Link>
          <Link to="/search">Gelişmiş Arama</Link>
          <Link to="/login">Kontrol Paneli</Link>
        </div>
      </div>
    </footer>
  );
}

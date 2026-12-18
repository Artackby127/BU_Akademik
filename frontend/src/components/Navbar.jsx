import { useEffect, useState } from "react";
import { BookOpenCheck, Layers, LayoutDashboard, LogIn, LogOut, Moon, Search, Sun, Users } from "lucide-react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const THEME_STORAGE_KEY = "bu_akademik_theme";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY) || "light";
    } catch {
      return "light";
    }
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand">
          <span className="brand-badge">
            <BookOpenCheck size={20} />
          </span>
          <span>
            BU Akademik
            <span className="brand-sub">Akademik Veri Yönetim Sistemi</span>
          </span>
        </Link>

        <nav className="nav-links">
          <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            Ana Sayfa
          </NavLink>
          <NavLink to="/researchers" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            <Users size={15} style={{ verticalAlign: "-2px", marginRight: 5 }} />
            Araştırmacılar
          </NavLink>
          <NavLink to="/groups" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            <Layers size={15} style={{ verticalAlign: "-2px", marginRight: 5 }} />
            Araştırma Grupları
          </NavLink>
          <NavLink to="/search" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            <Search size={15} style={{ verticalAlign: "-2px", marginRight: 5 }} />
            Arama & Filtreleme
          </NavLink>
        </nav>

        <div className="nav-actions">
          <button
            type="button"
            onClick={toggleTheme}
            className="btn btn-ghost btn-sm"
            title={theme === "dark" ? "Açık temaya geç" : "Koyu temaya geç"}
            aria-label={theme === "dark" ? "Açık temaya geç" : "Koyu temaya geç"}
          >
            {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
          </button>

          {user ? (
            <>
              <Link to="/dashboard" className="btn btn-primary btn-sm">
                <LayoutDashboard size={15} />
                Kontrol Paneli
              </Link>
              <button type="button" onClick={handleLogout} className="btn btn-ghost btn-sm">
                <LogOut size={15} />
                Çıkış
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm">
                <LogIn size={15} />
                Akademisyen Girişi
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Kayıt Ol
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

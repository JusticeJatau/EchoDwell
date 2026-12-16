import { Link, NavLink, Outlet } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import Logo from "./Logo.jsx";
import { useAuthStore } from "../store/authStore.js";

export default function Layout() {
  const [open, setOpen] = useState(false);
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  return (
    <div className="app-shell">
      <header className="topbar">
        <Link to="/" className="brand-link" onClick={() => setOpen(false)}>
          <Logo />
        </Link>
        <nav className={open ? "nav open" : "nav"} aria-label="Main navigation">
          <NavLink to="/properties" onClick={() => setOpen(false)}>Find a home</NavLink>
          <NavLink to="/how-it-works" onClick={() => setOpen(false)}>How it works</NavLink>
          {user && (
            <>
              <NavLink
                to={
                  user.role === "platform_admin"
                    ? "/admin"
                    : user.role === "seeker"
                      ? "/account"
                      : "/dashboard"
                }
                onClick={() => setOpen(false)}
              >
                Dashboard
              </NavLink>
              {user.role !== "platform_admin" && (
                <>
                  <NavLink to="/messages" onClick={() => setOpen(false)}>Messages</NavLink>
                  {user.role === "seeker" && (
                    <NavLink to="/saved" onClick={() => setOpen(false)}>Saved homes</NavLink>
                  )}
                  <NavLink to="/inspections" onClick={() => setOpen(false)}>Inspections</NavLink>
                  {["owner", "agency_admin"].includes(user.role) && (
                    <NavLink to="/verification" onClick={() => setOpen(false)}>Verification</NavLink>
                  )}
                  {["owner", "agent", "agency_admin", "agency_agent"].includes(user.role) && (
                    <NavLink to="/agents" onClick={() => setOpen(false)}>Agents</NavLink>
                  )}
                </>
              )}
            </>
          )}
          {user ? (
            <button
              className="nav-button"
              onClick={() => {
                setOpen(false);
                logout();
              }}
            >
              Sign out
            </button>
          ) : (
            <>
              <NavLink to="/login" onClick={() => setOpen(false)}>Sign in</NavLink>
              <Link className="button small" to="/register" onClick={() => setOpen(false)}>
                List a property
              </Link>
            </>
          )}
        </nav>
        <button
          className="menu-button"
          aria-label="Toggle menu"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </header>
      <main>
        <Outlet />
      </main>
      <footer>
        <Logo />
        <p>Rental listings and property management.</p>
        <span>© {new Date().getFullYear()} EchoDwell</span>
      </footer>
    </div>
  );
}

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
        <Link to="/">
          <Logo />
        </Link>
        <nav className={open ? "nav open" : "nav"}>
          <NavLink to="/properties">Find a home</NavLink>
          <NavLink to="/how-it-works">How it works</NavLink>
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
              >
                Dashboard
              </NavLink>
              {user.role !== "platform_admin" && (
                <>
                  <NavLink to="/messages">Messages</NavLink>
                  {user.role === "seeker" && <NavLink to="/saved">Saved homes</NavLink>}
                  <NavLink to="/inspections">Inspections</NavLink>
                  {["owner", "agency_admin"].includes(user.role) && <NavLink to="/verification">Verification</NavLink>}
                  {["owner", "agent", "agency_admin", "agency_agent"].includes(user.role) && <NavLink to="/agents">Agents</NavLink>}
                </>
              )}
            </>
          )}
          {user ? (
            <button className="nav-button" onClick={logout}>
              Sign out
            </button>
          ) : (
            <>
              <NavLink to="/login">Sign in</NavLink>
              <Link className="button small" to="/register">
                List a property
              </Link>
            </>
          )}
        </nav>
        <button
          className="menu-button"
          aria-label="Toggle menu"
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

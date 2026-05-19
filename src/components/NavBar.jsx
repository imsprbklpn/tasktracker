import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../hooks/useTheme";

export default function NavBar() {
  const { isAuthenticated, currentUser, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <nav className="navbar">
      <div className="navBrand">Task Manager</div>

      <div className="navLinks">
        {isAuthenticated && (
          <>
            <NavLink
              to="/"
              end
              className={({ isActive }) => "navLink" + (isActive ? " navActive" : "")}
            >
              Home
            </NavLink>
            <NavLink
              to="/tasks"
              className={({ isActive }) => "navLink" + (isActive ? " navActive" : "")}
            >
              Tasks
            </NavLink>
            <NavLink
              to="/profile"
              className={({ isActive }) => "navLink" + (isActive ? " navActive" : "")}
            >
              Profile
            </NavLink>
          </>
        )}
      </div>

      <div className="navUser">
        <button
          type="button"
          className="themeToggle"
          onClick={toggleTheme}
          title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
        >
          {theme === "dark" ? "Light" : "Dark"}
        </button>

        {isAuthenticated ? (
          <>
            <span className="navUserName">{currentUser.name}</span>
            <button className="btn navLogoutBtn" onClick={logout}>
              Log out
            </button>
          </>
        ) : (
          <NavLink
            to="/login"
            className={({ isActive }) => "navLink" + (isActive ? " navActive" : "")}
          >
            Log in
          </NavLink>
        )}
      </div>
    </nav>
  );
}

import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useForm } from "../hooks/useForm";

function validateLogin(values) {
  const errors = {};
  if (!values.email.trim()) errors.email = "Email is required";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim()))
    errors.email = "Enter a valid email";
  if (!values.password) errors.password = "Password is required";
  return errors;
}

function validateRegister(values) {
  const errors = {};
  if (!values.name.trim()) errors.name = "Name is required";
  else if (values.name.trim().length < 2) errors.name = "Use at least 2 characters";
  if (!values.email.trim()) errors.email = "Email is required";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim()))
    errors.email = "Enter a valid email";
  if (!values.password) errors.password = "Password is required";
  else if (values.password.length < 6) errors.password = "Use at least 6 characters";
  if (values.confirm !== values.password) errors.confirm = "Passwords do not match";
  return errors;
}

function LoginForm({ onSwitch }) {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/";

  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);
  const { values, errors, touched, handleChange, handleBlur, validateAll } =
    useForm({ email: "", password: "" }, validateLogin);

  async function submit(e) {
    e.preventDefault();
    setServerError("");
    if (!validateAll()) return;
    setLoading(true);
    try {
      const result = await login({ email: values.email, password: values.password });
      if (!result.ok) { setServerError(result.error); return; }
      if (result.requires2FA) { navigate("/2fa"); return; }
      navigate(from, { replace: true });
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="authForm" onSubmit={submit}>
      <h2 className="authTitle">Welcome back</h2>
      <p className="authSub">Log in to manage your tasks.</p>

      {serverError && <div className="authError">{serverError}</div>}

      <label className="label">
        Email
        <input
          className={`input ${errors.email && touched.email ? "inputError" : touched.email && !errors.email ? "inputOk" : ""}`}
          type="email"
          placeholder="you@example.com"
          value={values.email}
          onChange={(e) => handleChange("email", e.target.value)}
          onBlur={() => handleBlur("email")}
        />
        {errors.email && touched.email && <span className="fieldError">{errors.email}</span>}
      </label>

      <label className="label">
        Password
        <input
          className={`input ${errors.password && touched.password ? "inputError" : touched.password && !errors.password ? "inputOk" : ""}`}
          type="password"
          placeholder="Enter your password"
          value={values.password}
          onChange={(e) => handleChange("password", e.target.value)}
          onBlur={() => handleBlur("password")}
        />
        {errors.password && touched.password && <span className="fieldError">{errors.password}</span>}
      </label>

      <button className="btn primary authBtn" type="submit" disabled={loading}>
        {loading ? "Sending code..." : "Log in"}
      </button>

      <p className="authSwitch">
        No account?{" "}
        <button type="button" className="authLink" onClick={onSwitch}>
          Create one
        </button>
      </p>
    </form>
  );
}

function RegisterForm({ onSwitch }) {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [serverError, setServerError] = useState("");
  const { values, errors, touched, handleChange, handleBlur, validateAll } =
    useForm({ name: "", email: "", password: "", confirm: "" }, validateRegister);

  function submit(e) {
    e.preventDefault();
    setServerError("");
    if (!validateAll()) return;
    const result = register({ name: values.name, email: values.email, password: values.password });
    if (!result.ok) { setServerError(result.error); return; }
    navigate("/", { replace: true });
  }

  return (
    <form className="authForm" onSubmit={submit}>
      <h2 className="authTitle">Create account</h2>
      <p className="authSub">Start managing tasks with a focused workspace.</p>

      {serverError && <div className="authError">{serverError}</div>}

      <label className="label">
        Name
        <input
          className={`input ${errors.name && touched.name ? "inputError" : touched.name && !errors.name ? "inputOk" : ""}`}
          placeholder="Your name"
          value={values.name}
          onChange={(e) => handleChange("name", e.target.value)}
          onBlur={() => handleBlur("name")}
        />
        {errors.name && touched.name && <span className="fieldError">{errors.name}</span>}
      </label>

      <label className="label">
        Email
        <input
          className={`input ${errors.email && touched.email ? "inputError" : touched.email && !errors.email ? "inputOk" : ""}`}
          type="email"
          placeholder="you@example.com"
          value={values.email}
          onChange={(e) => handleChange("email", e.target.value)}
          onBlur={() => handleBlur("email")}
        />
        {errors.email && touched.email && <span className="fieldError">{errors.email}</span>}
      </label>

      <label className="label">
        Password
        <input
          className={`input ${errors.password && touched.password ? "inputError" : touched.password && !errors.password ? "inputOk" : ""}`}
          type="password"
          placeholder="At least 6 characters"
          value={values.password}
          onChange={(e) => handleChange("password", e.target.value)}
          onBlur={() => handleBlur("password")}
        />
        {errors.password && touched.password && <span className="fieldError">{errors.password}</span>}
      </label>

      <label className="label">
        Confirm password
        <input
          className={`input ${errors.confirm && touched.confirm ? "inputError" : touched.confirm && !errors.confirm ? "inputOk" : ""}`}
          type="password"
          placeholder="Repeat your password"
          value={values.confirm}
          onChange={(e) => handleChange("confirm", e.target.value)}
          onBlur={() => handleBlur("confirm")}
        />
        {errors.confirm && touched.confirm && <span className="fieldError">{errors.confirm}</span>}
      </label>

      <button className="btn primary authBtn" type="submit">Create account</button>

      <p className="authSwitch">
        Already have an account?{" "}
        <button type="button" className="authLink" onClick={onSwitch}>
          Log in
        </button>
      </p>
    </form>
  );
}

export default function LoginPage() {
  const [mode, setMode] = useState("login");

  return (
    <div className="authPage">
      <div className="authCard card">
        <div className="authLogo">Task Manager</div>
        {mode === "login"
          ? <LoginForm onSwitch={() => setMode("register")} />
          : <RegisterForm onSwitch={() => setMode("login")} />
        }
      </div>
    </div>
  );
}

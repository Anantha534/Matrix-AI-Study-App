import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, Lock, Mail } from "lucide-react";
import API, { getApiErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";
import AuthLayout, {
  AuthAlert,
  AuthInput,
  AuthSubmitButton,
  PasswordInput,
  validateEmail,
} from "../components/AuthLayout";

function Login({ onLogin }) {
  const navigate = useNavigate();
  const location = useLocation();
  const auth = useAuth();
  const handleAuthLogin = onLogin || auth?.login;

  const [form, setForm] = useState({ email: "", password: "" });
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(() => location.state?.message || "");

  if (auth?.ready && auth?.isLoggedIn) {
    return <Navigate to="/" replace />;
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: "" }));
    }
    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");

    const nextErrors = {};
    const emailErr = validateEmail(form.email);
    if (emailErr) nextErrors.email = emailErr;
    if (!form.password) nextErrors.password = "Password is required.";

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }

    setLoading(true);
    try {
      const response = await API.post("/auth/login", {
        email: form.email.trim().toLowerCase(),
        password: form.password,
      });
      const data = response.data;
      if (handleAuthLogin) {
        handleAuthLogin(data);
      } else {
        localStorage.setItem("token", data.token);
        localStorage.setItem(
          "user",
          JSON.stringify({ id: data.id, name: data.name, email: data.email })
        );
      }
      navigate("/", { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, "Invalid email or password."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to access your PDFs, smart notes, and study progress."
      footer={
        <>
          Don&apos;t have an account?{" "}
          <Link
            to="/signup"
            style={{ color: "#67E8F9", fontWeight: 700, textDecoration: "none" }}
          >
            Create account
          </Link>
        </>
      }
    >
      <AuthAlert type="success">{notice}</AuthAlert>
      <AuthAlert type="error">{error}</AuthAlert>

      <form onSubmit={handleSubmit} noValidate>
        <AuthInput
          id="email"
          label="Email Address"
          type="email"
          value={form.email}
          onChange={handleChange}
          placeholder="you@example.com"
          autoComplete="email"
          icon={Mail}
          error={fieldErrors.email}
          disabled={loading}
        />

        <PasswordInput
          id="password"
          label="Password"
          value={form.password}
          onChange={handleChange}
          placeholder="Enter your password"
          autoComplete="current-password"
          icon={Lock}
          error={fieldErrors.password}
          disabled={loading}
          labelRight={
            <Link
              to="/forgot-password"
              style={{
                fontSize: "12px",
                color: "#A78BFA",
                textDecoration: "none",
                fontWeight: 600,
              }}
            >
              Forgot password?
            </Link>
          }
        />

        <div style={{ marginTop: "8px" }}>
          <AuthSubmitButton loading={loading} loadingText="Signing in...">
            <span>Sign In</span>
            <ArrowRight size={17} />
          </AuthSubmitButton>
        </div>
      </form>
    </AuthLayout>
  );
}

export default Login;

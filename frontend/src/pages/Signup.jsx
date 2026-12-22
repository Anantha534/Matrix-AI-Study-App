import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { ArrowRight, Lock, Mail, User } from "lucide-react";
import API, { getApiErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";
import AuthLayout, {
  AuthAlert,
  AuthInput,
  AuthSubmitButton,
  PasswordChecklist,
  PasswordInput,
  validateEmail,
  validatePassword,
} from "../components/AuthLayout";

function Signup({ onLogin }) {
  const navigate = useNavigate();
  const auth = useAuth();
  const handleAuthLogin = onLogin || auth?.login;

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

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

    const nextErrors = {};
    const trimmedName = form.name.trim();
    if (!trimmedName || trimmedName.length < 2) {
      nextErrors.name = "Name must be at least 2 characters.";
    } else if (trimmedName.length > 50) {
      nextErrors.name = "Name must be under 50 characters.";
    }

    const emailErr = validateEmail(form.email);
    if (emailErr) nextErrors.email = emailErr;

    const passErr = validatePassword(form.password);
    if (passErr) nextErrors.password = passErr;

    if (!form.confirmPassword) {
      nextErrors.confirmPassword = "Please confirm your password.";
    } else if (form.password !== form.confirmPassword) {
      nextErrors.confirmPassword = "Passwords do not match.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }

    setLoading(true);
    try {
      const response = await API.post("/auth/signup", {
        name: trimmedName,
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
      setError(getApiErrorMessage(err, "Unable to create account. Please try again."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Start turning your study PDFs into smart notes and quizzes."
      footer={
        <>
          Already have an account?{" "}
          <Link
            to="/login"
            style={{ color: "#A78BFA", fontWeight: 700, textDecoration: "none" }}
          >
            Sign in
          </Link>
        </>
      }
    >
      <AuthAlert type="error">{error}</AuthAlert>

      <form onSubmit={handleSubmit} noValidate>
        <AuthInput
          id="name"
          label="Full Name"
          type="text"
          value={form.name}
          onChange={handleChange}
          placeholder="Your full name"
          autoComplete="name"
          maxLength={50}
          icon={User}
          error={fieldErrors.name}
          disabled={loading}
        />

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
          placeholder="Create a strong password"
          autoComplete="new-password"
          icon={Lock}
          error={fieldErrors.password}
          disabled={loading}
        />

        <PasswordChecklist password={form.password} />

        <PasswordInput
          id="confirmPassword"
          label="Confirm Password"
          value={form.confirmPassword}
          onChange={handleChange}
          placeholder="Re-enter your password"
          autoComplete="new-password"
          icon={Lock}
          error={fieldErrors.confirmPassword}
          disabled={loading}
        />

        <div style={{ marginTop: "6px" }}>
          <AuthSubmitButton loading={loading} loadingText="Creating account...">
            <span>Create Account</span>
            <ArrowRight size={17} />
          </AuthSubmitButton>
        </div>
      </form>
    </AuthLayout>
  );
}

export default Signup;

import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check, Copy, Mail } from "lucide-react";
import API, { getApiErrorMessage } from "../services/api";
import AuthLayout, {
  AuthAlert,
  AuthInput,
  AuthSubmitButton,
  validateEmail,
} from "../components/AuthLayout";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setResult(null);

    const emailErr = validateEmail(email);
    if (emailErr) {
      setFieldError(emailErr);
      return;
    }
    setFieldError("");
    setLoading(true);

    try {
      const response = await API.post("/auth/forgot-password", {
        email: email.trim().toLowerCase(),
      });
      setResult(response.data);
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to process password reset request."));
    } finally {
      setLoading(false);
    }
  };

  const handleCopyToken = async () => {
    if (!result?.dev_reset_token) return;
    try {
      await navigator.clipboard.writeText(result.dev_reset_token);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures in restricted browser contexts
    }
  };

  return (
    <AuthLayout
      title="Forgot password?"
      subtitle="Enter your account email and we'll send you a secure password reset link."
      footer={
        <Link
          to="/login"
          style={{
            color: "#67E8F9",
            fontWeight: 600,
            textDecoration: "none",
            display: "inline-flex",
            alignItems: "center",
            gap: "6px",
          }}
        >
          <ArrowLeft size={15} />
          Back to Sign In
        </Link>
      }
    >
      <AuthAlert type="error">{error}</AuthAlert>

      {result && (
        <>
          <AuthAlert type="success">
            {result.message}
          </AuthAlert>

          {result.dev_reset_token && (
            <div
              style={{
                padding: "16px",
                borderRadius: "14px",
                background: "rgba(6, 182, 212, 0.08)",
                border: "1px solid rgba(103, 232, 249, 0.3)",
                marginBottom: "20px",
              }}
            >
              <div
                style={{
                  fontSize: "12px",
                  fontWeight: 700,
                  color: "#67E8F9",
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                  marginBottom: "6px",
                }}
              >
                Development Mode Preview
              </div>
              <p style={{ margin: "0 0 12px", fontSize: "13px", color: "#CBD5E1", lineHeight: 1.5 }}>
                SMTP email delivery is not configured on this environment. Use the button below to continue resetting your password.
              </p>
              <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                <Link
                  to={`/reset-password?token=${encodeURIComponent(result.dev_reset_token)}`}
                  style={{
                    padding: "10px 16px",
                    borderRadius: "10px",
                    background: "linear-gradient(90deg, #8B5CF6, #06B6D4)",
                    color: "#FFFFFF",
                    fontSize: "13px",
                    fontWeight: 700,
                    textDecoration: "none",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                  }}
                >
                  Open Reset Form
                  <ArrowRight size={15} />
                </Link>
                <button
                  type="button"
                  onClick={handleCopyToken}
                  style={{
                    padding: "10px 14px",
                    borderRadius: "10px",
                    background: "rgba(255, 255, 255, 0.06)",
                    border: "1px solid rgba(255, 255, 255, 0.14)",
                    color: "#E2E8F0",
                    fontSize: "13px",
                    fontWeight: 600,
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                  }}
                >
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                  {copied ? "Copied" : "Copy Token"}
                </button>
              </div>
            </div>
          )}
        </>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <AuthInput
          id="email"
          label="Email Address"
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (fieldError) setFieldError("");
            if (error) setError("");
          }}
          placeholder="you@example.com"
          autoComplete="email"
          icon={Mail}
          error={fieldError}
          disabled={loading}
        />

        <AuthSubmitButton loading={loading} loadingText="Sending reset link...">
          <span>Send Reset Link</span>
          <ArrowRight size={17} />
        </AuthSubmitButton>
      </form>
    </AuthLayout>
  );
}

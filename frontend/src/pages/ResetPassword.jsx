import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, KeyRound, Loader2, Lock } from "lucide-react";
import API, { getApiErrorMessage } from "../services/api";
import AuthLayout, {
  AuthAlert,
  AuthInput,
  AuthSubmitButton,
  PasswordChecklist,
  PasswordInput,
  validatePassword,
} from "../components/AuthLayout";

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const urlToken = (searchParams.get("token") || "").trim();

  const [token, setToken] = useState(urlToken);
  const [verifying, setVerifying] = useState(Boolean(urlToken));
  const [tokenValid, setTokenValid] = useState(false);
  const [maskedEmail, setMaskedEmail] = useState("");
  const [verifyError, setVerifyError] = useState("");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!urlToken) {
      setVerifying(false);
      return undefined;
    }

    let active = true;
    setVerifying(true);
    setVerifyError("");

    API.post("/auth/verify-reset-token", { token: urlToken })
      .then((res) => {
        if (!active) return;
        setTokenValid(true);
        setMaskedEmail(res.data?.masked_email || "");
      })
      .catch((err) => {
        if (!active) return;
        setTokenValid(false);
        setVerifyError(
          getApiErrorMessage(err, "This password reset link is invalid or has expired.")
        );
      })
      .finally(() => {
        if (active) setVerifying(false);
      });

    return () => {
      active = false;
    };
  }, [urlToken]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const nextErrors = {};
    if (!token.trim()) {
      nextErrors.token = "Reset token is required.";
    }
    const passErr = validatePassword(password);
    if (passErr) nextErrors.password = passErr;

    if (!confirmPassword) {
      nextErrors.confirmPassword = "Please confirm your new password.";
    } else if (password !== confirmPassword) {
      nextErrors.confirmPassword = "Passwords do not match.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }

    setLoading(true);
    try {
      const response = await API.post("/auth/reset-password", {
        token: token.trim(),
        new_password: password,
      });
      const msg =
        response.data?.message ||
        "Your password has been reset successfully. You can now sign in.";
      setSuccess(msg);
      setPassword("");
      setConfirmPassword("");
      setTimeout(() => {
        navigate("/login", { replace: true, state: { message: msg } });
      }, 1800);
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to reset password. Please request a new link."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Set new password"
      subtitle={
        maskedEmail
          ? `Resetting password for ${maskedEmail}`
          : "Choose a strong new password for your Matrix AI account."
      }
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
      {verifying ? (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "36px 16px",
            gap: "12px",
            color: "#94A3B8",
            fontSize: "14px",
          }}
        >
          <Loader2 size={24} color="#67E8F9" style={{ animation: "matrixAuthSpin 0.9s linear infinite" }} />
          <span>Verifying reset link...</span>
        </div>
      ) : verifyError ? (
        <div>
          <AuthAlert type="error">{verifyError}</AuthAlert>
          <Link
            to="/forgot-password"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
              width: "100%",
              padding: "13px 18px",
              borderRadius: "12px",
              background: "linear-gradient(90deg, #8B5CF6, #06B6D4)",
              color: "#FFFFFF",
              fontWeight: 700,
              fontSize: "14px",
              textDecoration: "none",
            }}
          >
            Request a New Reset Link
            <ArrowRight size={16} />
          </Link>
        </div>
      ) : success ? (
        <div>
          <AuthAlert type="success">{success}</AuthAlert>
          <Link
            to="/login"
            state={{ message: success }}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
              width: "100%",
              padding: "13px 18px",
              borderRadius: "12px",
              background: "linear-gradient(90deg, #8B5CF6, #06B6D4)",
              color: "#FFFFFF",
              fontWeight: 700,
              fontSize: "14px",
              textDecoration: "none",
            }}
          >
            Continue to Sign In
            <ArrowRight size={16} />
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate>
          <AuthAlert type="error">{error}</AuthAlert>

          {!tokenValid && (
            <AuthInput
              id="token"
              label="Reset Token"
              type="text"
              value={token}
              onChange={(e) => {
                setToken(e.target.value);
                if (fieldErrors.token) setFieldErrors((prev) => ({ ...prev, token: "" }));
              }}
              placeholder="Paste the reset token from your email"
              autoComplete="off"
              icon={KeyRound}
              error={fieldErrors.token}
              disabled={loading}
            />
          )}

          <PasswordInput
            id="password"
            label="New Password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: "" }));
              if (error) setError("");
            }}
            placeholder="Create a strong new password"
            autoComplete="new-password"
            icon={Lock}
            error={fieldErrors.password}
            disabled={loading}
          />

          <PasswordChecklist password={password} />

          <PasswordInput
            id="confirmPassword"
            label="Confirm New Password"
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              if (fieldErrors.confirmPassword) {
                setFieldErrors((prev) => ({ ...prev, confirmPassword: "" }));
              }
              if (error) setError("");
            }}
            placeholder="Re-enter your new password"
            autoComplete="new-password"
            icon={Lock}
            error={fieldErrors.confirmPassword}
            disabled={loading}
          />

          <AuthSubmitButton loading={loading} loadingText="Updating password...">
            <span>Reset Password</span>
            <ArrowRight size={17} />
          </AuthSubmitButton>
        </form>
      )}
    </AuthLayout>
  );
}

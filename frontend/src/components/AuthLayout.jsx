import { useState } from "react";
import { motion } from "framer-motion";
import {
  AlertCircle,
  Brain,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  Info,
  Loader2,
  Sparkles,
} from "lucide-react";

const FEATURES = [
  {
    icon: FileText,
    title: "PDF-to-Smart Notes",
    desc: "Distill textbooks and lecture slides into concise summaries and flashcards.",
  },
  {
    icon: Brain,
    title: "Adaptive Quiz Arena",
    desc: "Generate difficulty-tuned practice quizzes grounded in your own documents.",
  },
  {
    icon: Sparkles,
    title: "Grounded AI Tutor",
    desc: "Ask follow-up questions with context-aware explanations powered by Gemini.",
  },
];

export const PASSWORD_RULES = [
  { id: "length", label: "At least 8 characters", test: (v) => v.length >= 8 },
  { id: "upper", label: "One uppercase letter (A–Z)", test: (v) => /[A-Z]/.test(v) },
  { id: "number", label: "One number (0–9)", test: (v) => /\d/.test(v) },
  {
    id: "maxBytes",
    label: "72 characters or fewer",
    test: (v) => v.length > 0 && new TextEncoder().encode(v).length <= 72,
  },
];

export function validatePassword(value) {
  if (!value) return "Password is required.";
  if (value.length < 8) return "Password must be at least 8 characters.";
  if (new TextEncoder().encode(value).length > 72) {
    return "Password must be 72 characters or fewer.";
  }
  if (!/[A-Z]/.test(value)) return "Password must contain at least one uppercase letter.";
  if (!/\d/.test(value)) return "Password must contain at least one number.";
  return "";
}

export function validateEmail(value) {
  const trimmed = (value || "").trim();
  if (!trimmed) return "Email address is required.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    return "Please enter a valid email address.";
  }
  return "";
}

export function AuthAlert({ type = "error", children }) {
  if (!children) return null;

  const styles = {
    error: {
      bg: "rgba(239, 68, 68, 0.12)",
      border: "rgba(248, 113, 113, 0.35)",
      color: "#FCA5A5",
      Icon: AlertCircle,
    },
    success: {
      bg: "rgba(16, 185, 129, 0.12)",
      border: "rgba(52, 211, 153, 0.35)",
      color: "#6EE7B7",
      Icon: CheckCircle2,
    },
    info: {
      bg: "rgba(6, 182, 212, 0.1)",
      border: "rgba(103, 232, 249, 0.3)",
      color: "#A5F3FC",
      Icon: Info,
    },
  };

  const theme = styles[type] || styles.error;
  const IconComponent = theme.Icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      role={type === "error" ? "alert" : "status"}
      style={{
        display: "flex",
        alignItems: "flex-start",
        gap: "10px",
        padding: "12px 14px",
        borderRadius: "12px",
        background: theme.bg,
        border: `1px solid ${theme.border}`,
        color: theme.color,
        fontSize: "13.5px",
        lineHeight: 1.5,
        marginBottom: "20px",
      }}
    >
      <IconComponent size={17} style={{ flexShrink: 0, marginTop: "2px" }} />
      <div style={{ flex: 1 }}>{children}</div>
    </motion.div>
  );
}

export function AuthInput({
  id,
  label,
  type = "text",
  value,
  onChange,
  placeholder,
  autoComplete,
  error,
  disabled,
  icon: Icon,
  labelRight,
  maxLength,
}) {
  const [focused, setFocused] = useState(false);

  return (
    <div style={{ marginBottom: "18px" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "7px",
        }}
      >
        <label
          htmlFor={id}
          style={{
            fontSize: "12px",
            fontWeight: 600,
            color: "#94A3B8",
            letterSpacing: "0.06em",
            textTransform: "uppercase",
          }}
        >
          {label}
        </label>
        {labelRight}
      </div>
      <div style={{ position: "relative" }}>
        {Icon && (
          <Icon
            size={17}
            style={{
              position: "absolute",
              left: "14px",
              top: "50%",
              transform: "translateY(-50%)",
              color: focused ? "#67E8F9" : "#64748B",
              pointerEvents: "none",
              transition: "color 0.2s",
            }}
          />
        )}
        <input
          id={id}
          name={id}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          disabled={disabled}
          maxLength={maxLength}
          aria-invalid={Boolean(error)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={{
            width: "100%",
            padding: Icon ? "13px 16px 13px 42px" : "13px 16px",
            background: focused ? "rgba(15, 23, 42, 0.9)" : "rgba(255, 255, 255, 0.04)",
            border: error
              ? "1px solid rgba(248, 113, 113, 0.65)"
              : focused
                ? "1px solid rgba(103, 232, 249, 0.55)"
                : "1px solid rgba(255, 255, 255, 0.1)",
            boxShadow: focused
              ? error
                ? "0 0 0 3px rgba(248, 113, 113, 0.15)"
                : "0 0 0 3px rgba(103, 232, 249, 0.12)"
              : "none",
            borderRadius: "12px",
            color: "#F8FAFC",
            fontSize: "14.5px",
            outline: "none",
            boxSizing: "border-box",
            transition: "all 0.2s ease",
            opacity: disabled ? 0.65 : 1,
          }}
        />
      </div>
      {error && (
        <p style={{ color: "#FCA5A5", fontSize: "12px", margin: "6px 0 0 2px" }}>{error}</p>
      )}
    </div>
  );
}

export function PasswordInput({
  id,
  label,
  value,
  onChange,
  placeholder,
  autoComplete,
  error,
  disabled,
  icon: Icon,
  labelRight,
}) {
  const [show, setShow] = useState(false);
  const [focused, setFocused] = useState(false);

  return (
    <div style={{ marginBottom: "18px" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "7px",
        }}
      >
        <label
          htmlFor={id}
          style={{
            fontSize: "12px",
            fontWeight: 600,
            color: "#94A3B8",
            letterSpacing: "0.06em",
            textTransform: "uppercase",
          }}
        >
          {label}
        </label>
        {labelRight}
      </div>
      <div style={{ position: "relative" }}>
        {Icon && (
          <Icon
            size={17}
            style={{
              position: "absolute",
              left: "14px",
              top: "50%",
              transform: "translateY(-50%)",
              color: focused ? "#67E8F9" : "#64748B",
              pointerEvents: "none",
              transition: "color 0.2s",
            }}
          />
        )}
        <input
          id={id}
          name={id}
          type={show ? "text" : "password"}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={{
            width: "100%",
            padding: Icon ? "13px 44px 13px 42px" : "13px 44px 13px 16px",
            background: focused ? "rgba(15, 23, 42, 0.9)" : "rgba(255, 255, 255, 0.04)",
            border: error
              ? "1px solid rgba(248, 113, 113, 0.65)"
              : focused
                ? "1px solid rgba(103, 232, 249, 0.55)"
                : "1px solid rgba(255, 255, 255, 0.1)",
            boxShadow: focused
              ? error
                ? "0 0 0 3px rgba(248, 113, 113, 0.15)"
                : "0 0 0 3px rgba(103, 232, 249, 0.12)"
              : "none",
            borderRadius: "12px",
            color: "#F8FAFC",
            fontSize: "14.5px",
            outline: "none",
            boxSizing: "border-box",
            transition: "all 0.2s ease",
            opacity: disabled ? 0.65 : 1,
          }}
        />
        <button
          type="button"
          onClick={() => setShow((prev) => !prev)}
          disabled={disabled}
          aria-label={show ? "Hide password" : "Show password"}
          style={{
            position: "absolute",
            right: "10px",
            top: "50%",
            transform: "translateY(-50%)",
            background: "transparent",
            border: "none",
            color: "#94A3B8",
            cursor: disabled ? "not-allowed" : "pointer",
            padding: "6px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: "8px",
          }}
        >
          {show ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      </div>
      {error && (
        <p style={{ color: "#FCA5A5", fontSize: "12px", margin: "6px 0 0 2px" }}>{error}</p>
      )}
    </div>
  );
}

export function PasswordChecklist({ password }) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(175px, 1fr))",
        gap: "6px 12px",
        margin: "-6px 0 18px",
        padding: "10px 12px",
        borderRadius: "10px",
        background: "rgba(255, 255, 255, 0.025)",
        border: "1px solid rgba(255, 255, 255, 0.06)",
      }}
    >
      {PASSWORD_RULES.map((rule) => {
        const passed = rule.test(password);
        return (
          <div
            key={rule.id}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              fontSize: "11.5px",
              color: passed ? "#6EE7B7" : "#64748B",
              transition: "color 0.2s ease",
            }}
          >
            <span
              style={{
                width: "14px",
                height: "14px",
                borderRadius: "50%",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                background: passed ? "rgba(16, 185, 129, 0.2)" : "rgba(100, 116, 139, 0.2)",
                flexShrink: 0,
              }}
            >
              {passed && <Check size={9} strokeWidth={3} />}
            </span>
            {rule.label}
          </div>
        );
      })}
    </div>
  );
}

export function AuthSubmitButton({ loading, loadingText, children }) {
  return (
    <motion.button
      type="submit"
      whileHover={loading ? {} : { scale: 1.015, y: -1 }}
      whileTap={loading ? {} : { scale: 0.985 }}
      disabled={loading}
      style={{
        width: "100%",
        padding: "14px 20px",
        background: loading
          ? "rgba(139, 92, 246, 0.35)"
          : "linear-gradient(90deg, #8B5CF6, #06B6D4)",
        border: "none",
        borderRadius: "12px",
        color: loading ? "#CBD5E1" : "#FFFFFF",
        fontSize: "14.5px",
        fontWeight: 700,
        letterSpacing: "0.02em",
        cursor: loading ? "not-allowed" : "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "8px",
        boxShadow: loading ? "none" : "0 8px 28px rgba(124, 58, 237, 0.32)",
        transition: "opacity 0.2s ease, box-shadow 0.2s ease",
      }}
    >
      {loading ? (
        <>
          <Loader2 size={17} style={{ animation: "matrixAuthSpin 0.9s linear infinite" }} />
          <span>{loadingText}</span>
        </>
      ) : (
        children
      )}
    </motion.button>
  );
}

export default function AuthLayout({ title, subtitle, footer, children }) {
  return (
    <div className="matrix-auth-root">
      <style>{`
        @keyframes matrixAuthSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .matrix-auth-root {
          min-height: 100vh;
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px 16px;
          position: relative;
          overflow: hidden;
          background:
            radial-gradient(ellipse 80% 50% at 15% 10%, rgba(124, 58, 237, 0.22), transparent 60%),
            radial-gradient(ellipse 70% 50% at 85% 90%, rgba(6, 182, 212, 0.18), transparent 60%),
            #050816;
          color: #F8FAFC;
          font-family: 'DM Sans', system-ui, -apple-system, sans-serif;
          box-sizing: border-box;
        }
        .matrix-auth-grid-bg {
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(rgba(148, 163, 184, 0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(148, 163, 184, 0.04) 1px, transparent 1px);
          background-size: 48px 48px;
          mask-image: radial-gradient(circle at center, black 35%, transparent 85%);
          pointer-events: none;
        }
        .matrix-auth-shell {
          width: 100%;
          max-width: 960px;
          display: grid;
          grid-template-columns: 1.05fr 0.95fr;
          border-radius: 26px;
          overflow: hidden;
          background: rgba(9, 13, 30, 0.84);
          border: 1px solid rgba(103, 232, 249, 0.16);
          backdrop-filter: blur(22px);
          box-shadow:
            0 30px 90px rgba(0, 0, 0, 0.55),
            0 0 60px rgba(124, 58, 237, 0.12);
          position: relative;
          z-index: 2;
        }
        .matrix-auth-brand {
          padding: 48px 44px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          background:
            radial-gradient(circle at top left, rgba(139, 92, 246, 0.2), transparent 55%),
            radial-gradient(circle at bottom right, rgba(6, 182, 212, 0.15), transparent 55%),
            rgba(15, 23, 42, 0.45);
          border-right: 1px solid rgba(255, 255, 255, 0.07);
        }
        .matrix-auth-card {
          padding: 44px 40px;
          position: relative;
        }
        .matrix-auth-mobile-logo {
          display: none;
          align-items: center;
          gap: 10px;
          margin-bottom: 24px;
        }
        @media (max-width: 840px) {
          .matrix-auth-shell {
            grid-template-columns: 1fr;
            max-width: 460px;
          }
          .matrix-auth-brand {
            display: none;
          }
          .matrix-auth-card {
            padding: 36px 26px;
          }
          .matrix-auth-mobile-logo {
            display: flex;
          }
        }
      `}</style>

      <div className="matrix-auth-grid-bg" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="matrix-auth-shell"
      >
        {/* Top gradient accent bar */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "2px",
            background: "linear-gradient(90deg, #8B5CF6, #67E8F9, #8B5CF6)",
            zIndex: 3,
          }}
        />

        {/* Desktop Brand & Feature Panel */}
        <aside className="matrix-auth-brand">
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "40px" }}>
              <div
                style={{
                  width: "44px",
                  height: "44px",
                  borderRadius: "13px",
                  background: "linear-gradient(135deg, #8B5CF6, #67E8F9)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "20px",
                  fontWeight: 900,
                  color: "#050816",
                  fontFamily: "'Syne', sans-serif",
                  boxShadow: "0 0 24px rgba(103, 232, 249, 0.3)",
                }}
              >
                M
              </div>
              <div>
                <div
                  style={{
                    fontFamily: "'Syne', sans-serif",
                    fontSize: "19px",
                    fontWeight: 800,
                    letterSpacing: "-0.01em",
                    color: "#F8FAFC",
                  }}
                >
                  Matrix AI
                </div>
                <div style={{ fontSize: "12px", color: "#67E8F9", letterSpacing: "0.08em" }}>
                  STUDY TUTOR
                </div>
              </div>
            </div>

            <h2
              style={{
                fontFamily: "'Syne', sans-serif",
                fontSize: "30px",
                fontWeight: 800,
                lineHeight: 1.2,
                margin: "0 0 14px",
                color: "#FFFFFF",
              }}
            >
              Master any PDF with your{" "}
              <span
                style={{
                  background: "linear-gradient(90deg, #67E8F9, #A78BFA)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                AI study partner
              </span>
            </h2>
            <p style={{ color: "#94A3B8", fontSize: "14.5px", lineHeight: 1.65, margin: "0 0 32px" }}>
              Upload lectures, generate structured notes, test yourself with adaptive quizzes, and keep everything synced to your account.
            </p>

            <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
              {FEATURES.map(({ icon: Icon, title: featTitle, desc }) => (
                <div key={featTitle} style={{ display: "flex", gap: "12px", alignItems: "flex-start" }}>
                  <div
                    style={{
                      width: "36px",
                      height: "36px",
                      borderRadius: "10px",
                      background: "rgba(103, 232, 249, 0.1)",
                      border: "1px solid rgba(103, 232, 249, 0.2)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#67E8F9",
                      flexShrink: 0,
                    }}
                  >
                    <Icon size={17} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: "14px", color: "#F1F5F9" }}>
                      {featTitle}
                    </div>
                    <div style={{ fontSize: "12.5px", color: "#94A3B8", lineHeight: 1.45, marginTop: "2px" }}>
                      {desc}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div
            style={{
              marginTop: "36px",
              paddingTop: "18px",
              borderTop: "1px solid rgba(255, 255, 255, 0.08)",
              fontSize: "12px",
              color: "#64748B",
            }}
          >
            Secured with bcrypt password hashing &amp; JWT sessions
          </div>
        </aside>

        {/* Auth Form Card */}
        <main className="matrix-auth-card">
          <div className="matrix-auth-mobile-logo">
            <div
              style={{
                width: "36px",
                height: "36px",
                borderRadius: "10px",
                background: "linear-gradient(135deg, #8B5CF6, #67E8F9)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 900,
                color: "#050816",
                fontFamily: "'Syne', sans-serif",
              }}
            >
              M
            </div>
            <span style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: "17px" }}>
              Matrix AI
            </span>
          </div>

          <div style={{ marginBottom: "26px" }}>
            <h1
              style={{
                fontFamily: "'Syne', sans-serif",
                fontSize: "26px",
                fontWeight: 800,
                margin: "0 0 6px",
                color: "#FFFFFF",
              }}
            >
              {title}
            </h1>
            <p style={{ margin: 0, color: "#94A3B8", fontSize: "14px", lineHeight: 1.5 }}>
              {subtitle}
            </p>
          </div>

          {children}

          {footer && (
            <div
              style={{
                textAlign: "center",
                marginTop: "24px",
                fontSize: "13.5px",
                color: "#94A3B8",
              }}
            >
              {footer}
            </div>
          )}
        </main>
      </motion.div>
    </div>
  );
}

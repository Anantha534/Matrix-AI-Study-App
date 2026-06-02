import { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate, Link } from "react-router-dom";
import API from "../services/api";

const Signup = ({ onLogin }) => {
  const navigate = useNavigate();
  const [form, setForm]       = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState("");

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async () => {
    setError("");
    if (!form.name || !form.email || !form.password) {
      setError("Please fill in all fields");
      return;
    }
    if (form.password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }
    setLoading(true);
    try {
      const response = await API.post("/auth/signup", form);
      const data = response.data;
      localStorage.setItem("token", data.token);
      localStorage.setItem("user",  JSON.stringify({ id: data.id, name: data.name, email: data.email }));
      onLogin(data);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.detail || err.message || "Signup failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh", background: "#00000F",
      display: "flex", alignItems: "center", justifyContent: "center",
      position: "relative", overflow: "hidden",
    }}>
      {/* BG GLOWS */}
      <div style={{
        position: "absolute", width: "600px", height: "600px",
        borderRadius: "50%", top: "-200px", right: "-200px",
        background: "radial-gradient(circle, rgba(103,232,249,0.2), transparent 70%)",
        filter: "blur(80px)",
      }} />
      <div style={{
        position: "absolute", width: "500px", height: "500px",
        borderRadius: "50%", bottom: "-150px", left: "-150px",
        background: "radial-gradient(circle, rgba(139,92,246,0.25), transparent 70%)",
        filter: "blur(80px)",
      }} />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        style={{
          width: "100%", maxWidth: "440px",
          background: "rgba(5,8,30,0.85)",
          border: "1px solid rgba(103,232,249,0.15)",
          borderRadius: "24px", padding: "48px 40px",
          backdropFilter: "blur(20px)",
          boxShadow: "0 0 80px rgba(103,232,249,0.08)",
          position: "relative", zIndex: 10,
        }}
      >
        {/* TOP GLOW LINE */}
        <div style={{
          position: "absolute", top: 0, left: 0,
          width: "100%", height: "2px", borderRadius: "24px 24px 0 0",
          background: "linear-gradient(90deg, #67E8F9, #8B5CF6)",
        }} />

        {/* LOGO */}
        <div style={{ textAlign: "center", marginBottom: "36px" }}>
          <div style={{
            width: "56px", height: "56px", borderRadius: "16px",
            background: "linear-gradient(135deg, #67E8F9, #8B5CF6)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "24px", fontWeight: "900", color: "#000",
            margin: "0 auto 16px",
          }}>M</div>
          <h1 style={{
            fontSize: "28px", fontWeight: "900", color: "#fff",
            margin: "0 0 6px",
          }}>Create Account</h1>
          <p style={{ color: "#475569", fontSize: "14px", margin: 0 }}>
            Begin your cosmic learning journey
          </p>
        </div>

        {/* ERROR */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            style={{
              background: "rgba(239,68,68,0.1)",
              border: "1px solid rgba(239,68,68,0.3)",
              borderRadius: "10px", padding: "12px 16px",
              color: "#FCA5A5", fontSize: "14px", marginBottom: "20px",
            }}
          >
            {error}
          </motion.div>
        )}

        {/* FIELDS */}
        {[
          { name: "name",     type: "text",     label: "Full Name",      placeholder: "Anantha Kumar" },
          { name: "email",    type: "email",    label: "Email Address",  placeholder: "you@example.com" },
          { name: "password", type: "password", label: "Password",       placeholder: "Min 8 characters" },
        ].map((f) => (
          <div key={f.name} style={{ marginBottom: "20px" }}>
            <label style={{
              display: "block", fontSize: "13px", fontWeight: "600",
              color: "#64748B", letterSpacing: "1px", marginBottom: "8px",
            }}>
              {f.label.toUpperCase()}
            </label>
            <input
              type={f.type}
              name={f.name}
              value={form[f.name]}
              onChange={handleChange}
              placeholder={f.placeholder}
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
              style={{
                width: "100%", padding: "14px 16px",
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: "12px", color: "#fff",
                fontSize: "15px", outline: "none",
                boxSizing: "border-box",
              }}
              onFocus={(e) => e.target.style.border = "1px solid rgba(103,232,249,0.4)"}
              onBlur={(e)  => e.target.style.border = "1px solid rgba(255,255,255,0.08)"}
            />
          </div>
        ))}

        {/* SUBMIT */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          onClick={handleSubmit}
          disabled={loading}
          style={{
            width: "100%", padding: "15px",
            background: loading
              ? "rgba(103,232,249,0.3)"
              : "linear-gradient(90deg, #67E8F9, #8B5CF6)",
            border: "none", borderRadius: "12px",
            color: loading ? "#94A3B8" : "#000",
            fontSize: "15px", fontWeight: "800",
            cursor: loading ? "not-allowed" : "pointer",
            letterSpacing: "1px", marginTop: "8px",
            boxShadow: loading ? "none" : "0 0 30px rgba(103,232,249,0.25)",
          }}
        >
          {loading ? "CREATING ACCOUNT..." : "CREATE ACCOUNT →"}
        </motion.button>

        <p style={{
          textAlign: "center", marginTop: "24px",
          color: "#475569", fontSize: "14px",
        }}>
          Already have an account?{" "}
          <Link to="/login" style={{ color: "#8B5CF6", fontWeight: "700", textDecoration: "none" }}>
            Sign In
          </Link>
        </p>
      </motion.div>
    </div>
  );
};

export default Signup;
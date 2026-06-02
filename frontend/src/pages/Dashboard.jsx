import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const SUBJECTS = [
  { name: "Mathematics",      progress: 0, color: "#8B5CF6", icon: "∑" },
  { name: "Physics",          progress: 0, color: "#67E8F9", icon: "⚛" },
  { name: "Computer Science", progress: 0, color: "#A3E635", icon: "⌨" },
  { name: "Chemistry",        progress: 0, color: "#F59E0B", icon: "⚗" },
];

const STATS = [
  { label: "Study Streak",    value: "0 days", icon: "🔥", color: "#F59E0B" },
  { label: "Topics Done",     value: "0",      icon: "✅", color: "#A3E635" },
  { label: "Quizzes Taken",   value: "0",      icon: "🧠", color: "#8B5CF6" },
  { label: "Hours This Week", value: "0h",     icon: "⏱",  color: "#67E8F9" },
];

const getHour = () => new Date().getHours();
const getGreeting = () => {
  const h = getHour();
  if (h < 12) return "Good Morning";
  if (h < 17) return "Good Afternoon";
  return "Good Evening";
};

const Dashboard = () => {
  const navigate = useNavigate();
  const { user }  = useAuth();

  const quickActions = [
    { label: "Ask AI Tutor", color: "#8B5CF6", icon: "◎", path: "/chat"   },
    { label: "Upload PDF",   color: "#67E8F9", icon: "↑", path: "/upload" },
    { label: "Take a Quiz",  color: "#A3E635", icon: "◈", path: "/quiz"   },
    { label: "View Notes",   color: "#F59E0B", icon: "▤", path: "/notes"  },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      style={{
        minHeight: "100vh", padding: "40px 48px",
        background: "radial-gradient(circle at 20% 20%, rgba(139,92,246,0.1), transparent 60%)",
      }}
    >
      {/* GREETING */}
      <div style={{ marginBottom: "48px" }}>
        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          style={{
            fontSize: "48px", fontWeight: "900",
            margin: "0 0 8px",
            background: "linear-gradient(90deg, #fff 60%, #67E8F9)",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
          }}
        >
          {getGreeting()}, {user?.name || "Scholar"} {getHour() >= 18 ? "🌙" : "☀️"}
        </motion.h1>
        <p style={{ color: "#475569", fontSize: "16px", margin: 0 }}>
          Ready to begin your cosmic learning journey?
        </p>
      </div>

      {/* STATS ROW */}
      <div style={{
        display: "grid", gridTemplateColumns: "repeat(4, 1fr)",
        gap: "16px", marginBottom: "40px",
      }}>
        {STATS.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 * i }}
            whileHover={{ y: -4, scale: 1.02 }}
            style={{
              background: "rgba(255,255,255,0.03)",
              border: "1px solid rgba(255,255,255,0.07)",
              borderRadius: "16px", padding: "20px 24px",
              backdropFilter: "blur(10px)",
              boxShadow: `0 0 30px ${s.color}11`,
            }}
          >
            <div style={{ fontSize: "28px", marginBottom: "8px" }}>{s.icon}</div>
            <div style={{
              fontSize: "26px", fontWeight: "800",
              color: s.color, marginBottom: "4px",
            }}>
              {s.value}
            </div>
            <div style={{ fontSize: "12px", color: "#475569", letterSpacing: "1px" }}>
              {s.label.toUpperCase()}
            </div>
          </motion.div>
        ))}
      </div>

      {/* GET STARTED BANNER */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        style={{
          background: "linear-gradient(135deg, rgba(139,92,246,0.12), rgba(103,232,249,0.08))",
          border: "1px solid rgba(103,232,249,0.2)",
          borderRadius: "20px", padding: "28px 32px",
          marginBottom: "40px",
          display: "flex", alignItems: "center",
          justifyContent: "space-between", gap: "20px",
        }}
      >
        <div>
          <h3 style={{ color: "#fff", fontWeight: "800", fontSize: "20px", margin: "0 0 6px" }}>
            🚀 Start your learning journey
          </h3>
          <p style={{ color: "#64748B", margin: 0, fontSize: "14px" }}>
            Upload a PDF or ask the AI Tutor to get started
          </p>
        </div>
        <div style={{ display: "flex", gap: "12px" }}>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate("/upload")}
            style={{
              padding: "12px 24px", borderRadius: "12px",
              background: "linear-gradient(90deg, #8B5CF6, #67E8F9)",
              border: "none", color: "#000",
              fontWeight: "800", fontSize: "14px", cursor: "pointer",
              whiteSpace: "nowrap",
            }}
          >
            Upload PDF →
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate("/chat")}
            style={{
              padding: "12px 24px", borderRadius: "12px",
              background: "transparent",
              border: "1px solid rgba(103,232,249,0.3)",
              color: "#67E8F9", fontWeight: "800",
              fontSize: "14px", cursor: "pointer",
              whiteSpace: "nowrap",
            }}
          >
            Ask AI →
          </motion.button>
        </div>
      </motion.div>

      {/* SUBJECTS */}
      <div style={{ marginBottom: "40px" }}>
        <h2 style={{
          fontSize: "18px", fontWeight: "700",
          color: "#64748B", letterSpacing: "3px",
          marginBottom: "20px",
        }}>
          YOUR SUBJECTS
        </h2>
        <div style={{
          display: "grid", gridTemplateColumns: "repeat(2, 1fr)",
          gap: "16px",
        }}>
          {SUBJECTS.map((s, i) => (
            <motion.div
              key={s.name}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.15 * i }}
              whileHover={{ y: -4, boxShadow: `0 8px 40px ${s.color}22` }}
              style={{
                background: "rgba(255,255,255,0.03)",
                border: `1px solid ${s.color}22`,
                borderRadius: "20px", padding: "28px",
                cursor: "pointer", transition: "box-shadow 0.3s",
              }}
            >
              <div style={{
                display: "flex", justifyContent: "space-between",
                alignItems: "center", marginBottom: "20px",
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
                  <div style={{
                    width: "46px", height: "46px", borderRadius: "14px",
                    background: `${s.color}22`, border: `1px solid ${s.color}44`,
                    display: "flex", alignItems: "center",
                    justifyContent: "center", fontSize: "22px", color: s.color,
                  }}>
                    {s.icon}
                  </div>
                  <div>
                    <div style={{ fontSize: "18px", fontWeight: "700" }}>{s.name}</div>
                    <div style={{ fontSize: "12px", color: "#475569" }}>
                      Not started yet
                    </div>
                  </div>
                </div>
                <div style={{ fontSize: "22px", fontWeight: "800", color: "#475569" }}>
                  0%
                </div>
              </div>

              {/* PROGRESS BAR */}
              <div style={{
                height: "6px", borderRadius: "10px",
                background: "rgba(255,255,255,0.06)",
                marginBottom: "20px", overflow: "hidden",
              }}>
                <div style={{
                  height: "100%", width: "0%", borderRadius: "10px",
                  background: `linear-gradient(90deg, ${s.color}, ${s.color}88)`,
                }} />
              </div>

              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => navigate("/chat")}
                style={{
                  border: `1px solid ${s.color}44`,
                  background: `${s.color}11`,
                  color: s.color, padding: "10px 20px",
                  borderRadius: "10px", cursor: "pointer",
                  fontSize: "13px", fontWeight: "700", letterSpacing: "1px",
                }}
              >
                START LEARNING →
              </motion.button>
            </motion.div>
          ))}
        </div>
      </div>

      {/* QUICK ACTIONS */}
      <div>
        <h2 style={{
          fontSize: "18px", fontWeight: "700",
          color: "#64748B", letterSpacing: "3px",
          marginBottom: "20px",
        }}>
          QUICK ACTIONS
        </h2>
        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
          {quickActions.map((a, idx) => (
            <motion.button
              key={a.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 * idx }}
              whileHover={{ y: -3, scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => navigate(a.path)}
              style={{
                border: `1px solid ${a.color}33`,
                background: `${a.color}11`,
                color: a.color, padding: "12px 24px",
                borderRadius: "12px", cursor: "pointer",
                fontSize: "14px", fontWeight: "700",
                display: "flex", alignItems: "center", gap: "8px",
              }}
            >
              <span>{a.icon}</span> {a.label}
            </motion.button>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

export default Dashboard;
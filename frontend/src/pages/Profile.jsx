import { useState } from "react";
import { motion } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [stats] = useState({
    totalHours: 127.5,
    streakDays: 7,
    topicsDone: 24,
    quizzesCompleted: 18,
    averageScore: 78,
    level: "Advanced Scholar",
  });

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const achievements = [
    { icon: "🔥", title: "7-Day Streak", desc: "7 consecutive days studying" },
    { icon: "🏆", title: "Top Scorer", desc: "Average score above 75%" },
    { icon: "📚", title: "Knowledge Seeker", desc: "Completed 20+ topics" },
    { icon: "⚡", title: "Night Owl", desc: "Studied after midnight" },
  ];

  const heatmapDays = Array(28).fill(0).map(() => Math.random() > 0.3 ? 1 : 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      style={{
        minHeight: "100vh",
        padding: "32px",
        background: "radial-gradient(circle at 50% 50%, rgba(139,92,246,0.08), transparent 70%)",
      }}
    >
      {/* PROFILE HEADER */}
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: "40px",
        background: "rgba(5, 8, 30, 0.6)",
        border: "1px solid rgba(103, 232, 249, 0.15)",
        borderRadius: "20px",
        padding: "32px",
        backdropFilter: "blur(10px)",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "24px" }}>
          <div style={{
            width: "80px",
            height: "80px",
            borderRadius: "16px",
            background: "linear-gradient(135deg, #8B5CF6, #67E8F9)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "40px",
          }}>
            👤
          </div>
          <div>
            <h1 style={{
              fontSize: "28px",
              fontWeight: "900",
              margin: "0 0 8px",
              color: "#fff",
            }}>
              {user?.name || "Scholar"}
            </h1>
            <p style={{ color: "#64748B", margin: 0, fontSize: "14px" }}>
              {user?.email || "example@mail.com"}
            </p>
            <div style={{
              display: "inline-block",
              marginTop: "8px",
              padding: "6px 14px",
              background: "rgba(139, 92, 246, 0.2)",
              border: "1px solid rgba(139, 92, 246, 0.3)",
              borderRadius: "8px",
              fontSize: "12px",
              fontWeight: "700",
              color: "#8B5CF6",
            }}>
              {stats.level}
            </div>
          </div>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          onClick={handleLogout}
          style={{
            padding: "12px 24px",
            background: "rgba(239, 68, 68, 0.15)",
            border: "1px solid rgba(239, 68, 68, 0.3)",
            borderRadius: "10px",
            color: "#FCA5A5",
            fontSize: "13px",
            fontWeight: "700",
            cursor: "pointer",
          }}
        >
          LOGOUT
        </motion.button>
      </div>

      {/* STATS GRID */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(3, 1fr)",
        gap: "20px",
        marginBottom: "40px",
      }}>
        {[
          { label: "Total Hours", value: stats.totalHours.toString(), icon: "⏱", color: "#67E8F9" },
          { label: "Current Streak", value: `${stats.streakDays}d`, icon: "🔥", color: "#F59E0B" },
          { label: "Topics Done", value: stats.topicsDone.toString(), icon: "✅", color: "#A3E635" },
        ].map((stat, idx) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            style={{
              background: "rgba(5, 8, 30, 0.6)",
              border: "1px solid rgba(103, 232, 249, 0.15)",
              borderRadius: "16px",
              padding: "24px",
              backdropFilter: "blur(10px)",
            }}
          >
            <div style={{ fontSize: "28px", marginBottom: "12px" }}>{stat.icon}</div>
            <div style={{ fontSize: "28px", fontWeight: "900", color: stat.color, marginBottom: "4px" }}>
              {stat.value}
            </div>
            <div style={{ fontSize: "12px", color: "#64748B", letterSpacing: "1px" }}>
              {stat.label.toUpperCase()}
            </div>
          </motion.div>
        ))}
      </div>

      {/* ACHIEVEMENTS */}
      <div style={{ marginBottom: "40px" }}>
        <h2 style={{
          fontSize: "18px",
          fontWeight: "700",
          color: "#67E8F9",
          letterSpacing: "2px",
          marginBottom: "20px",
          margin: "0 0 20px",
        }}>
          🏅 ACHIEVEMENTS
        </h2>
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: "16px",
        }}>
          {achievements.map((ach, idx) => (
            <motion.div
              key={ach.title}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.1 }}
              whileHover={{ y: -4 }}
              style={{
                background: "rgba(5, 8, 30, 0.6)",
                border: "1px solid rgba(103, 232, 249, 0.15)",
                borderRadius: "12px",
                padding: "16px",
                textAlign: "center",
                backdropFilter: "blur(10px)",
              }}
            >
              <div style={{ fontSize: "36px", marginBottom: "8px" }}>{ach.icon}</div>
              <div style={{ fontSize: "13px", fontWeight: "700", color: "#fff", marginBottom: "4px" }}>
                {ach.title}
              </div>
              <div style={{ fontSize: "11px", color: "#64748B" }}>{ach.desc}</div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* STUDY HEATMAP */}
      <div style={{
        background: "rgba(5, 8, 30, 0.6)",
        border: "1px solid rgba(103, 232, 249, 0.15)",
        borderRadius: "16px",
        padding: "24px",
        backdropFilter: "blur(10px)",
      }}>
        <h2 style={{
          fontSize: "16px",
          fontWeight: "700",
          color: "#67E8F9",
          letterSpacing: "2px",
          margin: "0 0 20px",
        }}>
          📊 STUDY ACTIVITY
        </h2>
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(7, 1fr)",
          gap: "8px",
        }}>
          {heatmapDays.map((active, idx) => (
            <motion.div
              key={idx}
              whileHover={{ scale: 1.2 }}
              style={{
                width: "100%",
                paddingBottom: "100%",
                position: "relative",
                borderRadius: "6px",
                background: active
                  ? "linear-gradient(135deg, #8B5CF6, #67E8F9)"
                  : "rgba(255,255,255,0.05)",
                border: active ? "none" : "1px solid rgba(255,255,255,0.08)",
                cursor: "pointer",
                boxShadow: active ? "0 0 15px rgba(139,92,246,0.4)" : "none",
              }}
            />
          ))}
        </div>
        <p style={{ fontSize: "12px", color: "#64748B", marginTop: "12px", margin: "12px 0 0" }}>
          Last 4 weeks of activity • Darker = more active
        </p>
      </div>
    </motion.div>
  );
}

import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "../context/AuthContext";

const NAV_ITEMS = [
  { path: "/",        icon: "⊞",  label: "Dashboard"  },
  { path: "/chat",    icon: "◎",  label: "AI Tutor"   },
  { path: "/notes",   icon: "▤",  label: "Notes"      },
  { path: "/quiz",    icon: "◈",  label: "Quiz Arena" },
  { path: "/upload",  icon: "↑",  label: "Upload"     },
  { path: "/profile", icon: "◉",  label: "Profile"    },
];

const MainLayout = ({ children }) => {
  const location = useLocation();
  const navigate  = useNavigate();
  const { user } = useAuth();
  const [collapsed, setCollapsed] = useState(false);

  const userInitial = user?.name?.[0]?.toUpperCase() || "S";
  const userName = user?.name || "Scholar";

  return (
    <div style={{
      display: "flex", minHeight: "100vh",
      background: "#00000F", color: "white",
    }}>

      {/* SIDEBAR */}
      <motion.div
        animate={{ width: collapsed ? 72 : 240 }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        style={{
          height: "100vh", position: "sticky", top: 0,
          background: "rgba(10,8,30,0.95)",
          borderRight: "1px solid rgba(103,232,249,0.08)",
          backdropFilter: "blur(20px)",
          display: "flex", flexDirection: "column",
          overflow: "hidden", flexShrink: 0, zIndex: 100,
        }}
      >
        {/* LOGO */}
        <div style={{
          padding: collapsed ? "28px 0" : "28px 24px",
          display: "flex", alignItems: "center",
          justifyContent: collapsed ? "center" : "space-between",
          borderBottom: "1px solid rgba(255,255,255,0.05)",
        }}>
          {!collapsed && (
            <div>
              <div style={{
                fontSize: "22px", fontWeight: "900",
                background: "linear-gradient(90deg, #67E8F9, #8B5CF6)",
                WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
                letterSpacing: "2px",
              }}>
                MATRIX
              </div>
              <div style={{ fontSize: "10px", color: "#475569", letterSpacing: "3px" }}>
                AI STUDY
              </div>
            </div>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            style={{
              background: "rgba(255,255,255,0.05)", border: "none",
              color: "#64748B", cursor: "pointer", borderRadius: "8px",
              padding: "6px 8px", fontSize: "16px",
            }}
          >
            {collapsed ? "→" : "←"}
          </button>
        </div>

        {/* NAV */}
        <nav style={{ flex: 1, padding: "16px 12px" }}>
          {NAV_ITEMS.map((item) => {
            const active = location.pathname === item.path;
            return (
              <motion.div
                key={item.path}
                whileHover={{ x: 4 }}
                onClick={() => navigate(item.path)}
                style={{
                  display: "flex", alignItems: "center",
                  gap: "14px", padding: "12px 14px",
                  borderRadius: "12px", cursor: "pointer",
                  marginBottom: "4px",
                  background: active
                    ? "linear-gradient(90deg, rgba(103,232,249,0.12), rgba(139,92,246,0.08))"
                    : "transparent",
                  borderLeft: active ? "2px solid #67E8F9" : "2px solid transparent",
                  transition: "background 0.2s",
                  justifyContent: collapsed ? "center" : "flex-start",
                }}
              >
                <span style={{
                  fontSize: "20px",
                  filter: active ? "drop-shadow(0 0 6px #67E8F9)" : "none",
                }}>
                  {item.icon}
                </span>
                {!collapsed && (
                  <span style={{
                    fontSize: "14px", fontWeight: active ? "700" : "500",
                    color: active ? "#67E8F9" : "#64748B",
                    letterSpacing: "0.5px",
                  }}>
                    {item.label}
                  </span>
                )}
              </motion.div>
            );
          })}
        </nav>

        {/* BOTTOM USER */}
        {!collapsed && (
          <div style={{
            padding: "16px 20px",
            borderTop: "1px solid rgba(255,255,255,0.05)",
            display: "flex", alignItems: "center", gap: "12px",
          }}>
            <div style={{
              width: "36px", height: "36px", borderRadius: "50%",
              background: "linear-gradient(135deg, #8B5CF6, #67E8F9)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "14px", fontWeight: "700", color: "#000",
              flexShrink: 0,
            }}>
              {userInitial}
            </div>
            <div>
              <div style={{ fontSize: "13px", fontWeight: "700", color: "#E2E8F0" }}>
                {userName}
              </div>
              <div style={{ fontSize: "11px", color: "#475569" }}>
                Free Plan
              </div>
            </div>
          </div>
        )}
      </motion.div>

      {/* MAIN CONTENT */}
      <main style={{ flex: 1, overflowY: "auto", position: "relative" }}>
        {children}
      </main>
    </div>
  );
};

export default MainLayout;
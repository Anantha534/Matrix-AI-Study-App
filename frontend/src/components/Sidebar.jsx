import { useNavigate, useLocation }
from "react-router-dom";

const Sidebar = () => {

  const navigate = useNavigate();

  const location = useLocation();

  const menu = [

    {
      name: "Dashboard",
      path: "/"
    },

    {
      name: "AI Tutor",
      path: "/chat"
    },

    {
      name: "Notes",
      path: "/notes"
    },

    {
      name: "Quiz Arena",
      path: "/quiz"
    },

    {
      name: "Profile",
      path: "/profile"
    }
  ];

  return (

    <aside
      style={{
        width: "280px",
        minHeight: "100vh",
        background: "rgba(17,24,39,0.75)",
        backdropFilter: "blur(20px)",
        borderRight: "1px solid rgba(255,255,255,0.08)",
        padding: "32px",
        display: "flex",
        flexDirection: "column",
        gap: "40px"
      }}
    >

      <div>

        <h1
          style={{
            fontSize: "42px",
            margin: 0,
            background:
              "linear-gradient(90deg,#7C3AED,#06B6D4)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            fontWeight: "800"
          }}
        >

          CosmicAI

        </h1>

        <p
          style={{
            color: "#94A3B8",
            marginTop: "10px",
            fontSize: "15px"
          }}
        >

          Study Beyond Limits

        </p>

      </div>


      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "16px"
        }}
      >

        {
          menu.map((item, index) => (

            <button
              key={index}

              onClick={() => {
                navigate(item.path);
              }}

              style={{
                padding: "16px 18px",

                borderRadius: "18px",

                background:
                  location.pathname === item.path
                    ? "linear-gradient(90deg,#7C3AED,#06B6D4)"
                    : "transparent",

                border:
                  "1px solid rgba(255,255,255,0.08)",

                color: "white",

                cursor: "pointer",

                transition: "0.3s",

                fontSize: "16px",

                textAlign: "left"
              }}
            >

              {item.name}

            </button>

          ))
        }

      </div>

    </aside>
  );
};

export default Sidebar;
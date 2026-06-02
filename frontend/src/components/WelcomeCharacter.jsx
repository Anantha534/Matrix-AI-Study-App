import { motion } from "framer-motion";

const WelcomeCharacter = ({ onEnter }) => {

  return (

    <motion.div

      initial={{
        opacity: 0
      }}

      animate={{
        opacity: 1
      }}

      transition={{
        duration: 1.2
      }}

      style={{
        position: "fixed",

        inset: 0,

        background:
          "radial-gradient(circle at center, rgba(139,92,246,0.18), #000)",

        display: "flex",

        alignItems: "center",

        justifyContent: "center",

        zIndex: 999
      }}
    >

      <div
        style={{
          textAlign: "center"
        }}
      >

        <motion.div

          animate={{
            y: [0, -20, 0]
          }}

          transition={{
            repeat: Infinity,
            duration: 3
          }}

          style={{
            width: "240px",
            height: "240px",

            borderRadius: "50%",

            background:
              "linear-gradient(135deg,#8B5CF6,#67E8F9)",

            display: "flex",

            alignItems: "center",

            justifyContent: "center",

            fontSize: "100px",

            margin: "0 auto",

            boxShadow:
              "0 0 80px rgba(139,92,246,0.8)"
          }}
        >

          🤖

        </motion.div>


        <h1
          style={{
            color: "white",

            marginTop: "40px",

            fontSize: "58px",

            fontWeight: "800"
          }}
        >

          Welcome, Anantha 👋

        </h1>


        <p
          style={{
            color: "#A1A1AA",

            fontSize: "20px",

            marginTop: "12px"
          }}
        >

          Your AI mentor awaits.
        </p>


        <motion.button

          whileHover={{
            scale: 1.05
          }}

          whileTap={{
            scale: 0.95
          }}

          onClick={onEnter}

          style={{
            marginTop: "40px",

            background:
              "linear-gradient(90deg,#8B5CF6,#67E8F9)",

            border: "none",

            padding:
              "18px 40px",

            borderRadius: "18px",

            color: "white",

            fontSize: "18px",

            fontWeight: "700",

            cursor: "pointer",

            boxShadow:
              "0 0 40px rgba(139,92,246,0.4)"
          }}
        >

          ENTER COSMIC AI

        </motion.button>

      </div>

    </motion.div>
  );
};

export default WelcomeCharacter;
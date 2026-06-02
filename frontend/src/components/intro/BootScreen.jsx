import {
  motion
} from "framer-motion";

import {
  useEffect,
  useState
} from "react";

import NebulaBg
from "./NebulaBg";


const BootScreen = ({
  onFinish
}) => {

  const [progress,
    setProgress] =
      useState(0);


  useEffect(() => {

    let current = 0;

    const interval =
      setInterval(() => {

        current += 1;

        setProgress(current);

        if (current >= 100) {

          clearInterval(interval);

          setTimeout(() => {

            onFinish();

          }, 800);
        }

      }, 50);

    return () =>
      clearInterval(interval);

  }, [onFinish]);


  return (

    <div
      style={{
        position: "fixed",

        inset: 0,

        background: "#000",

        overflow: "hidden",

        display: "flex",

        alignItems: "center",

        justifyContent: "center",

        flexDirection: "column",

        zIndex: 9999
      }}
    >

      <NebulaBg />


      {/* MAIN CONTENT */}

      <div
        style={{
          position: "relative",

          zIndex: 20,

          width: "100%",

          display: "flex",

          flexDirection: "column",

          alignItems: "center",

          justifyContent: "center"
        }}
      >


        {/* ENERGY RING */}

        <motion.div

          animate={{
            rotate: 360
          }}

          transition={{
            repeat: Infinity,

            duration: 8,

            ease: "linear"
          }}

          style={{
            width: "180px",

            height: "180px",

            borderRadius: "50%",

            border:
              "2px solid rgba(103,232,249,0.3)",

            position: "absolute",

            top: "-120px",

            boxShadow:
              `
              0 0 50px rgba(103,232,249,0.4)
              `
          }}
        />


        {/* MATRIX LOGO */}

        <motion.h1

          initial={{
            opacity: 0,
            scale: 0.7
          }}

          animate={{
            opacity: 1,
            scale: 1
          }}

          transition={{
            duration: 1.8
          }}

          style={{
            fontSize: "110px",

            fontWeight: "900",

            color: "#fff",

            letterSpacing: "-4px",

            marginBottom: "20px",

            textShadow:
              `
              0 0 40px rgba(103,232,249,0.4)
              `
          }}
        >

          <span
            style={{
              color: "#8B5CF6"
            }}
          >

            M

          </span>

          atrix

        </motion.h1>


        {/* TAGLINE */}

        <motion.div

          initial={{
            opacity: 0
          }}

          animate={{
            opacity: 1
          }}

          transition={{
            delay: 1
          }}

          style={{
            color: "#CBD5E1",

            fontSize: "22px",

            letterSpacing: "8px",

            marginBottom: "80px"
          }}
        >

          ENTER THE UNIVERSE OF KNOWLEDGE

        </motion.div>


        {/* LOADING BAR */}

        <div
          style={{
            width: "420px",

            height: "10px",

            borderRadius: "999px",

            background:
              "rgba(255,255,255,0.08)",

            overflow: "hidden",

            position: "relative"
          }}
        >

          <motion.div

            animate={{
              width: `${progress}%`
            }}

            transition={{
              ease: "easeOut"
            }}

            style={{
              height: "100%",

              borderRadius: "999px",

              background:
                `
                linear-gradient(
                  90deg,
                  #8B5CF6,
                  #67E8F9
                )
                `,

              boxShadow:
                `
                0 0 25px #67E8F9
                `
            }}
          />

        </div>


        {/* PERCENT */}

        <motion.div

          key={progress}

          initial={{
            opacity: 0.4
          }}

          animate={{
            opacity: 1
          }}

          style={{
            marginTop: "22px",

            color: "#94A3B8",

            letterSpacing: "4px",

            fontSize: "15px"
          }}
        >

          LOADING MATRIX SYSTEM...
          {progress}%

        </motion.div>

      </div>

    </div>
  );
};

export default BootScreen;
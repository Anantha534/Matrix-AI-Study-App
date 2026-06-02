import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import NebulaBg from "./NebulaBg";
import DialogueBox from "./DialogueBox";
import AICharacter from "../AICharacter";

const dialogues = [
  {
    title:  "Hello... I'm Guide. 👋",
    text:   "I've been waiting for someone like you.\nWelcome to Matrix.",
    button: "CONTINUE →",
  },
  {
    title:  "This isn't just a study app.",
    text:   "Every question you ask reshapes your universe. 🧠⚡\nYou don't just learn here — you evolve.",
    button: "I'M READY →",
  },
  {
    title:  "The universe of knowledge has no limits.",
    text:   "Your journey begins now.\nAre you ready to enter the Matrix? 🚀",
    button: "LET'S BEGIN →",
  },
];

const IntroSequence = ({ onComplete }) => {
  const [step, setStep]         = useState(0);
  const [dissolve, setDissolve] = useState(false);

  const nextStep = () => {
    if (step < dialogues.length - 1) {
      setStep(step + 1);
    } else {
      setDissolve(true);
      setTimeout(() => onComplete(), 1800);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: dissolve ? 0 : 1 }}
      transition={{ duration: 1.2 }}
      style={{
        position: "fixed", inset: 0,
        overflow: "hidden", background: "#00000F",
        zIndex: 9999,
      }}
    >
      <NebulaBg />

      {/* OVERLAY */}
      <div style={{
        position: "absolute", inset: 0, zIndex: 1,
        background: "radial-gradient(circle, transparent 30%, rgba(0,0,0,0.88) 100%)",
      }} />

      {/* SKIP */}
      <button
        onClick={onComplete}
        style={{
          position: "absolute", top: 24, right: 24, zIndex: 100,
          border: "1px solid rgba(255,255,255,0.12)",
          background: "rgba(0,0,0,0.5)", color: "#94A3B8",
          padding: "8px 18px", borderRadius: "10px",
          cursor: "pointer", fontSize: "12px", letterSpacing: "2px",
        }}
      >
        SKIP →
      </button>

      {/* LAYOUT: character left, dialogue center-right */}
      <div style={{
        position: "absolute", inset: 0, zIndex: 10,
        display: "flex", alignItems: "flex-end",
      }}>

        {/* CHARACTER — left 45% */}
        <motion.div
          animate={{ y: [0, -12, 0] }}
          transition={{ repeat: Infinity, duration: 5, ease: "easeInOut" }}
          style={{
            width: "45%",
            display: "flex", justifyContent: "center",
            paddingBottom: "0",
          }}
        >
          <AICharacter speaking waving={step === 0} intense={step >= 1} />
        </motion.div>

        {/* DIALOGUE — right 55%, vertically centered */}
        <div style={{
          width: "55%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          paddingRight: "4%",
          paddingBottom: "0",
        }}>
          <AnimatePresence mode="wait">
            <DialogueBox
              key={step}
              title={dialogues[step].title}
              text={dialogues[step].text}
              buttonText={dialogues[step].button}
              onNext={nextStep}
              canContinue={true}
            />
          </AnimatePresence>
        </div>
      </div>

      {/* GROUND GLOW */}
      <div style={{
        position: "absolute", bottom: "-5%", left: "15%",
        width: "500px", height: "180px", borderRadius: "50%",
        background: "radial-gradient(ellipse, rgba(103,232,249,0.18), transparent 70%)",
        filter: "blur(60px)", zIndex: 5,
      }} />
    </motion.div>
  );
};

export default IntroSequence;
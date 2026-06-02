import { useState, useEffect } from "react";
import { motion } from "framer-motion";

export default function Quiz() {
  const [quizzes, setQuizzes] = useState([]);
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    // Simulate fetching quizzes from API
    const sampleQuizzes = [
      {
        id: 1,
        title: "Physics Basics",
        subject: "Physics",
        questions: [
          {
            id: 1,
            text: "What is the SI unit of force?",
            options: ["Joule", "Newton", "Pascal", "Watt"],
            correct: 1,
          },
          {
            id: 2,
            text: "What does E=mc² represent?",
            options: ["Kinetic energy", "Potential energy", "Mass-energy equivalence", "Electric field"],
            correct: 2,
          },
        ],
      },
      {
        id: 2,
        title: "Mathematics Advanced",
        subject: "Mathematics",
        questions: [
          {
            id: 1,
            text: "What is the derivative of x³?",
            options: ["3x²", "3x", "x²", "3x³"],
            correct: 0,
          },
          {
            id: 2,
            text: "What is the integral of 2x?",
            options: ["x", "x²", "2", "x² + C"],
            correct: 3,
          },
        ],
      },
    ];
    setQuizzes(sampleQuizzes);
  }, []);

  const handleAnswer = (optionIndex) => {
    if (!showResults) {
      setSelectedAnswers({
        ...selectedAnswers,
        [currentQuestion]: optionIndex,
      });
    }
  };

  const handleSubmitQuiz = () => {
    setShowResults(true);
  };

  const handleNextQuestion = () => {
    if (currentQuestion < activeQuiz.questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const getScore = () => {
    if (!activeQuiz) return 0;
    let correct = 0;
    activeQuiz.questions.forEach((q, idx) => {
      if (selectedAnswers[idx] === q.correct) {
        correct++;
      }
    });
    return Math.round((correct / activeQuiz.questions.length) * 100);
  };

  if (activeQuiz) {
    const quiz = activeQuiz;
    const q = quiz.questions[currentQuestion];
    const answered = selectedAnswers[currentQuestion] !== undefined;

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        style={{
          minHeight: "100vh",
          padding: "32px",
          background: "radial-gradient(circle at 50% 50%, rgba(103,232,249,0.08), transparent 70%)",
        }}
      >
        {/* QUIZ HEADER */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "32px" }}>
          <div>
            <h1 style={{
              fontSize: "32px",
              fontWeight: "900",
              margin: 0,
              background: "linear-gradient(90deg, #67E8F9, #8B5CF6)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}>
              {quiz.title}
            </h1>
            <p style={{ color: "#64748B", margin: "8px 0 0", fontSize: "14px" }}>
              Question {currentQuestion + 1} of {quiz.questions.length}
            </p>
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            onClick={() => setActiveQuiz(null)}
            style={{
              padding: "10px 20px",
              background: "rgba(239, 68, 68, 0.15)",
              border: "1px solid rgba(239, 68, 68, 0.3)",
              borderRadius: "10px",
              color: "#FCA5A5",
              fontSize: "13px",
              fontWeight: "700",
              cursor: "pointer",
            }}
          >
            EXIT QUIZ
          </motion.button>
        </div>

        {/* PROGRESS BAR */}
        <div style={{
          height: "4px",
          background: "rgba(255,255,255,0.08)",
          borderRadius: "10px",
          marginBottom: "32px",
          overflow: "hidden",
        }}>
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${((currentQuestion + 1) / quiz.questions.length) * 100}%` }}
            transition={{ duration: 0.5 }}
            style={{
              height: "100%",
              background: "linear-gradient(90deg, #8B5CF6, #67E8F9)",
              boxShadow: "0 0 10px rgba(139,92,246,0.5)",
            }}
          />
        </div>

        {/* QUIZ CONTENT */}
        {!showResults ? (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            key={currentQuestion}
            style={{
              background: "rgba(5, 8, 30, 0.6)",
              border: "1px solid rgba(103, 232, 249, 0.15)",
              borderRadius: "20px",
              padding: "40px",
              backdropFilter: "blur(10px)",
            }}
          >
            {/* QUESTION */}
            <h2 style={{
              fontSize: "24px",
              fontWeight: "700",
              color: "#fff",
              marginBottom: "32px",
              lineHeight: "1.4",
            }}>
              {q.text}
            </h2>

            {/* OPTIONS */}
            <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginBottom: "32px" }}>
              {q.options.map((option, idx) => (
                <motion.button
                  key={idx}
                  whileHover={{ x: 8 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleAnswer(idx)}
                  style={{
                    padding: "18px 20px",
                    background: selectedAnswers[currentQuestion] === idx
                      ? "linear-gradient(135deg, #8B5CF6, #7C3AED)"
                      : "rgba(255, 255, 255, 0.05)",
                    border: selectedAnswers[currentQuestion] === idx
                      ? "1px solid rgba(139, 92, 246, 0.4)"
                      : "1px solid rgba(255, 255, 255, 0.08)",
                    borderRadius: "12px",
                    color: "white",
                    textAlign: "left",
                    fontSize: "15px",
                    fontWeight: "600",
                    cursor: "pointer",
                    transition: "all 0.2s",
                    display: "flex",
                    alignItems: "center",
                    gap: "16px",
                  }}
                >
                  <span style={{
                    width: "24px",
                    height: "24px",
                    borderRadius: "50%",
                    border: "2px solid currentColor",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "12px",
                    opacity: 0.7,
                  }}>
                    {String.fromCharCode(65 + idx)}
                  </span>
                  {option}
                </motion.button>
              ))}
            </div>

            {/* NAVIGATION */}
            <div style={{ display: "flex", gap: "12px", justifyContent: "space-between" }}>
              <motion.button
                whileHover={{ scale: 1.05 }}
                onClick={handlePreviousQuestion}
                disabled={currentQuestion === 0}
                style={{
                  padding: "12px 24px",
                  background: currentQuestion === 0 ? "rgba(139,92,246,0.2)" : "rgba(139,92,246,0.3)",
                  border: "none",
                  borderRadius: "10px",
                  color: "white",
                  fontSize: "14px",
                  fontWeight: "700",
                  cursor: currentQuestion === 0 ? "not-allowed" : "pointer",
                  opacity: currentQuestion === 0 ? 0.5 : 1,
                }}
              >
                ← Previous
              </motion.button>

              {currentQuestion === quiz.questions.length - 1 ? (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  onClick={handleSubmitQuiz}
                  disabled={!answered}
                  style={{
                    padding: "12px 28px",
                    background: answered
                      ? "linear-gradient(90deg, #8B5CF6, #67E8F9)"
                      : "rgba(139,92,246,0.2)",
                    border: "none",
                    borderRadius: "10px",
                    color: "white",
                    fontSize: "14px",
                    fontWeight: "700",
                    cursor: answered ? "pointer" : "not-allowed",
                    opacity: answered ? 1 : 0.5,
                  }}
                >
                  Submit Quiz →
                </motion.button>
              ) : (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  onClick={handleNextQuestion}
                  disabled={!answered}
                  style={{
                    padding: "12px 24px",
                    background: answered
                      ? "linear-gradient(90deg, #8B5CF6, #67E8F9)"
                      : "rgba(139,92,246,0.2)",
                    border: "none",
                    borderRadius: "10px",
                    color: "white",
                    fontSize: "14px",
                    fontWeight: "700",
                    cursor: answered ? "pointer" : "not-allowed",
                    opacity: answered ? 1 : 0.5,
                  }}
                >
                  Next →
                </motion.button>
              )}
            </div>
          </motion.div>
        ) : (
          /* RESULTS VIEW */
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            style={{
              background: "rgba(5, 8, 30, 0.6)",
              border: "1px solid rgba(103, 232, 249, 0.15)",
              borderRadius: "20px",
              padding: "40px",
              backdropFilter: "blur(10px)",
              textAlign: "center",
            }}
          >
            <div style={{ fontSize: "64px", marginBottom: "20px" }}>🎉</div>
            <h2 style={{ fontSize: "28px", fontWeight: "900", margin: "0 0 16px", color: "#fff" }}>
              Quiz Complete!
            </h2>
            <div style={{
              fontSize: "56px",
              fontWeight: "900",
              background: `linear-gradient(90deg, ${getScore() > 70 ? "#A3E635" : "#F59E0B"}, ${getScore() > 70 ? "#67E8F9" : "#FCA5A5"})`,
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              marginBottom: "20px",
            }}>
              {getScore()}%
            </div>
            <p style={{ color: "#CBD5E1", fontSize: "16px", marginBottom: "32px" }}>
              {getScore() > 70
                ? "Excellent work! You've mastered this topic."
                : "Good effort! Review the material and try again."}
            </p>
            <motion.button
              whileHover={{ scale: 1.05 }}
              onClick={() => {
                setActiveQuiz(null);
                setCurrentQuestion(0);
                setSelectedAnswers({});
                setShowResults(false);
              }}
              style={{
                padding: "14px 32px",
                background: "linear-gradient(90deg, #8B5CF6, #67E8F9)",
                border: "none",
                borderRadius: "10px",
                color: "white",
                fontSize: "15px",
                fontWeight: "700",
                cursor: "pointer",
              }}
            >
              Back to Quizzes →
            </motion.button>
          </motion.div>
        )}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      style={{
        minHeight: "100vh",
        padding: "32px",
        background: "radial-gradient(circle at 50% 50%, rgba(103,232,249,0.08), transparent 70%)",
      }}
    >
      <div style={{ marginBottom: "40px" }}>
        <h1 style={{
          fontSize: "36px",
          fontWeight: "900",
          background: "linear-gradient(90deg, #67E8F9, #8B5CF6)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          margin: "0 0 8px",
        }}>
          Quiz Arena 🧠
        </h1>
        <p style={{ color: "#64748B", fontSize: "14px", margin: 0 }}>
          Test your knowledge with AI-generated quizzes
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "20px" }}>
        {quizzes.map((quiz, idx) => (
          <motion.button
            key={quiz.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            whileHover={{ y: -8 }}
            onClick={() => {
              setActiveQuiz(quiz);
              setCurrentQuestion(0);
              setSelectedAnswers({});
              setShowResults(false);
            }}
            style={{
              padding: "28px",
              background: "rgba(5, 8, 30, 0.6)",
              border: "1px solid rgba(103, 232, 249, 0.15)",
              borderRadius: "16px",
              backdropFilter: "blur(10px)",
              textAlign: "left",
              cursor: "pointer",
              color: "white",
              transition: "all 0.3s",
            }}
          >
            <div style={{ fontSize: "32px", marginBottom: "12px" }}>📝</div>
            <h3 style={{ fontSize: "18px", fontWeight: "700", margin: "0 0 8px" }}>
              {quiz.title}
            </h3>
            <p style={{ color: "#64748B", fontSize: "13px", margin: 0 }}>
              {quiz.questions.length} questions • {quiz.subject}
            </p>
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
}

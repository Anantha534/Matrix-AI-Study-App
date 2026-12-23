import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import API, { AI_GENERATION_TIMEOUT_MS, getApiErrorMessage } from "../services/api";

const SAMPLE_QUIZZES = [
  {
    id: "sample-physics",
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
    id: "sample-math",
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

export default function Quiz() {
  const [documents, setDocuments] = useState([]);
  const [quizzes, setQuizzes] = useState(SAMPLE_QUIZZES);
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);

  const [selectedDocId, setSelectedDocId] = useState("");
  const [topic, setTopic] = useState("");
  const [numQuestions, setNumQuestions] = useState(5);
  const [difficulty, setDifficulty] = useState("medium");
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");
  const abortControllerRef = useRef(null);

  useEffect(() => {
    API.get("/documents/")
      .then((res) => setDocuments(res.data.documents || []))
      .catch((err) => console.error("Failed to fetch documents:", err));
    return () => abortControllerRef.current?.abort();
  }, []);

  const handleGenerateQuiz = async () => {
    if (!selectedDocId && !topic.trim()) {
      setError("Select an uploaded PDF or enter a focus topic to generate a quiz.");
      return;
    }

    setGenerating(true);
    setError("");
    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const payload = {
        num_questions: Number(numQuestions),
        difficulty,
      };
      if (selectedDocId) payload.document_id = selectedDocId;
      if (topic.trim()) payload.topic = topic.trim();

      const response = await API.post("/quiz/generate", payload, {
        timeout: AI_GENERATION_TIMEOUT_MS,
        signal: controller.signal,
      });
      const rawQuestions = response.data.quiz || [];
      if (rawQuestions.length === 0) {
        setError("Quiz generator returned no questions. Try another topic or PDF.");
        return;
      }

      const selectedDoc = documents.find((d) => (d.document_id || d.id) === selectedDocId);
      const generatedQuiz = {
        id: `ai-${Date.now()}`,
        title: topic.trim() || selectedDoc?.filename || "AI Study Quiz",
        subject: `${difficulty.charAt(0).toUpperCase() + difficulty.slice(1)} • AI Generated`,
        questions: rawQuestions.map((q, idx) => ({
          id: idx + 1,
          text: q.question,
          options: q.options,
          correct: Math.max(0, q.options.indexOf(q.answer)),
        })),
      };

      setQuizzes((prev) => [generatedQuiz, ...prev]);
      setActiveQuiz(generatedQuiz);
      setCurrentQuestion(0);
      setSelectedAnswers({});
      setShowResults(false);
    } catch (err) {
      if (err.code !== "ERR_CANCELED") {
        console.error("Quiz generation failed:", err);
        setError(getApiErrorMessage(err, "Failed to generate quiz."));
      }
    } finally {
      abortControllerRef.current = null;
      setGenerating(false);
    }
  };

  const handleAnswer = (optionIndex) => {
    if (!showResults) {
      setSelectedAnswers({
        ...selectedAnswers,
        [currentQuestion]: optionIndex,
      });
    }
  };

  const getScore = () => {
    if (!activeQuiz) return 0;
    let correct = 0;
    activeQuiz.questions.forEach((q, idx) => {
      if (selectedAnswers[idx] === q.correct) correct++;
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

        <div style={{ height: "4px", background: "rgba(255,255,255,0.08)", borderRadius: "10px", marginBottom: "32px", overflow: "hidden" }}>
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${((currentQuestion + 1) / quiz.questions.length) * 100}%` }}
            transition={{ duration: 0.4 }}
            style={{
              height: "100%",
              background: "linear-gradient(90deg, #8B5CF6, #67E8F9)",
              boxShadow: "0 0 10px rgba(139,92,246,0.5)",
            }}
          />
        </div>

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
            <h2 style={{ fontSize: "24px", fontWeight: "700", color: "#fff", marginBottom: "32px", lineHeight: "1.4" }}>
              {q.text}
            </h2>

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

            <div style={{ display: "flex", gap: "12px", justifyContent: "space-between" }}>
              <motion.button
                whileHover={{ scale: 1.05 }}
                onClick={() => setCurrentQuestion((prev) => Math.max(0, prev - 1))}
                disabled={currentQuestion === 0}
                style={{
                  padding: "12px 24px",
                  background: "rgba(139,92,246,0.25)",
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
                  onClick={() => setShowResults(true)}
                  disabled={!answered}
                  style={{
                    padding: "12px 28px",
                    background: answered ? "linear-gradient(90deg, #8B5CF6, #67E8F9)" : "rgba(139,92,246,0.2)",
                    border: "none",
                    borderRadius: "10px",
                    color: answered ? "#000" : "white",
                    fontSize: "14px",
                    fontWeight: "800",
                    cursor: answered ? "pointer" : "not-allowed",
                    opacity: answered ? 1 : 0.5,
                  }}
                >
                  Submit Quiz →
                </motion.button>
              ) : (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  onClick={() => setCurrentQuestion((prev) => prev + 1)}
                  disabled={!answered}
                  style={{
                    padding: "12px 24px",
                    background: answered ? "linear-gradient(90deg, #8B5CF6, #67E8F9)" : "rgba(139,92,246,0.2)",
                    border: "none",
                    borderRadius: "10px",
                    color: answered ? "#000" : "white",
                    fontSize: "14px",
                    fontWeight: "800",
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
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            style={{
              background: "rgba(5, 8, 30, 0.6)",
              border: "1px solid rgba(103, 232, 249, 0.15)",
              borderRadius: "20px",
              padding: "40px",
              backdropFilter: "blur(10px)",
            }}
          >
            <div style={{ textAlign: "center", marginBottom: "32px" }}>
              <div style={{ fontSize: "56px", marginBottom: "12px" }}>🎉</div>
              <h2 style={{ fontSize: "28px", fontWeight: "900", margin: "0 0 12px", color: "#fff" }}>
                Quiz Complete!
              </h2>
              <div style={{
                fontSize: "56px",
                fontWeight: "900",
                background: `linear-gradient(90deg, ${getScore() > 70 ? "#A3E635" : "#F59E0B"}, ${getScore() > 70 ? "#67E8F9" : "#FCA5A5"})`,
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}>
                {getScore()}%
              </div>
              <p style={{ color: "#CBD5E1", fontSize: "16px", margin: "12px 0 0" }}>
                {getScore() > 70
                  ? "Excellent work! You've mastered this topic."
                  : "Good effort! Review the material and try again."}
              </p>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginBottom: "28px" }}>
              {quiz.questions.map((item, idx) => {
                const picked = selectedAnswers[idx];
                const isCorrect = picked === item.correct;
                return (
                  <div
                    key={item.id}
                    style={{
                      padding: "16px",
                      borderRadius: "12px",
                      background: isCorrect ? "rgba(163,230,53,0.08)" : "rgba(239,68,68,0.08)",
                      border: isCorrect ? "1px solid rgba(163,230,53,0.25)" : "1px solid rgba(239,68,68,0.25)",
                    }}
                  >
                    <div style={{ fontWeight: "700", color: "#fff", marginBottom: "6px" }}>
                      {idx + 1}. {item.text}
                    </div>
                    <div style={{ fontSize: "13px", color: isCorrect ? "#A3E635" : "#FCA5A5" }}>
                      Your answer: {picked !== undefined ? item.options[picked] : "None"}
                      {!isCorrect && ` • Correct answer: ${item.options[item.correct]}`}
                    </div>
                  </div>
                );
              })}
            </div>

            <div style={{ textAlign: "center" }}>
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
                  color: "#000",
                  fontSize: "15px",
                  fontWeight: "800",
                  cursor: "pointer",
                }}
              >
                Back to Quizzes →
              </motion.button>
            </div>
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
      <div style={{ marginBottom: "32px" }}>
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
          Generate custom AI quizzes from your uploaded PDFs or any topic
        </p>
      </div>

      {/* AI QUIZ GENERATOR */}
      <div style={{
        background: "rgba(5, 8, 30, 0.65)",
        border: "1px solid rgba(103, 232, 249, 0.2)",
        borderRadius: "20px",
        padding: "24px",
        marginBottom: "32px",
        backdropFilter: "blur(10px)",
      }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "12px", marginBottom: "16px" }}>
          <select
            value={selectedDocId}
            onChange={(e) => setSelectedDocId(e.target.value)}
            style={{
              padding: "12px",
              borderRadius: "10px",
              background: "rgba(15, 23, 42, 0.9)",
              border: "1px solid rgba(255,255,255,0.12)",
              color: "#fff",
              fontSize: "14px",
            }}
          >
            <option value="">All / Topic-based</option>
            {documents.map((doc) => {
              const id = doc.document_id || doc.id;
              return (
                <option key={id} value={id}>
                  {doc.filename}
                </option>
              );
            })}
          </select>

          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Focus topic (optional if PDF selected)"
            style={{
              padding: "12px",
              borderRadius: "10px",
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.12)",
              color: "#fff",
              fontSize: "14px",
            }}
          />

          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            style={{
              padding: "12px",
              borderRadius: "10px",
              background: "rgba(15, 23, 42, 0.9)",
              border: "1px solid rgba(255,255,255,0.12)",
              color: "#fff",
              fontSize: "14px",
            }}
          >
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>

          <input
            type="number"
            min={1}
            max={10}
            value={numQuestions}
            onChange={(e) => setNumQuestions(Math.min(10, Math.max(1, Number(e.target.value) || 5)))}
            style={{
              padding: "12px",
              borderRadius: "10px",
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.12)",
              color: "#fff",
              fontSize: "14px",
            }}
          />
        </div>

        {error && (
          <div style={{
            marginBottom: "14px",
            padding: "10px 14px",
            borderRadius: "8px",
            background: "rgba(239, 68, 68, 0.12)",
            border: "1px solid rgba(239, 68, 68, 0.35)",
            color: "#FCA5A5",
            fontSize: "13px",
          }}>
            {error}
          </div>
        )}

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          onClick={handleGenerateQuiz}
          disabled={generating}
          style={{
            padding: "12px 28px",
            background: generating ? "rgba(139,92,246,0.35)" : "linear-gradient(90deg, #8B5CF6, #67E8F9)",
            border: "none",
            borderRadius: "10px",
            color: generating ? "#94A3B8" : "#000",
            fontWeight: "800",
            fontSize: "14px",
            cursor: generating ? "not-allowed" : "pointer",
          }}
        >
          {generating ? "Generating Quiz..." : "✨ Generate AI Quiz"}
        </motion.button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "20px" }}>
        {quizzes.map((quiz, idx) => (
          <motion.button
            key={quiz.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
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

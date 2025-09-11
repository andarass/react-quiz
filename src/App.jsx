// src/App.jsx
import { useEffect, useState } from "react";
import "./App.css";
import { QUESTIONS } from "./data/questions";
import { fetchTrivia } from "./services/trivia";
import { useLocalStorage } from "./hooks/useLocalStorage";
import QuestionCard from "./components/QuestionCard";
import QuizSummary from "./components/QuizSummary";

export default function App() {
  const [modeApi, setModeApi] = useState(false); // false=statis, true=api
  const [amount, setAmount] = useState(5);
  const [view, setView] = useState("start"); // start | quiz | summary
  const [loading, setLoading] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState([]); // [{question, selected, correct, isCorrect}]
  const [selected, setSelected] = useState(null);
  const [reveal, setReveal] = useState(false);
  const [category, setCategory] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [bestScore, setBestScore] = useLocalStorage("quiz_best", "0/0");
  const [err, setErr] = useState("");

  useEffect(() => {
    // keep amount sane
    if (amount < 1) setAmount(1);
    if (amount > 50) setAmount(50);
  }, [amount]);

  function buildFromStatic(n) {
    // take first n from QUESTIONS; map choices
    const arr = QUESTIONS.slice(0, n).map(q => ({
      question: q.question,
      correct_answer: q.correct_answer,
      choices: shuffle([q.correct_answer, ...q.incorrect_answers]),
    }));
    return arr;
  }

  function shuffle(arr) {
    return arr
      .map((a) => ({ sort: Math.random(), value: a }))
      .sort((a, b) => a.sort - b.sort)
      .map((a) => a.value);
  }

  // async function startQuiz() {
  //   setErr("");
  //   setLoading(true);
  //   setView("start");
  //   setQuestions([]);
  //   setAnswers([]);
  //   setIndex(0);
  //   setSelected(null);
  //   setReveal(false);

  //   try {
  //     let qs = [];
  //     if (modeApi) {
  //       qs = await fetchTrivia(amount);
  //     } else {
  //       qs = buildFromStatic(amount);
  //     }
  //     setQuestions(qs);
  //     setView("quiz");
  //   } catch (e) {
  //     setErr(e.message || "Gagal memuat soal");
  //   } finally {
  //     setLoading(false);
  //   }
  // }

  async function startQuiz() {
    setErr("");
    setLoading(true);
    setQuestions([]);
    setAnswers([]);
    setIndex(0);
    setSelected(null);
    setReveal(false);
  
    try {
      let qs = [];
      if (modeApi) {
        qs = await fetchTrivia(amount, category, difficulty);
      } else {
        qs = buildFromStatic(amount);
      }
      setQuestions(qs);
      setView("quiz"); // ✅ bukan setStep
    } catch (e) {
      setErr(e.message || "Gagal memuat soal");
    } finally {
      setLoading(false);
    }
  }  

  function handleSelect(choice) {
    setSelected(choice);
    setReveal(true);
    const q = questions[index];
    const isCorrect = choice === q.correct_answer;
    const record = {
      question: q.question,
      selected: choice,
      correct: q.correct_answer,
      isCorrect,
    };
    setAnswers(prev => [...prev, record]);
  }

  function handleNext() {
    setReveal(false);
    setSelected(null);
    if (index + 1 < questions.length) {
      setIndex(index + 1);
    } else {
      // finish
      setView("summary");
      // update best score
      const correct = answers.concat([{
        question: questions[index].question,
        selected,
        correct: questions[index].correct_answer,
        isCorrect: selected === questions[index].correct_answer
      }]).filter(a => a.isCorrect).length;
      const scoreStr = `${correct}/${questions.length}`;
      // bestScore is saved as "x/n"
      const [bestNum] = bestScore.split("/");
      const best = Number(bestNum || 0);
      if (correct > best) {
        setBestScore(scoreStr);
      }
    }
  }

  function restart() {
    setView("start");
    setQuestions([]);
    setAnswers([]);
    setIndex(0);
    setSelected(null);
    setReveal(false);
  }

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-6">
  <div className="w-full max-w-3xl bg-white shadow-lg rounded-2xl border border-gray-200 p-8 space-y-6">
    <h1 className="text-4xl font-bold text-center text-gray-900">Quiz App</h1>

    {/* Options */}
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <label className="block">
        <span className="text-sm font-medium text-gray-700">Kategori</span>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="mt-1 w-full rounded-lg border-gray-300 bg-white px-3 py-2 text-gray-900 shadow-sm focus:border-black focus:ring-2 focus:ring-black"
        >
          <option value="">Semua</option>
          <option value="9">General Knowledge</option>
          <option value="11">Film</option>
          <option value="12">Musik</option>
          <option value="15">Video Games</option>
          <option value="18">Computer Science</option>
          <option value="19">Matematika</option>
          <option value="21">Olahraga</option>
          <option value="23">Sejarah</option>
        </select>
      </label>

      <label className="block">
        <span className="text-sm font-medium text-gray-700">Kesulitan</span>
        <select
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value)}
          className="mt-1 w-full rounded-lg border-gray-300 bg-white px-3 py-2 text-gray-900 shadow-sm focus:border-black focus:ring-2 focus:ring-black"
        >
          <option value="">Semua</option>
          <option value="easy">Mudah</option>
          <option value="medium">Sedang</option>
          <option value="hard">Sulit</option>
        </select>
      </label>
    </div>

    {/* Start View */}
    {view === "start" && (
      <div className="bg-gray-50 border border-gray-200 rounded-xl p-6 space-y-4">
        <h2 className="text-2xl font-semibold text-gray-900">Pengaturan</h2>

        <label className="flex items-center gap-2 text-gray-700">
          <input
            type="checkbox"
            checked={modeApi}
            onChange={(e) => setModeApi(e.target.checked)}
            className="rounded border-gray-300 text-black focus:ring-black"
          />
          Ambil soal dari Open Trivia DB (API)
        </label>

        <label className="block text-gray-700">
          Jumlah soal:
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(Number(e.target.value))}
            min={1}
            max={50}
            className="ml-2 w-20 rounded-lg border-gray-300 bg-white px-2 py-1 text-gray-900 shadow-sm focus:border-black focus:ring-2 focus:ring-black"
          />
        </label>

        <button
          onClick={startQuiz}
          disabled={loading}
          className="w-full py-3 rounded-xl font-semibold text-white bg-black hover:bg-gray-800 disabled:opacity-50 transition"
        >
          {loading ? "Memuat..." : "Mulai Quiz"}
        </button>

        {err && <p className="text-red-600">{err}</p>}
        <p className="text-sm text-gray-500">
          Mode statis cocok untuk pengembangan; API butuh koneksi internet.
        </p>
      </div>
    )}

    {/* Quiz View */}
    {view === "quiz" && questions.length > 0 && (
      <>
        <QuestionCard
          index={index}
          total={questions.length}
          q={questions[index]}
          onSelect={handleSelect}
          selected={selected}
          reveal={reveal}
        />

        <div className="flex items-center justify-between mt-4">
          <span className="text-gray-700 font-medium">
            Progress: {index + 1} / {questions.length}
          </span>
          <button
            onClick={handleNext}
            disabled={!reveal}
            className="px-6 py-2 rounded-lg font-semibold text-white bg-black hover:bg-gray-800 disabled:opacity-50 transition"
          >
            {index + 1 === questions.length ? "Selesai" : "Selanjutnya"}
          </button>
        </div>
      </>
    )}

    {/* Summary View */}
    {view === "summary" && (
      <QuizSummary answers={answers} onRestart={restart} bestScore={bestScore} />
    )}
  </div>
</div>
  );
}

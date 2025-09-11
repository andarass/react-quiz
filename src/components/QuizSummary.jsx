// src/components/QuizSummary.jsx
import React from "react";

export default function QuizSummary({ answers, onRestart, bestScore }) {
  const total = answers.length;
  const correct = answers.filter(a => a.isCorrect).length;
  const percent = Math.round((correct / total) * 100);

  return (
    <div className="summary card">
      <h2>Hasil Quiz</h2>
      <p>Skor: {correct} / {total} ({percent}%)</p>
      <p>Best score: {bestScore}</p>

      <details>
        <summary>Review jawaban</summary>
        <ul className="review-list">
          {answers.map((a, i) => (
            <li key={i}>
              <strong>Soal {i+1}:</strong> {a.question}
              <br />
              Jawabanmu: <span className={a.isCorrect ? "ok" : "bad"}>{a.selected}</span>
              { !a.isCorrect && <><br/>Jawaban benar: <strong>{a.correct}</strong></> }
            </li>
          ))}
        </ul>
      </details>

      <div style={{marginTop:12}}>
        <button className="button" onClick={onRestart}>Mulai Lagi</button>
      </div>
    </div>
  );
}

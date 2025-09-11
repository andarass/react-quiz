// src/components/QuestionCard.jsx
import React from "react";

export default function QuestionCard({
  index,
  total,
  q,
  onSelect,
  selected,
  reveal, // boolean: apakah menampilkan jawaban benar/salah
}) {
  return (
    <div className="qc-card">
      <div className="qc-header">
        <div>Soal {index + 1} / {total}</div>
      </div>

      <h3 className="qc-question">{q.question}</h3>

      <div className="qc-choices">
        {q.choices.map((choice) => {
          const isSelected = selected === choice;
          const isCorrect = q.correct_answer === choice;
          let cls = "choice";
          if (reveal) {
            if (isCorrect) cls += " correct";
            else if (isSelected && !isCorrect) cls += " wrong";
            else cls += " neutral";
          } else if (isSelected) {
            cls += " selected";
          }
          return (
            <button
              key={choice}
              className={cls}
              onClick={() => !reveal && onSelect(choice)}
              disabled={reveal}
            >
              {choice}
            </button>
          );
        })}
      </div>
    </div>
  );
}

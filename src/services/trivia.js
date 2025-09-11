// // src/services/trivia.js
// function decodeHtml(html) {
//     const txt = document.createElement("textarea");
//     txt.innerHTML = html;
//     return txt.value;
//   }
  
//   function shuffle(arr) {
//     return arr
//       .map((a) => ({ sort: Math.random(), value: a }))
//       .sort((a, b) => a.sort - b.sort)
//       .map((a) => a.value);
//   }
  
//   export async function fetchTrivia(amount = 10) {
//     const url = `https://opentdb.com/api.php?amount=${amount}&type=multiple`;
//     const res = await fetch(url);
//     if (!res.ok) throw new Error("Gagal memanggil API trivia");
//     const json = await res.json();
//     if (json.response_code !== 0) throw new Error("Tidak ada soal dari API");
//     // format: question, correct_answer, incorrect_answers
//     return json.results.map((it) => {
//       const question = decodeHtml(it.question);
//       const correct = decodeHtml(it.correct_answer);
//       const incorrect = it.incorrect_answers.map((s) => decodeHtml(s));
//       const choices = shuffle([correct, ...incorrect]);
//       return { question, correct_answer: correct, choices };
//     });
//   }
  
// src/services/trivia.js

// ambil soal dari Open Trivia DB
export async function fetchTrivia(amount = 5, category = "", difficulty = "", type = "multiple") {
    let url = `https://opentdb.com/api.php?amount=${amount}&type=${type}`;
  
    if (category) url += `&category=${category}`;
    if (difficulty) url += `&difficulty=${difficulty}`;
  
    const res = await fetch(url);
    if (!res.ok) throw new Error("Gagal mengambil soal");
  
    const data = await res.json();
    if (data.response_code !== 0) {
      throw new Error("Tidak ada soal untuk filter ini");
    }
  
    // mapping soal jadi lebih mudah dipakai di React
    return data.results.map(q => ({
      question: decodeHtml(q.question),
      correct_answer: decodeHtml(q.correct_answer),
      choices: shuffle([q.correct_answer, ...q.incorrect_answers].map(decodeHtml)),
    }));
  }
  
  // helper untuk acak pilihan
  function shuffle(arr) {
    return arr
      .map((a) => ({ sort: Math.random(), value: a }))
      .sort((a, b) => a.sort - b.sort)
      .map((a) => a.value);
  }
  
  // helper untuk decode HTML entities (misal &quot; jadi ")
  function decodeHtml(html) {
    const txt = document.createElement("textarea");
    txt.innerHTML = html;
    return txt.value;
  }
  
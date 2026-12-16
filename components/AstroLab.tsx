"use client";

import { useEffect, useMemo, useState } from "react";
import { Activity, BookOpenCheck, Check, ChevronLeft, ChevronRight, ClipboardList, RotateCcw, Telescope, Trash2 } from "lucide-react";

type Question = { topic: string; prompt: string; options: string[]; answer: number; explanation: string };

const questions: Question[] = [
  { topic: "TATA SURYA", prompt: "Planet mana yang memiliki suhu permukaan rata-rata paling tinggi?", options: ["Merkurius", "Venus", "Mars", "Jupiter"], answer: 1, explanation: "Atmosfer karbon dioksida Venus yang sangat tebal memerangkap panas melalui efek rumah kaca." },
  { topic: "BUMI & BULAN", prompt: "Apa penyebab utama pergantian musim di Bumi?", options: ["Jarak Bumi–Matahari berubah drastis", "Kemiringan sumbu Bumi", "Bulan menutupi Matahari", "Kecepatan rotasi Bumi"], answer: 1, explanation: "Kemiringan sumbu sekitar 23,4° mengubah sudut datang cahaya dan panjang siang sepanjang tahun." },
  { topic: "ASTROFISIKA", prompt: "Proses apa yang menjadi sumber energi utama Matahari?", options: ["Pembakaran kimia", "Fisi uranium", "Fusi hidrogen menjadi helium", "Pantulan cahaya bintang lain"], answer: 2, explanation: "Di inti Matahari, reaksi fusi menggabungkan inti hidrogen menjadi helium dan melepaskan energi." },
  { topic: "OBSERVASI", prompt: "Apa yang diukur astronom melalui spektroskopi?", options: ["Pola cahaya berdasarkan panjang gelombang", "Bentuk orbit saja", "Massa planet secara langsung", "Jarak tanpa pengukuran lain"], answer: 0, explanation: "Garis spektrum memberi petunjuk tentang komposisi, suhu, dan gerak relatif sumber cahaya." },
  { topic: "EKSOPLANET", prompt: "Apa yang diamati dalam metode transit?", options: ["Bayangan planet di permukaan Bumi", "Penurunan kecil kecerlangan bintang", "Gelombang radio dari Bulan", "Perubahan warna Matahari"], answer: 1, explanation: "Planet yang melintas di depan bintang menghalangi sebagian cahaya sehingga kecerlangan tampak sedikit turun." },
  { topic: "GALAKSI", prompt: "Di bagian mana Tata Surya berada?", options: ["Pusat Bima Sakti", "Awan Magellan Besar", "Wilayah lengan lokal Bima Sakti", "Galaksi Andromeda"], answer: 2, explanation: "Matahari berada di cakram Bima Sakti, pada wilayah lengan lokal yang dikenal sebagai Spur Orion." },
  { topic: "KOSMOLOGI", prompt: "Apa arti istilah tahun cahaya?", options: ["Lama cahaya menyala", "Jarak yang ditempuh cahaya selama setahun", "Umur sebuah bintang", "Waktu orbit Bumi"], answer: 1, explanation: "Tahun cahaya adalah satuan jarak, sekitar 9,46 triliun kilometer." },
  { topic: "PLANETOLOGI", prompt: "Planet manakah yang memiliki kemiringan sumbu rotasi ekstrem?", options: ["Mars", "Jupiter", "Uranus", "Neptunus"], answer: 2, explanation: "Sumbu Uranus miring sekitar 98 derajat terhadap bidang orbitnya." },
];

type Observation = { id: string; object: string; date: string; note: string };
const STORAGE_KEY = "astroverse-lab-v1";

export default function AstroLab() {
  const [mode, setMode] = useState<"quiz" | "journal">("quiz");
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [best, setBest] = useState(0);
  const [observations, setObservations] = useState<Observation[]>([]);
  const [objectName, setObjectName] = useState("Bulan");
  const [date, setDate] = useState("");
  const [note, setNote] = useState("");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      if (typeof saved.best === "number") setBest(saved.best);
      if (Array.isArray(saved.observations)) setObservations(saved.observations);
    } catch { /* Ignore invalid local data and start clean. */ }
    setDate(new Date().toISOString().slice(0, 10));
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ best, observations }));
  }, [best, observations, hydrated]);

  const question = questions[index];
  const progress = useMemo(() => Math.round(((finished ? questions.length : index) / questions.length) * 100), [finished, index]);

  function answerQuestion() {
    if (choice === null || finished) return;
    const nextScore = score + (choice === question.answer ? 1 : 0);
    setScore(nextScore);
    if (index === questions.length - 1) {
      setFinished(true);
      setBest((current) => Math.max(current, nextScore));
    } else {
      setIndex((current) => current + 1);
      setChoice(null);
    }
  }

  function restartQuiz() {
    setIndex(0);
    setChoice(null);
    setScore(0);
    setFinished(false);
  }

  function saveObservation(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = note.trim();
    if (!trimmed || !date) return;
    setObservations((current) => [{ id: `${Date.now()}-${current.length}`, object: objectName, date, note: trimmed }, ...current].slice(0, 30));
    setNote("");
  }

  function removeObservation(id: string) {
    setObservations((current) => current.filter((item) => item.id !== id));
  }

  return (
    <section className="astro-lab">
      <div className="astro-lab-heading">
        <span className="eyebrow">PRAKTIK & EKSPLORASI / 05</span>
        <h1 className="page-title">Laboratorium <em>astronomi.</em></h1>
        <p className="page-intro">Uji pemahaman dari materi ASTROVERSE dan simpan catatan pengamatanmu. Data tersimpan di perangkat ini, tanpa mengirim catatan pribadi ke server.</p>
      </div>

      <div className="lab-switch" role="tablist" aria-label="Fitur laboratorium">
        <button type="button" role="tab" aria-selected={mode === "quiz"} className={mode === "quiz" ? "active" : ""} onClick={() => setMode("quiz")}><BookOpenCheck size={16}/> Kuis pengetahuan</button>
        <button type="button" role="tab" aria-selected={mode === "journal"} className={mode === "journal" ? "active" : ""} onClick={() => setMode("journal")}><ClipboardList size={16}/> Jurnal pengamatan</button>
      </div>

      {mode === "quiz" ? (
        <div className="lab-quiz">
          <div className="lab-stats"><span><Activity size={15}/> 8 PERTANYAAN</span><span>REKOR TERBAIK <b>{best}/8</b></span></div>
          <div className="lab-progress"><i style={{ width: `${progress}%` }}/></div>
          {!finished ? (
            <div className="lab-question">
              <div className="lab-question-meta"><span>{question.topic}</span><span>{String(index + 1).padStart(2, "0")} / 08</span></div>
              <h2>{question.prompt}</h2>
              <div className="lab-options">
                {question.options.map((option, i) => (
                  <button key={option} type="button" className={choice === i ? "selected" : ""} onClick={() => setChoice(i)}>
                    <span>{String.fromCharCode(65 + i)}</span>{option}{choice === i && <Check size={16}/>}
                  </button>
                ))}
              </div>
              <div className="lab-question-footer"><span>Pilih satu jawaban yang paling tepat.</span><button className="primary-btn" type="button" disabled={choice === null} onClick={answerQuestion}>Kunci jawaban <ChevronRight size={16}/></button></div>
            </div>
          ) : (
            <div className="lab-result">
              <span className="eyebrow">HASIL LATIHAN</span>
              <strong>{score}<small> / 8</small></strong>
              <h2>{score === 8 ? "Pemahaman luar biasa." : score >= 5 ? "Fondasi sudah kuat." : "Terus eksplorasi."}</h2>
              <p>{score >= 6 ? "Kamu sudah menguasai banyak konsep dasar. Coba ulangi untuk memperkuat bagian yang belum tepat." : "Baca kembali modul terkait, lalu coba kuis sekali lagi. Setiap percobaan adalah kesempatan belajar."}</p>
              <button className="primary-btn" type="button" onClick={restartQuiz}><RotateCcw size={15}/> Ulangi kuis</button>
            </div>
          )}
        </div>
      ) : (
        <div className="lab-journal">
          <div className="lab-journal-intro"><Telescope size={22}/><div><h2>Jurnal pengamatan</h2><p>Catat objek yang kamu amati, tanggal, dan hal menarik yang terlihat. Catatan hanya disimpan di browser perangkat ini.</p></div></div>
          <form className="lab-journal-form" onSubmit={saveObservation}>
            <label>Objek langit<select value={objectName} onChange={(event) => setObjectName(event.target.value)}><option>Bulan</option><option>Matahari</option><option>Venus</option><option>Mars</option><option>Jupiter</option><option>Saturnus</option><option>Rasi bintang</option><option>Objek lainnya</option></select></label>
            <label>Tanggal pengamatan<input type="date" value={date} onChange={(event) => setDate(event.target.value)} required/></label>
            <label className="lab-note-field">Catatan<textarea value={note} onChange={(event) => setNote(event.target.value)} minLength={3} maxLength={1000} rows={4} placeholder="Contoh: Bulan tampak sabit tipis di arah barat setelah matahari terbenam…" required/></label>
            <button className="primary-btn" type="submit" disabled={!note.trim() || !date}>Simpan catatan <Check size={15}/></button>
          </form>
          <div className="lab-journal-list"><div className="lab-list-heading"><h3>Catatan tersimpan</h3><span>{observations.length} / 30</span></div>
            {observations.length === 0 ? <p className="lab-empty">Belum ada catatan. Simpan pengamatan pertamamu di atas.</p> : observations.map((item) => (
              <article className="lab-entry" key={item.id}><div><span>{item.object} · {new Date(item.date + "T12:00:00").toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}</span><p>{item.note}</p></div><button type="button" aria-label="Hapus catatan" onClick={() => removeObservation(item.id)}><Trash2 size={15}/></button></article>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, Code2, BrainCircuit, Layers, Terminal, ChevronRight, CheckCircle2, RotateCcw, AlertTriangle, Menu, X, EyeOff, Lock } from 'lucide-react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

// Initialize Gemini
const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY });

interface QuizResult {
  type: 'quiz';
  title: string;
  question: string;
  codeSnippet?: string;
  options: string[];
  answer: string;
  explanation: string;
}

interface ProjectResult {
  type: 'project';
  judul_proyek: string;
  skenario_studi_kasus: string;
  kriteria_wajib: string[];
  solusi_kode: string;
}

type ActivityResult = QuizResult | ProjectResult;

const TOPICS = ['Logika Dasar', 'Looping', 'OOP'];
const LANGUAGES = ['Pseudocode', 'Python', 'C++'];
const DIFFICULTIES = ['Mudah', 'Sedang', 'Sulit'];

export default function App() {
  const [topic, setTopic] = useState('Logika Dasar');
  const [language, setLanguage] = useState('Python');
  const [difficulty, setDifficulty] = useState('Sedang');
  const [mode, setMode] = useState<'Kuis Pilihan Ganda' | 'Proyek Mini'>('Kuis Pilihan Ganda');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<ActivityResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [userAnswer, setUserAnswer] = useState<string | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showMentorSolution, setShowMentorSolution] = useState(false);

  const generateQuestion = async () => {
    setIsLoading(true);
    setResult(null);
    setError(null);
    setUserAnswer(null);
    setShowExplanation(false);
    setShowMentorSolution(false);

    try {
      const isQuiz = mode === 'Kuis Pilihan Ganda';
      const contents = isQuiz ? 
        `Buatkan satu soal pemrograman dengan detail berikut:
        Topik: ${topic}
        Bahasa: ${language}
        Tingkat Kesulitan: ${difficulty}
        
        Soal harus menantang dan mendidik. Jika ada potongan kode, pastikan sintaksisnya benar sesuai bahasa yang dipilih. Khusus untuk bagian codeSnippet, WAJIB format kodenya agar rapi dan mudah dibaca (pretty-printed). Gunakan karakter baris baru (\\n) dan indentasi yang standar. JANGAN memadatkan (minify) kode menjadi satu baris.` : 
        `Buatkan satu tugas proyek mini pemrograman dengan detail berikut:
        Topik: ${topic}
        Bahasa: ${language}
        Tingkat Kesulitan: ${difficulty}
        
        Berikan judul proyek, skenario studi kasus yang jelas, dan daftar kriteria wajib yang harus dipenuhi. Sediakan juga solusi kode lengkap yang menjawab kriteria tersebut. Pastikan sintaksis benar dan kode rapi.`;

      const responseSchema = isQuiz ? {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING, description: "Judul singkat soal" },
          question: { type: Type.STRING, description: "Pertanyaan lengkap" },
          codeSnippet: { type: Type.STRING, description: "Potongan kode (opsional)" },
          options: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING },
            description: "4 pilihan jawaban"
          },
          answer: { type: Type.STRING, description: "Jawaban yang benar (harus ada di pilihan)" },
          explanation: { type: Type.STRING, description: "Penjelasan mengapa jawaban tersebut benar" }
        },
        required: ["title", "question", "options", "answer", "explanation"]
      } : {
        type: Type.OBJECT,
        properties: {
          judul_proyek: { type: Type.STRING, description: "Judul singkat proyek" },
          skenario_studi_kasus: { type: Type.STRING, description: "Skenario/cerita dari proyek" },
          kriteria_wajib: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING },
            description: "Daftar kriteria wajib yang harus dipenuhi oleh kode"
          },
          solusi_kode: { type: Type.STRING, description: "Kode solusi lengkap" }
        },
        required: ["judul_proyek", "skenario_studi_kasus", "kriteria_wajib", "solusi_kode"]
      };

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents,
        config: {
          responseMimeType: "application/json",
          responseSchema
        }
      });

      const data = JSON.parse(response.text);
      if (isQuiz) {
        setResult({ type: 'quiz', ...data });
      } else {
        setResult({ type: 'project', ...data });
      }
    } catch (err) {
      console.error(err);
      setError("Gagal menghasilkan soal. Silakan coba lagi.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectOption = (option: string) => {
    if (userAnswer) return;
    setUserAnswer(option);
    setShowExplanation(true);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-indigo-100 selection:text-indigo-900">
      {/* Header */}
      <nav className="h-16 bg-white border-b border-slate-200 px-4 md:px-8 flex items-center justify-between shrink-0 sticky top-0 z-20">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-indigo-700 rounded-lg flex items-center justify-center text-white shadow-md shadow-indigo-200 transition-transform hover:scale-105 shrink-0">
            <Terminal className="w-5 h-5" />
          </div>
          <div className="flex flex-col md:flex-row md:items-center">
            <span className="text-lg md:text-xl font-bold tracking-tight text-slate-800 leading-tight">CodeQuest</span>
            <span className="text-indigo-600 font-medium text-sm md:text-lg md:ml-1">- Latihan Logika</span>
          </div>
        </div>
        <div className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-500">
          <a href="#" className="text-indigo-600 font-semibold">Generator</a>
          <a href="#" className="hover:text-slate-800 transition-colors">History</a>
          <a href="#" className="hover:text-slate-800 transition-colors">Documentation</a>
          <div className="h-4 w-px bg-slate-200 mx-2"></div>
          <div className="flex items-center gap-2 text-slate-700 bg-slate-100 px-3 py-1.5 rounded-full border border-slate-200">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
            <span className="text-xs">API Online</span>
          </div>
        </div>
        <button 
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="md:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg shrink-0 transition-colors"
        >
          {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </nav>

      {/* Mobile Menu Dropdown */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden sticky top-16 z-10 bg-white border-b border-slate-200 shadow-md overflow-hidden"
          >
            <div className="p-4 flex flex-col gap-4">
              <a href="#" className="text-indigo-600 font-semibold px-2 py-1 rounded-md hover:bg-slate-50 transition-colors">Generator</a>
              <a href="#" className="text-slate-600 font-medium px-2 py-1 rounded-md hover:bg-slate-50 transition-colors">History</a>
              <a href="#" className="text-slate-600 font-medium px-2 py-1 rounded-md hover:bg-slate-50 transition-colors">Documentation</a>
              <div className="h-px bg-slate-200 my-1"></div>
              <div className="flex items-center gap-2 text-slate-700 bg-slate-100 px-3 py-2 rounded-lg border border-slate-200 justify-center">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                <span className="text-sm font-medium">API Online & Ready</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="max-w-7xl mx-auto p-4 md:p-8 grid grid-cols-12 gap-4 md:gap-8 items-start">
        {/* Controls Panel */}
        <aside className="col-span-12 lg:col-span-4 bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-6">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
              <Layers className="w-4 h-4 text-indigo-600" /> Konfigurasi Soal
            </h2>
            <p className="text-sm text-slate-500">Atur parameter untuk generate soal baru.</p>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Mode Latihan</label>
              <div className="flex gap-2 bg-slate-50 p-1 rounded-lg border border-slate-200">
                {['Kuis Pilihan Ganda', 'Proyek Mini'].map(m => (
                  <button
                    key={m}
                    onClick={() => setMode(m as any)}
                    className={`flex-1 py-2 px-3 rounded-md text-xs font-bold transition-all ${
                      mode === m 
                        ? 'bg-white text-indigo-600 shadow-sm ring-1 ring-slate-200/50' 
                        : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Topik Pemrograman</label>
              <select 
                value={topic} 
                onChange={(e) => setTopic(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all text-sm font-medium"
              >
                {TOPICS.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Bahasa Target</label>
              <select 
                value={language} 
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all text-sm font-medium"
              >
                {LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Tingkat Kesulitan</label>
              <div className="flex gap-2">
                {DIFFICULTIES.map(d => (
                  <button
                    key={d}
                    onClick={() => setDifficulty(d)}
                    className={`flex-1 py-2 px-3 rounded-lg border text-xs font-medium transition-all ${
                      difficulty === d 
                        ? 'border-indigo-200 bg-indigo-50 text-indigo-700 font-bold ring-1 ring-indigo-200' 
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={generateQuestion}
              disabled={isLoading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-indigo-100 flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed group"
            >
              {isLoading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Memproses...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 group-hover:animate-pulse" /> Generate Soal Sekarang
                </>
              )}
            </button>
          </div>

          <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 flex items-start gap-3">
            <div className="p-2 bg-amber-50 text-amber-600 rounded-lg shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-0.5">Tip</div>
              <div className="text-[11px] text-slate-600 leading-relaxed italic">
                Seringlah berlatih Pseudocode untuk memperkuat algoritma sebelum masuk ke bahasa pemrograman yang kompleks.
              </div>
            </div>
          </div>
        </aside>

        {/* Question Display */}
        <section className="col-span-12 lg:col-span-8 flex flex-col gap-6 relative min-h-[500px]">
          <AnimatePresence mode="wait">
            {!result && !isLoading && !error && (
              <motion.div 
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="flex-1 bg-white border border-slate-200 rounded-2xl shadow-sm flex flex-col items-center justify-center p-12 text-center"
              >
                <div className="bg-slate-50 p-6 rounded-full mb-6 border border-slate-100">
                  <Terminal className="w-10 h-10 text-slate-300" />
                </div>
                <h3 className="text-2xl font-bold text-slate-800 tracking-tight mb-3">Siap Menjelajahi CodeQuest?</h3>
                <p className="text-slate-500 max-w-sm text-sm leading-relaxed">
                  Konfigurasikan tantangan pemrograman Anda di sebelah kiri dan klik tombol generate untuk melihat keajaiban terjadi.
                </p>
              </motion.div>
            )}

            {isLoading && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex-1 flex flex-col items-center justify-center p-12 text-center bg-white border border-slate-200 rounded-2xl"
              >
                <div className="relative w-24 h-24 mb-6">
                  <div className="absolute inset-0 border-4 border-indigo-50/50 rounded-full"></div>
                  <div className="absolute inset-0 border-4 border-t-indigo-600 rounded-full animate-spin"></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <BrainCircuit className="w-10 h-10 text-indigo-600 animate-pulse" />
                  </div>
                </div>
                <h3 className="text-xl font-bold text-slate-800">Menyusun Tantangan...</h3>
                <p className="text-slate-500 text-sm">Gemini 1.5 Pro sedang merumuskan soal {difficulty} untuk {topic}.</p>
              </motion.div>
            )}

            {error && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-rose-50 border border-rose-100 rounded-2xl p-12 text-center"
              >
                <div className="w-16 h-16 bg-rose-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <AlertTriangle className="w-8 h-8 text-rose-600" />
                </div>
                <h3 className="text-2xl font-bold text-rose-900 tracking-tight mb-2">Terjadi Gangguan</h3>
                <p className="text-rose-700 font-medium mb-8">{error}</p>
                <button 
                  onClick={generateQuestion} 
                  className="bg-rose-600 hover:bg-rose-700 text-white px-8 py-3 rounded-xl font-bold transition-all shadow-lg shadow-rose-200 active:scale-95"
                >
                  Coba Lagi
                </button>
              </motion.div>
            )}

            {result && !isLoading && result.type === 'quiz' && (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div className="bg-white rounded-2xl shadow-md border border-slate-200 overflow-hidden">
                  <div className="bg-slate-800 px-6 py-3 flex items-center justify-between">
                    <div className="flex gap-1.5">
                      <div className="w-3 h-3 rounded-full bg-rose-400"></div>
                      <div className="w-3 h-3 rounded-full bg-amber-400"></div>
                      <div className="w-3 h-3 rounded-full bg-emerald-400"></div>
                    </div>
                    <span className="text-xs font-mono text-slate-400">quest_description.json</span>
                  </div>
                  
                  <div className="p-8">
                    <div className="flex justify-between items-start mb-6">
                      <div className="space-y-2">
                        <div className="flex gap-2">
                          <span className="px-2 py-0.5 bg-indigo-100 text-indigo-700 text-[10px] font-bold uppercase rounded">{topic}</span>
                          <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 text-[10px] font-bold uppercase rounded">{language}</span>
                        </div>
                        <h1 className="text-3xl font-bold text-slate-800 tracking-tight">{result.title}</h1>
                      </div>
                      <div className="text-right">
                        <div className="text-[10px] text-slate-400 uppercase font-black tracking-widest mb-1">Status</div>
                        <div className="text-sm font-semibold text-slate-700 flex items-center gap-1.5">
                           <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></div> Active
                        </div>
                      </div>
                    </div>

                    <div className="prose prose-slate max-w-none text-slate-600 mb-8 leading-relaxed font-medium">
                      {result.question}
                    </div>

                    {result.codeSnippet && (
                      <div className="bg-[#1E1E1E] rounded-xl relative group border border-slate-800 shadow-inner overflow-hidden mb-8">
                        <div className="absolute top-0 right-0 p-3 opacity-40 group-hover:opacity-100 transition-opacity z-10">
                          <Code2 className="w-4 h-4 text-white" />
                        </div>
                        <SyntaxHighlighter 
                          language={language === 'Python' ? 'python' : language === 'C++' ? 'cpp' : 'javascript'}
                          style={vscDarkPlus}
                          showLineNumbers={true}
                          wrapLongLines={true}
                          PreTag="div"
                          CodeTagProps={{ className: 'whitespace-pre-wrap' }}
                          customStyle={{
                            margin: 0,
                            padding: '1.5rem',
                            backgroundColor: 'transparent',
                            fontSize: '0.875rem',
                            fontFamily: 'var(--font-mono)'
                          }}
                        >
                          {result.codeSnippet.replace(/\\n/g, '\n')}
                        </SyntaxHighlighter>
                      </div>
                    )}

                    <div className="grid md:grid-cols-2 gap-4">
                      {result.options.map((option, idx) => {
                        const isCorrect = option === result.answer;
                        const isSelected = userAnswer === option;
                        
                        let cardStyles = "border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-300 hover:bg-slate-100";
                        if (userAnswer) {
                          if (isCorrect) cardStyles = "border-emerald-500 bg-emerald-50 text-emerald-800 shadow-sm shadow-emerald-100";
                          else if (isSelected) cardStyles = "border-rose-500 bg-rose-50 text-rose-800 shadow-sm shadow-rose-100";
                          else cardStyles = "border-slate-100 opacity-40 grayscale";
                        }

                        return (
                          <button
                            key={idx}
                            onClick={() => handleSelectOption(option)}
                            disabled={!!userAnswer}
                            className={`p-4 rounded-xl text-left text-sm font-bold transition-all group relative border ${cardStyles} active:scale-[0.99]`}
                          >
                            <div className="flex items-center gap-4">
                              <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black shrink-0 transition-colors ${
                                isSelected ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-500'
                              }`}>
                                {String.fromCharCode(65 + idx)}
                              </span>
                              <span className="flex-1">{option}</span>
                              {userAnswer && isCorrect && <CheckCircle2 className="w-5 h-5 ml-auto text-emerald-600" />}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div className="bg-slate-50 px-8 py-4 border-t border-slate-200 flex justify-between items-center text-[11px] font-bold uppercase tracking-tight">
                    <span className="text-slate-400">Gemini Flash Model Output</span>
                    <span className="text-slate-400">Quest ID: {Math.random().toString(36).substring(7).toUpperCase()}</span>
                  </div>
                </div>

                <AnimatePresence>
                  {showExplanation && (
                    <motion.div
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="grid grid-cols-1 md:grid-cols-2 gap-6"
                    >
                      <div className="bg-indigo-600 text-white rounded-2xl p-8 shadow-xl shadow-indigo-100 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 -mt-4 -mr-4 w-32 h-32 bg-white/10 rounded-full blur-2xl group-hover:bg-white/20 transition-all"></div>
                        <h4 className="font-black text-xs uppercase tracking-[0.2em] mb-4 flex items-center gap-2 text-indigo-200">
                          <CheckCircle2 className="w-4 h-4" /> Solusi & Analisis
                        </h4>
                        <p className="leading-relaxed text-sm font-medium italic opacity-95">
                          "{result.explanation}"
                        </p>
                        <div className="mt-8 pt-6 border-t border-indigo-500/50 flex items-center justify-between">
                          <div className="text-xs font-bold text-indigo-200">
                            Status: {userAnswer === result.answer ? "COMPLETED" : "REVIEW NEEDED"}
                          </div>
                          <button 
                            onClick={generateQuestion}
                            className="bg-white text-indigo-600 px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest shadow-lg hover:shadow-indigo-700/20 active:scale-95 transition-all"
                          >
                            New Quest
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-rows-2 gap-4">
                        <div className="bg-white p-5 rounded-2xl border border-slate-200 flex items-center gap-4 hover:border-indigo-200 transition-colors">
                          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
                            <BrainCircuit className="w-6 h-6" />
                          </div>
                          <div>
                            <div className="text-[10px] text-slate-400 font-black uppercase tracking-widest leading-none mb-1">Cognitive Level</div>
                            <div className="text-sm font-bold text-slate-700">{difficulty} Difficulty</div>
                          </div>
                        </div>
                        <div className="bg-white p-5 rounded-2xl border border-slate-200 flex items-center gap-4 hover:border-emerald-200 transition-colors">
                          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
                            <CheckCircle2 className="w-6 h-6" />
                          </div>
                          <div>
                            <div className="text-[10px] text-slate-400 font-black uppercase tracking-widest leading-none mb-1">Validation</div>
                            <div className="text-sm font-bold text-slate-700">JSON Parsed & Verified</div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}

            {result && !isLoading && result.type === 'project' && (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div className="bg-white rounded-2xl shadow-md border border-slate-200 overflow-hidden">
                  <div className="bg-slate-800 px-6 py-3 flex items-center justify-between">
                    <div className="flex gap-1.5">
                      <div className="w-3 h-3 rounded-full bg-rose-400"></div>
                      <div className="w-3 h-3 rounded-full bg-amber-400"></div>
                      <div className="w-3 h-3 rounded-full bg-emerald-400"></div>
                    </div>
                    <span className="text-xs font-mono text-slate-400">project_spec.json</span>
                  </div>

                  <div className="p-8">
                    <div className="flex justify-between items-start mb-6">
                      <div className="space-y-2">
                        <div className="flex gap-2">
                          <span className="px-2 py-0.5 bg-indigo-100 text-indigo-700 text-[10px] font-bold uppercase rounded">{topic}</span>
                          <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 text-[10px] font-bold uppercase rounded">{language}</span>
                        </div>
                        <h1 className="text-3xl font-bold text-slate-800 tracking-tight">{result.judul_proyek}</h1>
                      </div>
                    </div>

                    <div className="mb-8">
                      <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
                        <Layers className="w-4 h-4" /> Skenario Studi Kasus
                      </h3>
                      <div className="bg-slate-50 border border-slate-100 p-5 rounded-xl text-slate-700 leading-relaxed font-medium">
                        {result.skenario_studi_kasus}
                      </div>
                    </div>

                    <div className="mb-8">
                      <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4" /> Kriteria Wajib
                      </h3>
                      <ul className="space-y-3">
                        {result.kriteria_wajib.map((kriteria, idx) => (
                          <li key={idx} className="flex items-start gap-3 bg-white border border-slate-100 shadow-sm p-4 rounded-xl text-sm font-medium text-slate-700">
                            <div className="w-6 h-6 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 text-xs font-bold mt-0.5">
                              {idx + 1}
                            </div>
                            {kriteria}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="border-t border-slate-200 pt-8">
                      <button 
                        onClick={() => setShowMentorSolution(!showMentorSolution)}
                        className={`w-full py-4 rounded-xl border-2 border-dashed flex items-center justify-center gap-3 font-bold transition-all ${
                          showMentorSolution 
                            ? 'bg-rose-50 border-rose-200 text-rose-600' 
                            : 'bg-slate-50 border-slate-300 text-slate-600 hover:bg-slate-100 hover:border-slate-400'
                        }`}
                      >
                        {showMentorSolution ? <EyeOff className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
                        {showMentorSolution ? 'Sembunyikan Solusi' : 'Tampilkan Solusi (Khusus Mentor)'}
                      </button>

                      <AnimatePresence>
                        {showMentorSolution && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="overflow-hidden mt-4"
                          >
                            <div className="bg-[#1E1E1E] rounded-xl relative group border border-slate-800 shadow-inner overflow-hidden">
                              <div className="absolute top-0 right-0 p-3 opacity-40 group-hover:opacity-100 transition-opacity z-10 flex gap-2">
                                <span className="bg-rose-500/20 text-rose-400 text-[10px] font-bold px-2 py-1 rounded border border-rose-500/30 uppercase tracking-wider">
                                  Mentor Only
                                </span>
                              </div>
                              <SyntaxHighlighter 
                                language={language === 'Python' ? 'python' : language === 'C++' ? 'cpp' : 'javascript'}
                                style={vscDarkPlus}
                                showLineNumbers={true}
                                wrapLongLines={true}
                                PreTag="div"
                                CodeTagProps={{ className: 'whitespace-pre-wrap' }}
                                customStyle={{
                                  margin: 0,
                                  padding: '1.5rem',
                                  backgroundColor: 'transparent',
                                  fontSize: '0.875rem',
                                  fontFamily: 'var(--font-mono)'
                                }}
                              >
                                {result.solusi_kode.replace(/\\n/g, '\n')}
                              </SyntaxHighlighter>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </main>

      <footer className="max-w-7xl mx-auto px-4 md:px-8 py-8 md:py-12 text-center border-t border-slate-100 mt-8 md:mt-12">
        <p className="text-[9px] uppercase font-black tracking-[0.4em] text-slate-300">
          Built with Google Gemini • © 2026 CodeQuest
        </p>
      </footer>
    </div>
  );
}

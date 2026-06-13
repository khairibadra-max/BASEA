/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { 
  BookOpen, UploadCloud, Trash2, HelpCircle, CheckCircle2, 
  X, Volume2, Play, Pause, Loader2, Send, Sparkles, 
  FileText, Headphones, MessageSquare, AlertCircle, RefreshCw,
  Globe, Search, Link as LinkIcon, Youtube, Triangle, Clipboard, ChevronDown, Plus
} from "lucide-react";
import { CourseDocument } from "../types";

export default function NotebookLM() {
  const [documents, setDocuments] = useState<CourseDocument[]>([]);
  const [selectedDocId, setSelectedDocId] = useState<string>("");
  const [loadingDocs, setLoadingDocs] = useState<boolean>(false);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  
  // New source document upload states
  const [newDocName, setNewDocName] = useState<string>("");
  const [newDocCategory, setNewDocCategory] = useState<string>("IA");
  const [newDocText, setNewDocText] = useState<string>("");
  const [showUploadModal, setShowUploadModal] = useState<boolean>(false);
  const [showAddSourcesModal, setShowAddSourcesModal] = useState<boolean>(false);

  // Chat interface states
  const [chatPrompt, setChatPrompt] = useState<string>("");
  const [chatLoading, setChatLoading] = useState<boolean>(false);
  const [chatHistory, setChatHistory] = useState<{
    role: "user" | "assistant";
    content: string;
  }[]>([]);

  // Interactive Quiz states
  const [quizLoading, setQuizLoading] = useState<boolean>(false);
  const [quizQuestions, setQuizQuestions] = useState<{
    question: string;
    choices: string[];
    answerIndex: number;
    explanation: string;
  }[] | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [showQuizResults, setShowQuizResults] = useState<boolean>(false);

  // AI Podcast states
  const [podcastLoading, setPodcastLoading] = useState<boolean>(false);
  const [podcastDialogue, setPodcastDialogue] = useState<{
    speaker: string;
    text: string;
  }[] | null>(null);
  const [isPlayingPodcast, setIsPlayingPodcast] = useState<boolean>(false);
  const [podcastPlayIndex, setPodcastPlayIndex] = useState<number>(0);
  const [audioTimer, setAudioTimer] = useState<any>(null);

  // Chat references for scrolling
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Selected active document
  const activeDoc = documents.find(d => d.id === selectedDocId) || null;

  // 1. Fetch documents list
  const fetchDocuments = async () => {
    setLoadingDocs(true);
    try {
      const res = await fetch("/api/documents");
      const data = await res.json();
      if (data.documents) {
        setDocuments(data.documents);
        if (data.documents.length > 0 && !selectedDocId) {
          setSelectedDocId(data.documents[0].id);
        }
      }
    } catch (err) {
      console.error("Impossible de récupérer les documents:", err);
    } finally {
      setLoadingDocs(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  // Sync initial chat messages when active document changes
  useEffect(() => {
    if (activeDoc) {
      setChatHistory([
        {
          role: "assistant",
          content: `👋 Bonjour ! J'ai indexé le document de support de cours **"${activeDoc.name}"**.\n\nVous pouvez désormais chatter directement avec son contenu, cliquer sur ses concepts clés, ou générer un **Quiz Interactif** ou un **Podcast Audio d'étude** !`
        }
      ]);
      // Reset quiz and podcast
      setQuizQuestions(null);
      setQuizAnswers({});
      setShowQuizResults(false);
      setPodcastDialogue(null);
      setIsPlayingPodcast(false);
      setPodcastPlayIndex(0);
      if (audioTimer) {
        clearInterval(audioTimer);
        setAudioTimer(null);
      }
    } else {
      setChatHistory([
        {
          role: "assistant",
          content: "Sélectionnez un document de support pédagogique de cours à gauche pour l'analyser et l'auditer avec le tuteur d'IA (NotebookLM)."
        }
      ]);
    }
    scrollToBottom();
  }, [selectedDocId]);

  // Handle auto-scroll in chat
  const scrollToBottom = () => {
    setTimeout(() => {
      chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 60);
  };

  // 2. Clear Active Audio loop if unmounting
  useEffect(() => {
    return () => {
      if (audioTimer) clearInterval(audioTimer);
    };
  }, [audioTimer]);

  const handleGenerateMockContent = () => {
    const topics: Record<string, string> = {
      "IA": "Le présent document traite des architectures avancées de réseaux de neurones profonds, avec un focus sur les modèles Transformers (Attention is all you need). Il détaille l'auto-attention bidirectionnelle et les optimisations GPU pour l'entraînement.",
      "Data": "Ce chapitre explore les processus ETL (Extract, Transform, Load) et les architectures Data Mesh. Nous comparons les Data Warehouses, Data Lakes et les pipelines d'ingestion en temps réel avec Kafka.",
      "DevOps": "Méthodologie de déploiement en intégration continue (CI/CD). L'accent est mis sur la containérisation Docker, l'orchestration avec Kubernetes et le monitoring automatisé avec Prometheus & Grafana.",
      "Méthodologie": "Framework Scrum et cycle de vie de développement agile. Nous abordons la construction d'un Product Backlog, l'estimation en Story Points, et la vélocité d'une équipe de développement."
    };
    setNewDocText(topics[newDocCategory] || topics["IA"]);
  };

  // 3. Upload a new mock document
  const handleUploadDocumentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDocName.trim()) return;

    setIsUploading(true);
    try {
      const res = await fetch("/api/documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newDocName.endsWith(".pdf") ? newDocName : `${newDocName}.pdf`,
          category: newDocCategory,
          textContent: newDocText
        })
      });
      const data = await res.json();
      if (data.success && data.document) {
        setDocuments(prev => [...prev, data.document]);
        setSelectedDocId(data.document.id);
        setNewDocName("");
        setNewDocText("");
        setShowUploadModal(false);
        alert(`Document "${data.document.name}" chargé et classifié avec succès !`);
      }
    } catch (err) {
      console.error(err);
      alert("Une erreur s'est produite lors de l'envoi du document.");
    } finally {
      setIsUploading(false);
    }
  };

  // 4. Delete document
  const handleDeleteDocument = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Voulez-vous vraiment supprimer ce document de support de cours ?")) return;

    try {
      const res = await fetch(`/api/documents/${id}`, {
        method: "DELETE"
      });
      const data = await res.json();
      if (data.success) {
        const filtered = documents.filter(d => d.id !== id);
        setDocuments(filtered);
        if (selectedDocId === id) {
          setSelectedDocId(filtered.length > 0 ? filtered[0].id : "");
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  // 5. Send chat question grounded on active doc
  const handleSendQuestion = async (forcedPrompt?: string) => {
    const textToSend = forcedPrompt || chatPrompt;
    if (!textToSend.trim()) return;

    setChatHistory(prev => [...prev, { role: "user", content: textToSend }]);
    setChatPrompt("");
    setChatLoading(true);
    scrollToBottom();

    try {
      const res = await fetch("/api/documents/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          documentId: selectedDocId,
          prompt: textToSend
        })
      });
      const data = await res.json();
      if (data.success) {
        setChatHistory(prev => [...prev, { role: "assistant", content: data.result }]);
      } else {
        throw new Error(data.error);
      }
    } catch (err: any) {
      setChatHistory(prev => [...prev, { 
        role: "assistant", 
        content: `⚠️ **Erreur d'analyse** : ${err.message || "Une erreur est survenue lors de la communication sémantique avec Gemini."}` 
      }]);
    } finally {
      setChatLoading(false);
      scrollToBottom();
    }
  };

  // 6. Generate 3-questions Interactive QCM Quiz
  const handleGenerateQuiz = async () => {
    if (!selectedDocId) return;
    setQuizLoading(true);
    setQuizQuestions(null);
    setQuizAnswers({});
    setShowQuizResults(false);

    try {
      const res = await fetch("/api/documents/generate-quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ documentId: selectedDocId })
      });
      const data = await res.json();
      if (data.success && data.quiz) {
        setQuizQuestions(data.quiz);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setQuizLoading(false);
    }
  };

  // 7. Generate Simulated AI Podcast conversation
  const handleGeneratePodcast = async () => {
    if (!selectedDocId) return;
    setPodcastLoading(true);
    setPodcastDialogue(null);
    setIsPlayingPodcast(false);
    setPodcastPlayIndex(0);
    if (audioTimer) {
      clearInterval(audioTimer);
      setAudioTimer(null);
    }

    try {
      const res = await fetch("/api/documents/generate-podcast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ documentId: selectedDocId })
      });
      const data = await res.json();
      if (data.success && data.podcast) {
        setPodcastDialogue(data.podcast);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setPodcastLoading(false);
    }
  };

  // 8. Handle media player podcast simulation
  const togglePlayPodcast = () => {
    if (!podcastDialogue) return;

    if (isPlayingPodcast) {
      setIsPlayingPodcast(false);
      if (audioTimer) {
        clearInterval(audioTimer);
        setAudioTimer(null);
      }
    } else {
      setIsPlayingPodcast(true);
      // Fast dialogue progression loop simulation
      const interval = setInterval(() => {
        setPodcastPlayIndex(prev => {
          if (prev >= podcastDialogue.length - 1) {
            clearInterval(interval);
            setIsPlayingPodcast(false);
            return prev;
          }
          return prev + 1;
        });
      }, 5000); // 5 seconds per dialogue row
      setAudioTimer(interval);
    }
  };

  // Calculate quiz score
  const correctCount = quizQuestions 
    ? quizQuestions.filter((q, idx) => quizAnswers[idx] === q.answerIndex).length 
    : 0;

  return (
    <div className="space-y-6" id="notebooklm-interactive-container">
      
      {/* Upper header section */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4" id="notebooklm-dashboard-header">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <span className="px-2 py-0.5 rounded text-[9px] font-bold font-mono tracking-wider bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 uppercase">
              Module NotebookLM
            </span>
            <span className="text-slate-500">•</span>
            <span className="text-xs font-semibold text-slate-400 flex items-center space-x-1 font-mono">
              <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
              <span>Ggrounded on Gemini 3.5</span>
            </span>
          </div>
          <h1 className="text-lg font-bold text-white font-sans tracking-tight flex items-center space-x-2">
            <BookOpen className="h-5 w-5 text-indigo-400" />
            <span>Documents de Support de Cours Interactifs</span>
          </h1>
          <p className="text-xs text-slate-400 font-sans max-w-2xl">
            Centralisez, consultez et dialoguez avec vos cours d'IA et de Deep learning. NotebookLM extrait les concepts essentiels de vos PDFs, vous questionne via des QCM dynamiques et génère des guides audio sur-mesure.
          </p>
        </div>

        {/* Action buttons */}
        <div className="flex items-center space-x-3 self-start md:self-center">
          <button
            onClick={() => setShowAddSourcesModal(true)}
            className="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold font-sans py-2.5 px-4 rounded-xl shadow-sm transition-all flex items-center justify-center space-x-2"
            id="btn-trigger-add-sources"
          >
            <Plus className="h-4 w-4 text-indigo-400" />
            <span>Add Sources</span>
          </button>
          
          <button
            onClick={() => setShowUploadModal(true)}
            className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold font-sans py-2.5 px-4 rounded-xl shadow-lg shadow-indigo-500/5 transition-all flex items-center justify-center space-x-2"
            id="btn-trigger-upload-modal"
          >
            <UploadCloud className="h-4 w-4" />
            <span>Charger un Support PDF</span>
          </button>
        </div>
      </div>

      {/* Main Grid View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="notebooklm-split-workspace">
        
        {/* Left Side: Source documents list (column-span 4) */}
        <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between h-[640px]" id="sources-sidebar-panel">
          <div className="space-y-4 flex-1 overflow-hidden flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 shrink-0">
              <span className="text-xs font-bold text-white font-sans uppercase tracking-wider block">Sources Pédagogiques ({documents.length})</span>
              <button 
                onClick={fetchDocuments}
                className="text-[10px] text-slate-400 hover:text-white flex items-center space-x-1"
                title="Actualiser les documents"
              >
                <RefreshCw className="h-3 w-3" />
                <span>Recharger</span>
              </button>
            </div>

            {loadingDocs ? (
              <div className="flex-1 flex flex-col items-center justify-center space-y-2 py-12">
                <Loader2 className="h-6 w-6 text-indigo-400 animate-spin" />
                <span className="text-xs text-slate-500 font-sans">Chargement des cours...</span>
              </div>
            ) : documents.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-6 space-y-3">
                <FileText className="h-10 w-10 text-slate-700" />
                <p className="text-xs text-slate-500 font-sans italic">
                  Aucun document de support n'est disponible. Chargez en un à l'aide du bouton ci-dessus !
                </p>
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto space-y-2 pr-1" id="sources-buttons-scroller">
                {documents.map((doc) => {
                  const isActive = doc.id === selectedDocId;
                  return (
                    <div
                      key={doc.id}
                      onClick={() => setSelectedDocId(doc.id)}
                      className={`p-3 rounded-xl border transition-all cursor-pointer relative group flex flex-col justify-between ${
                        isActive 
                          ? "bg-indigo-600/10 border-indigo-500 text-white" 
                          : "bg-slate-950/60 border-slate-850 hover:border-slate-700 text-slate-300"
                      }`}
                    >
                      <div className="flex items-start justify-between space-x-2">
                        <div className="flex items-start space-x-2.5">
                          <div className={`p-1.5 rounded-lg shrink-0 ${isActive ? "bg-indigo-600/20 text-indigo-400" : "bg-slate-900 text-slate-400"}`}>
                            <FileText className="h-4 w-4" />
                          </div>
                          <div>
                            <span className="font-sans font-bold text-xs line-clamp-1 break-all pr-4">{doc.name}</span>
                            <span className="text-[10px] uppercase font-mono text-slate-500 font-bold block mt-0.5">{doc.category} • {doc.pages} Pages</span>
                          </div>
                        </div>

                        {/* Delete button option */}
                        <button
                          onClick={(e) => handleDeleteDocument(doc.id, e)}
                          className="opacity-0 group-hover:opacity-100 p-1 text-slate-500 hover:text-rose-400 hover:bg-slate-900 rounded transition-all shrink-0 absolute right-1.5 top-1.5"
                          title="Supprimer la source"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="text-[10px] text-slate-400 font-sans mt-2 line-clamp-2 leading-relaxed bg-slate-950/40 p-1.5 rounded border border-slate-850/30">
                        {doc.summary}
                      </div>

                      <div className="flex justify-between items-center mt-2.5 text-[9px] font-mono text-slate-500">
                        <span>Taille: {doc.size}</span>
                        <span>{doc.uploadDate}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* User Guide/Tip bottom bar */}
          <div className="p-3 bg-slate-950/60 border border-slate-850 rounded-xl space-y-1 mt-4 shrink-0" id="sources-bottom-footer">
            <span className="text-[9px] font-mono font-bold text-slate-500 block uppercase">Système de Fichiers</span>
            <p className="text-[10px] text-slate-400 font-sans leading-relaxed">
              Vos documents sont injectés directement dans la fenêtre contextuelle du modèle pour alimenter l'analyse locale sans hallucinations.
            </p>
          </div>
        </div>

        {/* Right Side: Active document Interactive Panel (column-span 8) */}
        <div className="lg:col-span-8 flex flex-col gap-6" id="selected-source-interactive-panel">
          
          {activeDoc ? (
            <>
              {/* Document profile brief & Studio tabs (Chat / Quiz / Podcast) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* 1. Grounded Chatbot workspace (Left card) */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col h-[640px] justify-between" id="grounded-chat-workspace">
                  <div className="pb-3 border-b border-slate-800 space-y-1 shrink-0">
                    <h2 className="text-xs font-bold text-white font-sans uppercase tracking-wider flex items-center space-x-2">
                      <MessageSquare className="h-4 w-4 text-indigo-400" />
                      <span>Chat avec le document</span>
                    </h2>
                    <p className="text-[11px] text-slate-400">
                      Posez des colles sur <strong className="text-slate-200">{activeDoc.name}</strong>.
                    </p>
                  </div>

                  {/* Chat message list area */}
                  <div className="flex-1 my-4 overflow-y-auto space-y-3.5 pr-1 text-xs" id="grounded-chat-scroller">
                    {chatHistory.map((m, idx) => (
                      <div
                        key={idx}
                        className={`p-3 rounded-xl border flex flex-col ${
                          m.role === 'user'
                            ? "bg-slate-950 border-slate-800 text-slate-200 ml-6"
                            : "bg-slate-850/50 border-slate-800 text-slate-300 mr-6"
                        }`}
                      >
                        <span className="text-[9px] font-mono font-bold text-slate-500 uppercase block mb-1">
                          {m.role === 'user' ? 'Étudiant (Vous)' : 'Tuteur Pédagogique'}
                        </span>
                        <p className="font-sans whitespace-pre-wrap leading-relaxed">{m.content}</p>
                      </div>
                    ))}

                    {chatLoading && (
                      <div className="flex items-center space-x-2 text-slate-400 p-2.5 bg-slate-950/40 border border-slate-850/50 rounded-xl mr-6 animate-pulse">
                        <Loader2 className="h-3.5 w-3.5 text-indigo-400 animate-spin" />
                        <span className="font-sans text-[11px]">Gemini extrait les informations du PDF...</span>
                      </div>
                    )}
                    <div ref={chatEndRef} />
                  </div>

                  {/* Contextual Suggestions & inputs */}
                  <div className="space-y-2.5 shrink-0">
                    {/* Quick Concept click suggestion chips */}
                    <div className="flex flex-wrap gap-1">
                      {activeDoc.keyConcepts.map((concept, idx) => (
                        <button
                          key={idx}
                          onClick={() => handleSendQuestion(`Explique-moi en détail le concept de : "${concept}"`)}
                          disabled={chatLoading}
                          className="px-2 py-1 rounded bg-slate-950 hover:bg-slate-800 border border-slate-850 text-slate-400 hover:text-white transition-all text-[10px] font-sans"
                        >
                          {concept}
                        </button>
                      ))}
                    </div>

                    {/* Chat Text Input */}
                    <div className="relative">
                      <input
                        type="text"
                        disabled={chatLoading}
                        value={chatPrompt}
                        onChange={(e) => setChatPrompt(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleSendQuestion()}
                        placeholder={`Questionner ce PDF (ex: 'Que décrit le chapitre 1 ?')`}
                        className="bg-slate-950 border border-slate-800 text-slate-200 text-xs font-sans rounded-xl pl-3.5 pr-10 py-2.5 w-full focus:outline-none focus:border-indigo-500 transition-colors placeholder-slate-600 disabled:opacity-50"
                      />
                      <button
                        onClick={() => handleSendQuestion()}
                        disabled={chatLoading || !chatPrompt.trim()}
                        className="absolute right-2 top-2 p-1 text-slate-400 hover:text-indigo-400 disabled:text-slate-700 transition-colors"
                      >
                        <Send className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* 2. Study Guide / Quiz & Podcast Generator Studio (Right column) */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col h-[640px] overflow-y-auto space-y-5" id="study-guide-studio">
                  
                  {/* Top Header of Studio */}
                  <div>
                    <h2 className="text-xs font-bold text-white font-sans uppercase tracking-wider flex items-center space-x-2">
                      <Sparkles className="h-4 w-4 text-indigo-400" />
                      <span>NotebookLM Studio d'Étude</span>
                    </h2>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Générez des ressources d'apprentissage basées sur <strong className="text-slate-200">{activeDoc.name}</strong>.
                    </p>
                  </div>

                  {/* Section A: Podcaster/Audio Guide Generation */}
                  <div className="bg-slate-950 border border-slate-850 p-4 rounded-xl space-y-3" id="podcast-generator-block">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] uppercase font-mono font-bold text-indigo-400 flex items-center space-x-1.5">
                        <Headphones className="h-3.5 w-3.5" />
                        <span>Discussion Audio double hôte (Podcast)</span>
                      </span>
                      {podcastDialogue && (
                        <span className="text-[9px] font-mono text-emerald-400 uppercase font-bold">Généré avec succès !</span>
                      )}
                    </div>
                    
                    <p className="text-[11px] text-slate-400 font-sans leading-relaxed">
                      Transformez ce document de cours passif en une discussion dynamique entre deux hôtes d'IA, <strong>Amina</strong> et <strong>Jean-Pierre</strong>.
                    </p>

                    {podcastDialogue ? (
                      <div className="space-y-3">
                        {/* Audio Wave player */}
                        <div className="bg-slate-900 border border-slate-800 p-3 rounded-lg flex items-center justify-between" id="simulated-audio-player">
                          <button
                            onClick={togglePlayPodcast}
                            className={`p-2 rounded-full flex items-center justify-center transition-all ${
                              isPlayingPodcast ? "bg-rose-600 text-white animate-pulse" : "bg-indigo-600 text-white"
                            }`}
                          >
                            {isPlayingPodcast ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                          </button>
                          
                          <div className="flex-1 mx-3">
                            <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 mb-1">
                              <span className="font-bold">{isPlayingPodcast ? "Lecture en cours. Amina et J.P. débattent..." : "Podcast en Pause"}</span>
                              <span>Dialogue {podcastPlayIndex + 1}/{podcastDialogue.length}</span>
                            </div>
                            
                            {/* Animated sound equalizer dots */}
                            <div className="flex items-end space-x-0.5 h-4 pt-1">
                              {Array.from({ length: 24 }).map((_, i) => {
                                const height = isPlayingPodcast ? Math.max(15, Math.floor(Math.random() * 100)) : 15;
                                return (
                                  <div 
                                    key={i} 
                                    className="bg-indigo-500 rounded-full flex-1 transition-all duration-300" 
                                    style={{ height: `${height}%` }}
                                  />
                                );
                              })}
                            </div>
                          </div>
                        </div>

                        {/* Dialogue subtitle content boxes */}
                        <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-850 space-y-1.5 max-h-[140px] overflow-y-auto">
                          {podcastDialogue.map((line, idx) => {
                            const isCurrent = idx === podcastPlayIndex;
                            return (
                              <div 
                                key={idx} 
                                className={`p-2 rounded transition-all text-[11px] ${
                                  isCurrent 
                                    ? "bg-indigo-600/10 border border-indigo-500/20 text-slate-100 font-medium scale-[1.01]" 
                                    : "opacity-40 text-slate-400"
                                }`}
                              >
                                <strong className="font-sans block text-[10px] uppercase tracking-wider text-indigo-400">
                                  {line.speaker} :
                                </strong>
                                <p className="font-sans leading-relaxed mt-0.5">{line.text}</p>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={handleGeneratePodcast}
                        disabled={podcastLoading}
                        className="w-full bg-slate-900 hover:bg-slate-850 hover:text-white text-slate-300 text-xs font-semibold py-2 px-3 rounded-lg border border-slate-800 transition-colors flex items-center justify-center space-x-2 disabled:opacity-50"
                      >
                        {podcastLoading ? (
                          <>
                            <Loader2 className="h-4.5 w-4.5 text-indigo-400 animate-spin" />
                            <span>Génération de la transcription audio par Gemini...</span>
                          </>
                        ) : (
                          <>
                            <Volume2 className="h-4.5 w-4.5 text-indigo-400" />
                            <span>Générer un Épisode Audio (Format Podcast)</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>

                  {/* Section B: Study Quiz (QCM Generation) */}
                  <div className="bg-slate-950 border border-slate-850 p-4 rounded-xl space-y-3" id="quiz-generator-block">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] uppercase font-mono font-bold text-amber-500 flex items-center space-x-1.5">
                        <HelpCircle className="h-3.5 w-3.5" />
                        <span>Quiz pédagogique interactif (3 QCM)</span>
                      </span>
                      {quizQuestions && (
                        <span className="text-[9px] font-mono text-amber-400 uppercase font-bold">Prêt pour évaluation !</span>
                      )}
                    </div>
                    
                    <p className="text-[11px] text-slate-400 font-sans leading-relaxed">
                      Testez directement vos connaissances ou formez vos élèves en générant un questionnaire chronométré de 3 questions à partir des explications de ce guide.
                    </p>

                    {quizQuestions ? (
                      <div className="space-y-4">
                        {quizQuestions.map((q, qIdx) => {
                          const userAns = quizAnswers[qIdx];
                          const hasAnswered = showQuizResults;

                          return (
                            <div key={qIdx} className="bg-slate-900 border border-slate-850 p-3 rounded-lg space-y-2">
                              {/* Question line */}
                              <h4 className="text-xs font-bold text-white font-sans">
                                {qIdx + 1}. {q.question}
                              </h4>

                              {/* Choices radio links */}
                              <div className="space-y-1.5">
                                {q.choices.map((choice, cIdx) => {
                                  const isSelected = userAns === cIdx;
                                  const isCorrect = q.answerIndex === cIdx;
                                  let btnClass = "bg-slate-950 border-slate-850 text-slate-300";
                                  
                                  if (isSelected) {
                                    btnClass = "bg-indigo-600/10 border-indigo-500 text-white";
                                  }

                                  if (hasAnswered) {
                                    if (isCorrect) {
                                      btnClass = "bg-emerald-500/10 border-emerald-500 text-emerald-400 font-semibold";
                                    } else if (isSelected) {
                                      btnClass = "bg-rose-500/10 border-rose-500 text-rose-400";
                                    }
                                  }

                                  return (
                                    <button
                                      key={cIdx}
                                      disabled={hasAnswered}
                                      onClick={() => setQuizAnswers(prev => ({ ...prev, [qIdx]: cIdx }))}
                                      className={`w-full text-left p-2 rounded-lg border text-[11px] font-sans transition-all flex items-center justify-between ${btnClass}`}
                                    >
                                      <span>{choice}</span>
                                      {isSelected && !hasAnswered && <span className="h-1.5 w-1.5 rounded-full bg-indigo-400"></span>}
                                      {hasAnswered && isCorrect && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />}
                                    </button>
                                  );
                                })}
                              </div>

                              {/* Explanation block once verified */}
                              {hasAnswered && (
                                <div className="p-2 bg-slate-950 rounded text-[10px] text-slate-400 italic font-sans leading-relaxed border-l-2 border-indigo-500">
                                  <strong>Explication</strong>: {q.explanation}
                                </div>
                              )}
                            </div>
                          );
                        })}

                        {/* Footer action buttons for Quiz */}
                        <div className="flex items-center justify-between pt-2">
                          {!showQuizResults ? (
                            <button
                              onClick={() => {
                                if (Object.keys(quizAnswers).length < 3) {
                                  alert("Veuillez répondre à toutes les questions avant de valider !");
                                  return;
                                }
                                setShowQuizResults(true);
                              }}
                              className="bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-bold font-sans py-1.5 px-3 rounded-lg transition-colors shadow"
                            >
                              Valider les Réponses
                            </button>
                          ) : (
                            <div className="flex items-center justify-between w-full">
                              <span className="text-[11px] font-bold text-white font-sans">
                                Résultat : <span className="text-emerald-400">{correctCount}/3</span> réponses correctes
                              </span>
                              <button
                                onClick={handleGenerateQuiz}
                                className="text-[10px] text-slate-400 hover:text-white underline font-sans"
                              >
                                Recommencer avec un nouveau Quiz
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={handleGenerateQuiz}
                        disabled={quizLoading}
                        className="w-full bg-slate-900 hover:bg-slate-850 hover:text-white text-slate-300 text-xs font-semibold py-2 px-3 rounded-lg border border-slate-800 transition-colors flex items-center justify-center space-x-2 disabled:opacity-50"
                      >
                        {quizLoading ? (
                          <>
                            <Loader2 className="h-4.5 w-4.5 text-indigo-400 animate-spin" />
                            <span>Génération du Quiz ciblé par Gemini...</span>
                          </>
                        ) : (
                          <>
                            <HelpCircle className="h-4.5 w-4.5 text-indigo-400" />
                            <span>Générer un Mini QCM d'Évaluation</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>

              </div>
            </>
          ) : (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center flex flex-col items-center justify-center space-y-4" id="empty-notebooklm-notice">
              <BookOpen className="h-16 w-16 text-slate-700 animate-pulse" />
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-white font-sans">Aucun document actif</h3>
                <p className="text-xs text-slate-400 font-sans max-w-md mx-auto">
                  Veuillez choisir l'une des sources de cours d'intelligence artificielle à gauche pour commencer son étude guidée, générer des questionnaires interactifs ou chatter directement avec l'IA.
                </p>
              </div>
            </div>
          )}

        </div>
      </div>

      {/* 9. Upload Document Floating Modal overlay */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in" id="upload-dialog-box">
          <div className="bg-white rounded-3xl w-full max-w-lg p-8 space-y-6 shadow-2xl relative border border-slate-200">
            <button
              onClick={() => setShowUploadModal(false)}
              className="absolute right-6 top-6 p-2 rounded-full hover:bg-slate-100 text-slate-500 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>

            <div>
              <h2 className="text-xl font-normal text-slate-800 font-sans tracking-tight flex items-center space-x-2">
                <UploadCloud className="h-6 w-6 text-blue-500" />
                <span>Charger un nouveau Support</span>
              </h2>
              <p className="text-sm text-slate-500 font-sans mt-2">
                Importez et indexez instantanément un nouveau document pour enrichir le NotebookLM.
              </p>
            </div>

            <form onSubmit={handleUploadDocumentSubmit} className="space-y-5">
              {/* Doc Title */}
              <div className="space-y-1.5">
                <label className="text-sm text-slate-700 font-sans font-medium">Nom du document PDF</label>
                <input
                  type="text"
                  required
                  value={newDocName}
                  onChange={(e) => setNewDocName(e.target.value)}
                  placeholder="Ex: architecture_recurrent_networks.pdf"
                  className="bg-white border border-slate-200 rounded-2xl px-4 py-3 w-full text-sm font-sans text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all shadow-sm"
                />
              </div>

              {/* Category */}
              <div className="space-y-1.5">
                <label className="text-sm text-slate-700 font-sans font-medium">Catégorie thématique</label>
                <select
                  value={newDocCategory}
                  onChange={(e) => setNewDocCategory(e.target.value)}
                  className="bg-white border border-slate-200 rounded-2xl px-4 py-3 w-full text-sm font-sans text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all shadow-sm appearance-none"
                >
                  <option value="IA">Intelligence Artificielle (IA)</option>
                  <option value="Data">Data Science & Analytics</option>
                  <option value="DevOps">MLOps & DevOps</option>
                  <option value="Méthodologie">Méthodologie & Prompts</option>
                </select>
              </div>

              {/* Text content raw parser simulation */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-sm text-slate-700 font-sans font-medium">Contenu textuel du support (Sujet d'étude)</label>
                  <button 
                    type="button"
                    onClick={handleGenerateMockContent}
                    className="flex items-center space-x-1.5 text-xs text-blue-600 hover:text-blue-700 font-medium transition-colors"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Générer avec l'IA</span>
                  </button>
                </div>
                <textarea
                  required
                  value={newDocText}
                  onChange={(e) => setNewDocText(e.target.value)}
                  placeholder={`Insérez ici le contenu chapitré du support de cours. L'IA utilisera ce texte d'ancrage pour formuler toutes ses réponses et concevoir ses quiz interactifs...`}
                  rows={5}
                  className="bg-white border border-slate-200 rounded-2xl px-4 py-3 w-full text-sm font-sans text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all shadow-sm resize-none"
                />
              </div>

              <div className="flex items-center space-x-3 pt-4 justify-end" id="upload-dialog-actions">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="px-5 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-full text-sm font-medium font-sans transition-all shadow-sm hover:border-slate-300"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={isUploading || !newDocName.trim() || !newDocText.trim()}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-300 disabled:text-slate-500 text-white rounded-full text-sm font-medium font-sans flex items-center space-x-2 transition-all shadow-md hover:shadow-lg disabled:shadow-none"
                >
                  {isUploading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin text-white" />
                      <span>Extraction...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4 text-white" />
                      <span>Indexer & Créer la source</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 10. Add Sources Floating Modal overlay (Matches screenshot) */}
      {showAddSourcesModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in" id="add-sources-dialog-box">
          <div className="bg-white rounded-3xl w-full max-w-3xl p-10 space-y-8 shadow-2xl relative border border-slate-200">
            <button
              onClick={() => setShowAddSourcesModal(false)}
              className="absolute right-6 top-6 p-2 rounded-full hover:bg-slate-100 text-slate-500 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="text-center space-y-1">
              <h2 className="text-2xl font-normal text-slate-800 font-sans tracking-tight">
                Create Audio and Video Overviews from
              </h2>
              <h2 className="text-2xl font-normal font-sans bg-gradient-to-r from-blue-400 via-indigo-400 to-emerald-400 bg-clip-text text-transparent tracking-tight">
                your documents
              </h2>
            </div>

            {/* Top Search Input mimicking a full web search container */}
            <div className="w-full relative border border-blue-500 rounded-3xl p-3 bg-white flex flex-col justify-center shadow-sm">
              <div className="flex items-center justify-between px-2 pb-2">
                <span className="text-sm font-sans text-slate-600">Search the web for new sources</span>
              </div>
              <div className="flex items-center justify-between bg-white px-1">
                <div className="flex items-center space-x-2">
                  <button className="flex items-center space-x-1.5 px-3 py-1.5 rounded-full border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-sans transition-colors">
                    <Globe className="h-4 w-4" />
                    <span>Web</span>
                    <ChevronDown className="h-3.5 w-3.5 text-slate-400 ml-1" />
                  </button>
                  <button className="flex items-center space-x-1.5 px-3 py-1.5 rounded-full border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-sans transition-colors">
                    <Sparkles className="h-4 w-4" />
                    <span>Fast research</span>
                    <ChevronDown className="h-3.5 w-3.5 text-slate-400 ml-1" />
                  </button>
                </div>
                <button className="p-2 rounded-full bg-slate-50 hover:bg-slate-100 text-slate-500 transition-colors">
                  <Search className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Bottom Drop Zone / Actions container */}
            <div className="w-full border border-dashed border-slate-200 rounded-3xl bg-slate-50 min-h-[300px] flex flex-col items-center justify-center relative p-8">
              <div className="text-center space-y-2 mb-10 mt-8">
                <h3 className="text-xl text-slate-800 font-sans tracking-tight">
                  or drop your files
                </h3>
                <p className="text-sm text-slate-500 font-sans">
                  pdf, images, docs, audio, <span className="underline decoration-slate-300 underline-offset-4 cursor-pointer hover:text-slate-700 transition-colors">and more</span>
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <label className="flex items-center space-x-2 px-5 py-2.5 bg-white border border-slate-200 rounded-full hover:bg-slate-50 transition-colors shadow-sm text-slate-800 text-sm font-sans font-medium hover:border-slate-300 cursor-pointer">
                  <UploadCloud className="h-4 w-4" />
                  <span>Upload files</span>
                  <input 
                    type="file" 
                    className="hidden" 
                    multiple 
                    accept=".pdf,.doc,.docx,.txt,image/*" 
                    onChange={(e) => {
                      if (e.target.files && e.target.files.length > 0) {
                          const file = e.target.files[0];
                          // Prefill the doc name with the actual file name
                          setNewDocName(file.name);
                          setShowAddSourcesModal(false);
                          setShowUploadModal(true);
                      }
                    }} 
                  />
                </label>

                <button className="flex items-center space-x-2 px-5 py-2.5 bg-white border border-slate-200 rounded-full hover:bg-slate-50 transition-colors shadow-sm text-slate-800 text-sm font-sans font-medium hover:border-slate-300">
                  <div className="flex -space-x-1">
                    <LinkIcon className="h-4 w-4" />
                    <Youtube className="h-4 w-4 text-red-500" />
                  </div>
                  <span>Websites</span>
                </button>

                <button className="flex items-center space-x-2 px-5 py-2.5 bg-white border border-slate-200 rounded-full hover:bg-slate-50 transition-colors shadow-sm text-slate-800 text-sm font-sans font-medium hover:border-slate-300">
                  <Triangle className="h-4 w-4 text-slate-600" />
                  <span>Drive</span>
                </button>

                <button className="flex items-center space-x-2 px-5 py-2.5 bg-white border border-slate-200 rounded-full hover:bg-slate-50 transition-colors shadow-sm text-slate-800 text-sm font-sans font-medium hover:border-slate-300">
                  <Clipboard className="h-4 w-4" />
                  <span>Copied text</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

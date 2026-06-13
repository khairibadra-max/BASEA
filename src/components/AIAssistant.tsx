/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import { Sparkles, Send, BrainCircuit, BarChart3, AlertTriangle, FileSpreadsheet, Loader2 } from "lucide-react";
import { Order, Attestation } from "../types";

interface AIAssistantProps {
  orders: Order[];
  attestations: Attestation[];
}

export default function AIAssistant({ orders, attestations }: AIAssistantProps) {
  const [prompt, setPrompt] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<{
    id: string;
    role: "user" | "assistant";
    content: string;
    isDemo?: boolean;
  }[]>([
    {
      id: "init",
      role: "assistant",
      content: `### 🤖 Assistant Pédagogique Intelligent (Gémini 3.5)

Je suis connecté en temps réel aux données de votre centre de formation.
**Capacités activées :**
* 📊 **Audit de 2000 lignes de commande** : Identification des inscrits sans attestation.
* ✍️ **Modèles de synthèse** : Rédaction automatisée des bilans hebdomadaires de performance.
* 🛡️ **Productivité** : Plan d'automatisation documentaire.

*Sélectionnez un raccourci rapide ci-dessous ou saisissez votre question personnalisée !*`
    }
  ]);

  const handleSendPrompt = async (customPrompt?: string | null, type = "general") => {
    const activeText = customPrompt || prompt;
    if (!activeText.trim()) return;

    // Add user message
    const userMsgId = `user_${Date.now()}`;
    setMessages(prev => [...prev, { id: userMsgId, role: "user", content: activeText }]);
    
    setPrompt("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/gemini/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: activeText, type })
      });
      const data = await response.json();

      if (data.success) {
        setMessages(prev => [...prev, {
          id: `ai_${Date.now()}`,
          role: "assistant",
          content: data.result,
          isDemo: data.isDemoMode
        }]);
      } else {
        throw new Error(data.error || "Une erreur est survenue lors du traitement.");
      }
    } catch (err: any) {
      setMessages(prev => [...prev, {
        id: `ai_err_${Date.now()}`,
        role: "assistant",
        content: `❌ **Erreur lors de la communication serveur** : ${err.message || 'Impossible de joindre le service d\'IA.'}`
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([messages[0]]);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col h-[520px] justify-between" id="ai-assistant-container">
      {/* Header Info */}
      <div className="space-y-1 pb-3 border-b border-slate-800 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold text-white font-sans flex items-center space-x-2">
            <BrainCircuit className="h-4 w-4 text-indigo-400" />
            <span>Synthèse & Intelligence Documentaire</span>
          </h2>
          <p className="text-xs text-slate-400 font-sans">
            Automatisation de rapports et d'audit du fichier Excel par IA.
          </p>
        </div>
        <button
          onClick={clearChat}
          className="text-[10px] text-slate-500 hover:text-slate-300 underline font-sans"
        >
          Réinitialiser
        </button>
      </div>

      {/* Message vertical scroller */}
      <div className="flex-1 my-4 overflow-y-auto space-y-4 pr-1 text-xs" id="ai-chat-thread">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex flex-col space-y-1 p-3.5 rounded-xl border ${
              m.role === 'user' 
                ? "bg-slate-950 border-slate-800 text-slate-200 ml-6" 
                : "bg-slate-850/60 border-slate-800 text-slate-300 mr-6"
            }`}
          >
            <div className="flex items-center justify-between text-[10px] font-mono text-slate-500">
              <span className="font-bold flex items-center space-x-1">
                {m.role === 'user' ? 'Vous' : 'DocuIntel AI'}
                {m.role === 'assistant' && <Sparkles className="h-3 w-3 text-indigo-400 ml-1" />}
              </span>
              {m.isDemo && <span className="text-indigo-400 uppercase font-bold text-[9px] bg-indigo-505/10 px-1 rounded">Simulation</span>}
            </div>
            
            {/* Markdown styling support inside plain layout with beautiful line preservation */}
            <div className="space-y-1 font-sans leading-relaxed whitespace-pre-wrap">
              {m.content}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex items-center space-x-2.5 text-slate-400 p-3 bg-slate-850/35 rounded-xl mr-6 animate-pulse" id="ai-loading-indicator">
            <Loader2 className="h-4 w-4 text-indigo-400 animate-spin" />
            <span className="font-sans text-xs">Traitement analytique en cours (Gemini 3.5)...</span>
          </div>
        )}
      </div>

      {/* Input controls and prompt shortcuts */}
      <div className="space-y-3 pt-3 border-t border-slate-800" id="ai-controls-input-panel">
        {/* Quick select prompt chips */}
        <div className="flex flex-wrap gap-1.5" id="ai-quick-selectors">
          <button
            onClick={() => handleSendPrompt("Rédiger un audit complet du fichier Excel de 2000 lignes", "audit_excel")}
            disabled={isLoading}
            className="flex items-center space-x-1 px-2.5 py-1 rounded bg-slate-950 hover:bg-slate-850 border border-slate-800 text-slate-300 font-sans font-medium hover:text-white transition-colors"
          >
            <FileSpreadsheet className="h-3 w-3 text-indigo-400" />
            <span>Auditer l'Excel</span>
          </button>

          <button
            onClick={() => handleSendPrompt("Générer un tableau de synthèse pour le bilan hebdomadaire", "synthesis")}
            disabled={isLoading}
            className="flex items-center space-x-1 px-2.5 py-1 rounded bg-slate-950 hover:bg-slate-850 border border-slate-800 text-slate-300 font-sans font-medium hover:text-white transition-colors"
          >
            <BarChart3 className="h-3 w-3 text-indigo-400" />
            <span>Bilan Hebdo</span>
          </button>

          <button
            onClick={() => handleSendPrompt("Analyser les écarts de validation d'attestations", "audit_missing")}
            disabled={isLoading}
            className="flex items-center space-x-1 px-2.5 py-1 rounded bg-slate-950 hover:bg-slate-850 border border-slate-800 text-slate-300 font-sans font-medium hover:text-white transition-colors"
          >
            <AlertTriangle className="h-3 w-3 text-indigo-400" />
            <span>Analyser Écarts</span>
          </button>
        </div>

        {/* TextInput form */}
        <div className="relative">
          <input
            type="text"
            disabled={isLoading}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSendPrompt(null)}
            placeholder="Posez une question sur vos 2000 cours d'IA..."
            className="bg-slate-950 border border-slate-800 text-slate-200 text-xs font-sans rounded-xl pl-3.5 pr-10 py-2.5 w-full focus:outline-none focus:border-indigo-500 transition-colors placeholder-slate-600 disabled:opacity-50"
            id="ai-text-navigator"
          />
          <button
            onClick={() => handleSendPrompt(null)}
            disabled={isLoading || !prompt.trim()}
            className="absolute right-2 top-2 p-1 text-slate-400 hover:text-indigo-400 disabled:text-slate-700 disabled:hover:text-slate-700 transition-colors"
            id="btn-send-message-ai"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import { Terminal, Copy, Check, Play, Globe, Shield, RefreshCw } from "lucide-react";

export default function ApiDocs() {
  const [activeTab, setActiveTab] = useState<'GET_ORDERS' | 'GET_CERTS' | 'POST_CERT'>('GET_ORDERS');
  const [copied, setCopied] = useState(false);
  const [testResult, setTestResult] = useState<string | null>(null);
  const [isLoadingTest, setIsLoadingTest] = useState(false);

  const endpoints = {
    GET_ORDERS: {
      url: "/api/orders",
      method: "GET",
      desc: "Récupère les lignes de commandes Excel avec pagination configurable, filtres et recherche plein texte.",
      code: `fetch('/api/orders?page=1&limit=10&search=Khairi')
  .then(res => res.json())
  .then(data => console.log(data));`,
      response: `{
  "orders": [
    {
      "id": "ord_1",
      "reference": "CMD-EXCEL-100001",
      "clientName": "Khairi Badra",
      "courseName": "Large Language Models en Production (LLM)",
      "amount": 1800,
      "date": "2026-06-05",
      "status": "PAYE",
      "category": "IA"
    }
  ],
  "pagination": { "total": 2000, "page": 1, "totalPages": 200 }
}`
    },
    GET_CERTS: {
      url: "/api/attestations",
      method: "GET",
      desc: "Extrait la liste de toutes les attestations de suivi de cours validées avec empreintes SHA-256.",
      code: `fetch('/api/attestations')
  .then(res => res.json())
  .then(data => console.log(data));`,
      response: `{
  "attestations": [
    {
      "id": "att_16",
      "studentName": "Emma Lefebvre",
      "courseName": "Introduction au Deep Learning",
      "trainerName": "Prof. Amina Benjelloun",
      "issueDate": "2026-06-01",
      "durationHours": 24,
      "hash": "SHA256-ATTEST-XYZ876",
      "status": "VALIDE"
    }
  ]
}`
    },
    POST_CERT: {
      url: "/api/attestations",
      method: "POST",
      desc: "Génère instantanément un diplôme d'attestation sécurisé et envoie une alerte de validation par email.",
      code: `fetch('/api/attestations', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    studentName: 'Alice Mercier',
    courseName: 'Prompt Engineering',
    durationHours: 14,
    sendEmail: true
  })
})
  .then(res => res.json());`,
      response: `{
  "success": true,
  "attestation": {
    "id": "att_15938593",
    "studentName": "Alice Mercier",
    "courseName": "Prompt Engineering",
    "issueDate": "2026-06-09",
    "hash": "SHA256-CERT-B56T-440",
    "status": "VALIDE"
  }
}`
    }
  };

  const selectedEndpoint = endpoints[activeTab];

  const handleCopy = () => {
    navigator.clipboard.writeText(selectedEndpoint.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const executeTest = async () => {
    setIsLoadingTest(true);
    setTestResult(null);

    try {
      const response = await fetch(selectedEndpoint.url + (activeTab === 'GET_ORDERS' ? "?page=1&limit=1" : ""));
      const data = await response.json();
      setTestResult(JSON.stringify(data, null, 2));
    } catch (err: any) {
      setTestResult(JSON.stringify({ error: "Échec de l'intégration API locale: " + err.message }, null, 2));
    } finally {
      setIsLoadingTest(false);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-6" id="api-docs-control-view">
      <div>
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-white font-sans flex items-center space-x-2">
            <Globe className="h-4 w-4 text-indigo-400" />
            <span>Intégration API Robuste</span>
          </h2>
          <span className="bg-indigo-500/10 text-indigo-400 text-[10px] font-semibold px-2.5 py-0.5 rounded-full border border-indigo-500/20 font-sans uppercase">
            Passerelle active
          </span>
        </div>
        <p className="text-xs text-slate-400 font-sans mt-0.5">
          Permet de connecter facilement vos applications internes, LMS (Moodle, Canvas) ou ERP existants à notre référentiel de cours.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="api-docs-columns">
        {/* Navigation of routes */}
        <div className="space-y-2 lg:col-span-1" id="api-routes-selector">
          {(['GET_ORDERS', 'GET_CERTS', 'POST_CERT'] as const).map((tab) => {
            const ent = endpoints[tab];
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                onClick={() => {
                  setActiveTab(tab);
                  setTestResult(null);
                }}
                className={`w-full text-left p-3 rounded-xl border transition-all flex flex-col justify-between ${
                  isActive 
                    ? "bg-slate-850 border-indigo-500 text-white shadow-md" 
                    : "bg-slate-950/60 border-slate-850 hover:border-slate-800 text-slate-300"
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded font-mono ${
                    ent.method === 'GET' ? 'bg-sky-500/10 text-sky-400' : 'bg-indigo-500/10 text-indigo-400'
                  }`}>
                    {ent.method}
                  </span>
                  <span className="text-[10px] font-mono text-slate-500">{ent.url}</span>
                </div>
                <span className="text-xs font-bold font-sans mt-2">{tab === 'GET_ORDERS' ? "Parcourir l'Excel" : tab === 'GET_CERTS' ? "Lister les Attestations" : "Générer en temps réel"}</span>
                <p className="text-[11px] text-slate-400 font-sans mt-1 line-clamp-2">{ent.desc}</p>
              </button>
            );
          })}
        </div>

        {/* Code representation and dynamic testing panel */}
        <div className="lg:col-span-2 space-y-4" id="api-interactive-debugger">
          {/* Shell terminal look */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3 relative font-sans">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="text-slate-400 text-xs font-mono flex items-center space-x-1.5">
                <Terminal className="h-3.5 w-3.5 text-slate-500" />
                <span>Format d'intégration JavaScript (Fetch API)</span>
              </span>
              <button
                onClick={handleCopy}
                className="text-slate-400 hover:text-white transition-colors"
                title="Copier le code"
              >
                {copied ? <Check className="h-4 w-4 text-indigo-400" /> : <Copy className="h-4 w-4" />}
              </button>
            </div>
            
            <pre className="text-xs font-mono text-indigo-300 overflow-x-auto select-all p-1 bg-slate-950 rounded">
              {selectedEndpoint.code}
            </pre>
          </div>

          {/* Test terminal action trigger */}
          <div className="border border-slate-800 p-4 rounded-xl space-y-3 bg-slate-900/60" id="api-execution-sandbox">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-xs font-bold text-slate-200">Exécuter un test d'appel unitaire</h4>
                <p className="text-[11px] text-slate-500">Exécute une requête AJAX de test réelle sur notre serveur.</p>
              </div>

              <button
                onClick={executeTest}
                disabled={isLoadingTest}
                className="flex items-center space-x-1 px-4 py-1.5 rounded-lg text-xs bg-indigo-600 hover:bg-indigo-500 text-white font-semibold transition-all disabled:opacity-50"
              >
                {isLoadingTest ? (
                  <RefreshCw className="h-3 w-3 animate-spin" />
                ) : (
                  <Play className="h-3 w-3" />
                )}
                <span>Interroger l'API</span>
              </button>
            </div>

            {/* Simulated REST feedback */}
            {testResult && (
              <div className="bg-slate-950 p-3.5 rounded-lg border border-slate-850 space-y-1">
                <span className="text-[9px] font-mono text-slate-500 uppercase tracking-wider block">Réponse Réseau JSON Reçue</span>
                <pre className="text-[10px] font-mono text-indigo-300 overflow-x-auto max-h-[140px] overflow-y-auto">
                  {testResult}
                </pre>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

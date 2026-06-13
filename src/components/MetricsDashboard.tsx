/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import { TrendingUp, Award, DollarSign, Database, Filter, Layers, CheckCircle, ShieldAlert } from "lucide-react";
import { Order, Attestation } from "../types";

interface MetricsDashboardProps {
  ordersCount: {
    total: number;
    paye: number;
    enAttente: number;
    annule: number;
    totalRevenue: number;
  };
  attestations: Attestation[];
}

export default function MetricsDashboard({ ordersCount, attestations }: MetricsDashboardProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");

  // Mock trend data based on category
  const weeklyTrends: Record<string, { week: string; count: number; rev: number }[]> = {
    ALL: [
      { week: "Sem 1", count: 480, rev: 45000 },
      { week: "Sem 2", count: 512, rev: 52000 },
      { week: "Sem 3", count: 490, rev: 49000 },
      { week: "Sem 4", count: 518, rev: 67000 },
    ],
    IA: [
      { week: "Sem 1", count: 320, rev: 35000 },
      { week: "Sem 2", count: 350, rev: 40000 },
      { week: "Sem 3", count: 340, rev: 38000 },
      { week: "Sem 4", count: 390, rev: 51000 },
    ],
    Data: [
      { week: "Sem 1", count: 120, rev: 8000 },
      { week: "Sem 2", count: 112, rev: 9000 },
      { week: "Sem 3", count: 110, rev: 8500 },
      { week: "Sem 4", count: 98, rev: 11000 },
    ],
    DevOps: [
      { week: "Sem 1", count: 40, rev: 2000 },
      { week: "Sem 2", count: 50, rev: 3000 },
      { week: "Sem 3", count: 40, rev: 2500 },
      { week: "Sem 4", count: 30, rev: 5000 },
    ],
  };

  const currentTrend = weeklyTrends[selectedCategory] || weeklyTrends.ALL;

  // Render SVG Line and Area graph seamlessly with exact points
  const points = currentTrend.map((t, idx) => {
    const x = 50 + idx * 160;
    // Map max revenue of 70000 to y=50, 0 to y=170
    const y = 170 - (t.rev / 70000) * 120;
    return { x, y, label: t.week, value: t.rev, count: t.count };
  });

  const linePath = points.map((p, idx) => (idx === 0 ? `M ${p.x} ${p.y}` : `L ${p.x} ${p.y}`)).join(" ");
  const areaPath = points.length > 0 
    ? `${linePath} L ${points[points.length - 1].x} 180 L ${points[0].x} 180 Z` 
    : "";

  return (
    <div className="space-y-6" id="dashboard-main-panel">
      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" id="kpi-cards-grid">
        {/* Total File Rows */}
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex flex-col justify-between shadow-lg h-36" id="kpi-total-rows">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-400">Lignes Excel</span>
            <Database className="h-4 w-4 text-slate-500" />
          </div>
          <div>
            <div className="text-3xl font-mono text-white font-bold">{ordersCount.total.toLocaleString()}</div>
            <div className="text-[10px] text-green-400 mt-1 font-medium">↑ 12% depuis l'import</div>
          </div>
          <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
            <div className="w-3/4 h-full bg-indigo-500"></div>
          </div>
        </div>

        {/* Total revenue */}
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex flex-col justify-between shadow-lg h-36" id="kpi-revenue">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-400">Revenu Global</span>
            <DollarSign className="h-4 w-4 text-slate-500" />
          </div>
          <div>
            <div className="text-3xl font-mono text-white font-bold">{ordersCount.totalRevenue.toLocaleString()} €</div>
            <div className="text-[10px] text-indigo-400 mt-1 font-medium">Inscriptions d'élèves</div>
          </div>
          <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
            <div className="w-4/5 h-full bg-indigo-500"></div>
          </div>
        </div>

        {/* Certifications Attestation */}
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex flex-col justify-between shadow-lg h-36" id="kpi-attestations">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-400">Certifiés par IA</span>
            <Award className="h-4 w-4 text-slate-500" />
          </div>
          <div>
            <div className="text-3xl font-mono text-white font-bold">{attestations.length}</div>
            <div className="text-[10px] text-slate-400 mt-1 font-medium">
              {attestations.filter(a => a.status === 'ARCHIVE').length} archivés
            </div>
          </div>
          <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
            <div className="w-1/2 h-full bg-indigo-500"></div>
          </div>
        </div>

        {/* Productivity Ratio */}
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex flex-col justify-between shadow-lg h-36" id="kpi-validation-rate">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-400">Productivité</span>
            <CheckCircle className="h-4 w-4 text-slate-500" />
          </div>
          <div>
            <div className="text-3xl font-mono text-white font-bold">
              {Math.round((attestations.length / (ordersCount.paye || 1)) * 100)}%
            </div>
            <div className="text-[10px] text-green-400 mt-1 font-medium">Génération active</div>
          </div>
          <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
            <div className="w-[85%] h-full bg-indigo-500"></div>
          </div>
        </div>
      </div>

      {/* Interactive Chart & Category breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="dashboard-charts-layout">
        {/* Dynamic hand-crafted SVG line chart */}
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl lg:col-span-2 space-y-4" id="sales-trend-chart-box">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-white font-sans flex items-center space-x-2">
                <TrendingUp className="h-4 w-4 text-indigo-400" />
                <span>Performance Hebdomadaire</span>
              </h3>
              <p className="text-xs text-slate-400 font-sans">Statistiques et revenus générés par les cours d'IA</p>
            </div>

            {/* Selector Filter buttons */}
            <div className="flex flex-wrap gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800" id="cat-trend-selectors">
              {["ALL", "IA", "Data", "DevOps"].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1 text-xs font-semibold font-sans rounded-md transition-all ${
                    selectedCategory === cat
                      ? "bg-indigo-600 text-white"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {cat === "ALL" ? "Tous" : cat}
                </button>
              ))}
            </div>
          </div>

          {/* Handcrafted Visual Chart Area */}
          <div className="relative pt-2" id="interactive-svg-chart-wrapper">
            <svg viewBox="0 0 600 220" className="w-full h-auto text-slate-700">
              {/* Grid Lines */}
              <line x1="40" y1="50" x2="550" y2="50" stroke="#1e293b" strokeDasharray="4 4" />
              <line x1="40" y1="110" x2="550" y2="110" stroke="#1e293b" strokeDasharray="4 4" />
              <line x1="40" y1="170" x2="550" y2="170" stroke="#1e293b" strokeDasharray="4 4" />
              <line x1="40" y1="180" x2="550" y2="180" stroke="#334155" strokeWidth="1.5" />

              {/* Chart Area Glower */}
              {areaPath && (
                <path
                  d={areaPath}
                  fill="url(#chartGradient)"
                  opacity="0.15"
                  className="transition-all duration-500"
                />
              )}

              {/* Line Curve */}
              {linePath && (
                <path
                  d={linePath}
                  fill="none"
                  stroke="#6366f1"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  className="transition-all duration-500"
                />
              )}

              {/* Points Indicators */}
              {points.map((p, idx) => (
                <g key={idx} className="group/dot cursor-pointer">
                  {/* Outer circle glower */}
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r="8"
                    fill="#6366f1"
                    opacity="0.2"
                    className="hover:scale-150 transition-all origin-center duration-350"
                  />
                  {/* Inner dot */}
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r="4"
                    fill="#ffffff"
                    stroke="#6366f1"
                    strokeWidth="2.5"
                  />
                  {/* Tooltip background & text */}
                  <g className="opacity-0 group-hover/dot:opacity-100 transition-opacity duration-200">
                    <rect
                      x={p.x - 55}
                      y={p.y - 45}
                      width="110"
                      height="36"
                      rx="6"
                      fill="#0f172a"
                      stroke="#334155"
                      strokeWidth="1"
                    />
                    <text
                      x={p.x}
                      y={p.y - 32}
                      textAnchor="middle"
                      fill="#f8fafc"
                      fontSize="9"
                      fontWeight="bold"
                      fontFamily="sans-serif"
                    >
                      {p.value.toLocaleString()} €
                    </text>
                    <text
                      x={p.x}
                      y={p.y - 20}
                      textAnchor="middle"
                      fill="#94a3b8"
                      fontSize="8"
                      fontFamily="sans-serif"
                    >
                      {p.count} ventes / cours
                    </text>
                  </g>
                  {/* Axis Label */}
                  <text
                    x={p.x}
                    y="202"
                    textAnchor="middle"
                    fill="#94a3b8"
                    fontSize="10"
                    fontFamily="mono"
                  >
                    {p.label}
                  </text>
                </g>
              ))}

              {/* Left axis values */}
              <text x="32" y="54" textAnchor="end" fill="#64748b" fontSize="9" fontFamily="mono">70k</text>
              <text x="32" y="114" textAnchor="end" fill="#64748b" fontSize="9" fontFamily="mono">35k</text>
              <text x="32" y="174" textAnchor="end" fill="#64748b" fontSize="9" fontFamily="mono">0 €</text>

              {/* Gradients declarations */}
              <defs>
                <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6366f1" />
                  <stop offset="100%" stopColor="#0f172a" stopOpacity="0" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        </div>

        {/* Categories Proportions Map */}
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex flex-col justify-between" id="categories-structure-card">
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-white font-sans flex items-center space-x-2">
              <Layers className="h-4 w-4 text-indigo-400" />
              <span>Répartition Thématique</span>
            </h3>
            <p className="text-xs text-slate-400 font-sans">Répartition technologique des 2000 lignes</p>
          </div>

          <div className="space-y-4 my-6" id="dashboard-bars-distribution">
            {/* IA Topic */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-sans">
                <span className="text-slate-300 font-medium font-sans">Intelligence Artificielle & LLMs</span>
                <span className="text-indigo-400 font-mono">68% du catalogue</span>
              </div>
              <div className="w-full bg-slate-950 rounded-full h-2">
                <div className="bg-indigo-600 h-2 rounded-full" style={{ width: "68%" }}></div>
              </div>
            </div>

            {/* Data Topic */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-sans">
                <span className="text-slate-300 font-medium">Data Science & Analyse</span>
                <span className="text-indigo-400 font-mono">20% du catalogue</span>
              </div>
              <div className="w-full bg-slate-950 rounded-full h-2">
                <div className="bg-indigo-500 h-2 rounded-full opacity-80" style={{ width: "20%" }}></div>
              </div>
            </div>

            {/* DevOps & MLOps Topic */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-sans">
                <span className="text-slate-300 font-medium">MLOps Pipelines & Infra</span>
                <span className="text-indigo-400 font-mono">8% du catalogue</span>
              </div>
              <div className="w-full bg-slate-950 rounded-full h-2">
                <div className="bg-indigo-500 h-2 rounded-full opacity-60" style={{ width: "8%" }}></div>
              </div>
            </div>

            {/* Ethique Governance Topic */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-sans">
                <span className="text-slate-300 font-medium font-sans">Gouvernance & Éthique de l'IA</span>
                <span className="text-indigo-450 font-mono">4% du catalogue</span>
              </div>
              <div className="w-full bg-slate-950 rounded-full h-2">
                <div className="bg-indigo-550 h-2 rounded-full opacity-40" style={{ width: "4%" }}></div>
              </div>
            </div>
          </div>

          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex items-center space-x-2 text-[11px] text-slate-400" id="db-tip-box">
            <span className="inline-block p-1 bg-indigo-500/10 rounded text-indigo-400 font-bold uppercase text-[9px]">Info</span>
            <span>Les modules "MLOps Pipelines" enregistrent la plus forte croissance hebdomadaire (+24%).</span>
          </div>
        </div>
      </div>
    </div>
  );
}

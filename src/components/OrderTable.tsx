/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Search, Filter, Download, ArrowUpRight, CheckCircle2, AlertCircle, RefreshCw, Layers, UploadCloud } from "lucide-react";
import { Order } from "../types";

interface OrderTableProps {
  orders: Order[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  onPageChange: (page: number) => void;
  searchTerm: string;
  onSearchChange: (search: string) => void;
  selectedStatus: string;
  onStatusChange: (status: string) => void;
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
  onMockImportExcel: (count: number) => void;
  onGenerateAttestationForOrder: (order: Order) => void;
}

export default function OrderTable({
  orders,
  pagination,
  onPageChange,
  searchTerm,
  onSearchChange,
  selectedStatus,
  onStatusChange,
  selectedCategory,
  onCategoryChange,
  onMockImportExcel,
  onGenerateAttestationForOrder,
}: OrderTableProps) {
  const [importRowRequest, setImportRowRequest] = useState<number>(10);
  const [isDraggingExcel, setIsDraggingExcel] = useState(false);

  // Dynamic simulation of CSV download of the current 2,000 orders
  const exportToCSV = () => {
    // Generate headers
    const headers = "ID,Reference,Client,Cours,Montant,Date,Statut,Categorie\n";
    const rows = orders.map(o => 
      `"${o.id}","${o.reference}","${o.clientName}","${o.courseName}",${o.amount},"${o.date}","${o.status}","${o.category}"`
    ).join("\n");
    
    const blob = new Blob([headers + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `export-commandes-cours-ia-${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingExcel(true);
  };

  const handleDragLeave = () => {
    setIsDraggingExcel(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingExcel(false);
    // Mimic the drop parse of Excel sheets with random rows added
    const randomizedRowsCount = Math.floor(Math.random() * 25) + 15;
    onMockImportExcel(randomizedRowsCount);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-6" id="order-table-container">
      {/* Title & Import/Export Panel */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-white font-sans flex items-center space-x-2">
            <Layers className="h-5 w-5 text-indigo-400" />
            <span>Explorateur des Commandes d'IA (Fichier Excel de {pagination.total} Lignes)</span>
          </h2>
          <p className="text-xs text-slate-400 font-sans mt-0.5">
            Moteur de recherche virtualisé et options d'importation assistée pour dossiers de cours.
          </p>
        </div>

        {/* Action Controls for CSV or Import Excel */}
        <div className="flex items-center flex-wrap gap-2.5">
          {/* Quick Mock Import Selector */}
          <div className="flex items-center bg-slate-950 px-2.5 py-1.5 rounded-xl border border-slate-800 space-x-1.5" id="excel-import-tool">
            <span className="text-[11px] font-sans text-slate-400">Importer Excel</span>
            <input
              type="number"
              min="1"
              max="500"
              value={importRowRequest}
              onChange={(e) => setImportRowRequest(Math.max(1, parseInt(e.target.value) || 1))}
              className="bg-slate-900 text-slate-200 border border-slate-700 rounded px-1.5 py-0.5 w-12 font-mono text-xs text-center"
              title="Nombre de lignes à simuler"
            />
            <button
              id="btn-trigger-import"
              onClick={() => onMockImportExcel(importRowRequest)}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-sans font-medium text-xs px-2.5 py-1 rounded-lg transition-all"
            >
              Exécuter
            </button>
          </div>

          <button
            id="btn-export-csv"
            onClick={exportToCSV}
            className="flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-755 border border-slate-700 text-slate-200 ml-auto md:ml-0 px-3.5 py-1.5 rounded-xl text-xs font-semibold font-sans transition-all"
          >
            <Download className="h-3.5 w-3.5 text-slate-400" />
            <span>Exporter en CSV</span>
          </button>
        </div>
      </div>

      {/* Drag & Drop simulated Excel dropzone */}
      <div 
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-all ${
          isDraggingExcel 
            ? "border-indigo-500 bg-indigo-500/10 text-indigo-300" 
            : "border-slate-800 hover:border-slate-700 bg-slate-950/40 text-slate-400"
        }`}
        id="excel-drop-zone"
        onClick={() => onMockImportExcel(Math.floor(Math.random() * 30 + 10))}
      >
        <div className="flex flex-col items-center space-y-2">
          <UploadCloud className="h-6 w-6 text-slate-400" />
          <p className="text-xs font-sans">
            <span className="text-indigo-400 font-medium">Glissez-déposez un fichier Excel (.xlsx, .csv) ici</span> ou cliquez pour simuler un parsing instantané de lignes.
          </p>
          <p className="text-[10px] font-mono text-slate-500">
            Prend en charge la classification par thématiques de l'IA (IA Récursive, Data, MLOps, Éthique)
          </p>
        </div>
      </div>

      {/* Filtration Tools and Search Input */}
      <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-3 bg-slate-950/80 p-3.5 rounded-xl border border-slate-800" id="filter-controls-bar">
        {/* Search */}
        <div className="relative col-span-1 lg:col-span-2">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Rechercher par référence, étudiant ou de cours..."
            className="bg-slate-900 text-slate-200 border border-slate-800 rounded-xl pl-9 pr-4 py-2 w-full text-xs font-sans placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
            id="order-search-input"
          />
        </div>

        {/* Status Filter */}
        <div className="relative">
          <select
            value={selectedStatus}
            onChange={(e) => onStatusChange(e.target.value)}
            className="bg-slate-900 text-slate-200 border border-slate-800 rounded-xl px-3 py-2 w-full text-xs font-sans focus:outline-none focus:border-indigo-500 transition-colors"
            id="order-status-filter"
          >
            <option value="">Tous les Statuts</option>
            <option value="PAYE">Payée</option>
            <option value="EN_ATTENTE">En Attente</option>
            <option value="ANNULE">Annulée</option>
          </select>
        </div>

        {/* Category Filter */}
        <div className="relative">
          <select
            value={selectedCategory}
            onChange={(e) => onCategoryChange(e.target.value)}
            className="bg-slate-900 text-slate-200 border border-slate-800 rounded-xl px-3 py-2 w-full text-xs font-sans focus:outline-none focus:border-indigo-500 transition-colors"
            id="order-category-filter"
          >
            <option value="">Toutes les Thématiques</option>
            <option value="IA">Intelligence Artificielle</option>
            <option value="Data">Data Science</option>
            <option value="DevOps">DevOps / MLOps</option>
            <option value="Méthodologie">Méthodologie</option>
            <option value="Ethique">Éthique</option>
          </select>
        </div>
      </div>

      {/* Real-time Order Data Table Grid */}
      <div className="overflow-x-auto" id="orders-grid-table">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-800 text-[11px] uppercase tracking-wider font-extrabold text-slate-400 font-sans">
              <th className="py-3 px-4">Référence</th>
              <th className="py-3 px-4">Étudiant</th>
              <th className="py-3 px-4">Intitulé du Cours d'IA / Support</th>
              <th className="py-3 px-4">Thème</th>
              <th className="py-3 px-4">Montant</th>
              <th className="py-3 px-4">Date de Commande</th>
              <th className="py-3 px-4">Fidélité</th>
              <th className="py-3 px-4 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800 text-xs font-sans text-slate-300">
            {orders.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-8 text-center text-slate-500 font-sans">
                  Aucune ligne de commande ne correspond aux filtres. Essayez d'importer plus de lignes.
                </td>
              </tr>
            ) : (
              orders.map((ord) => (
                <tr key={ord.id} className="hover:bg-slate-850/50 transition-colors group">
                  <td className="py-3 px-4 font-mono font-medium text-[11px] text-slate-300">
                    {ord.reference}
                  </td>
                  <td className="py-3 px-4 font-sans font-semibold text-white">
                    {ord.clientName}
                  </td>
                  <td className="py-3 px-4 font-sans max-w-xs truncate" title={ord.courseName}>
                    {ord.courseName}
                  </td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-medium ${
                      ord.category === 'IA' 
                        ? 'bg-amber-500/10 text-amber-400 border border-amber-500/15'
                        : ord.category === 'Data'
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/15'
                          : 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/15'
                    }`}>
                      {ord.category}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono font-bold text-white">
                    {ord.amount} €
                  </td>
                  <td className="py-3 px-4 font-mono text-[11px] text-slate-400">
                    {ord.date}
                  </td>
                  <td className="py-3 px-4">
                    <span className={`inline-flex items-center space-x-1 px-2 py-1 rounded-full text-[10px] font-medium ${
                      ord.status === 'PAYE'
                        ? 'bg-emerald-500/15 text-emerald-400'
                        : ord.status === 'EN_ATTENTE'
                          ? 'bg-amber-500/15 text-amber-400'
                          : 'bg-rose-500/15 text-rose-400'
                    }`}>
                      {ord.status === 'PAYE' ? (
                        <>
                          <CheckCircle2 className="h-3 w-3 mr-0.5" />
                          <span>Payée</span>
                        </>
                      ) : ord.status === 'EN_ATTENTE' ? (
                        <>
                          <RefreshCw className="h-3 w-3 mr-0.5 animate-pulse" />
                          <span>En Attente</span>
                        </>
                      ) : (
                        <>
                          <AlertCircle className="h-3 w-3 mr-0.5" />
                          <span>Annulée</span>
                        </>
                      )}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center">
                    {ord.status === 'PAYE' ? (
                      <button
                        onClick={() => onGenerateAttestationForOrder(ord)}
                        className="opacity-80 group-hover:opacity-100 bg-indigo-600/10 hover:bg-indigo-600 text-indigo-400 hover:text-white border border-indigo-500/20 text-[11px] px-2.5 py-1 rounded-lg font-semibold font-sans transition-all flex items-center space-x-1 mx-auto"
                        title="Créer une attestation officielle pour de cours d'IA"
                      >
                        <span>Attester</span>
                        <ArrowUpRight className="h-3 w-3" />
                      </button>
                    ) : (
                      <span className="text-[10px] text-slate-500 font-sans italic">Paiement requis</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination component with elegant state switchers */}
      {pagination.totalPages > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-800" id="pagination-panel">
          <p className="text-xs text-slate-400 font-sans">
            Affichage de l'index <span className="font-mono text-white">{(pagination.page - 1) * pagination.limit + 1}</span> à{" "}
            <span className="font-mono text-white">{Math.min(pagination.page * pagination.limit, pagination.total)}</span> sur{" "}
            <span className="font-mono text-white font-bold">{pagination.total}</span> lignes de commande.
          </p>

          <div className="flex items-center space-x-2" id="pagination-buttons">
            <button
              id="pagination-prev"
              disabled={pagination.page === 1}
              onClick={() => onPageChange(pagination.page - 1)}
              className="px-3.5 py-1.5 text-xs font-semibold font-sans rounded-xl bg-slate-850 hover:bg-slate-800 border border-slate-750 text-slate-300 disabled:opacity-40 disabled:hover:bg-slate-850 transition-colors"
            >
              Précédent
            </button>

            {[...Array(Math.min(5, pagination.totalPages))].map((_, i) => {
              // Sliding pagination window
              let pageNum = i + 1;
              if (pagination.page > 3 && pagination.totalPages > 5) {
                pageNum = pagination.page - 3 + i;
                if (pageNum + (4 - i) > pagination.totalPages) {
                  pageNum = pagination.totalPages - 4 + i;
                }
              }

              return (
                <button
                  key={pageNum}
                  onClick={() => onPageChange(pageNum)}
                  className={`px-3 py-1.5 rounded-xl font-mono text-xs transition-colors ${
                    pagination.page === pageNum
                      ? "bg-indigo-600 border border-indigo-500 text-white font-bold"
                      : "bg-slate-850 hover:bg-slate-800 border border-slate-755 text-slate-300"
                  }`}
                >
                  {pageNum}
                </button>
              );
            })}

            <button
              id="pagination-next"
              disabled={pagination.page === pagination.totalPages}
              onClick={() => onPageChange(pagination.page + 1)}
              className="px-3.5 py-1.5 text-xs font-semibold font-sans rounded-xl bg-slate-850 hover:bg-slate-800 border border-slate-750 text-slate-300 disabled:opacity-40 disabled:hover:bg-slate-850 transition-colors"
            >
              Suivant
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

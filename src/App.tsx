/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { LayoutDashboard, FileSpreadsheet, Award, Globe, Settings, Database, RefreshCw, Layers, ShieldAlert, Sparkles, Menu, X, BookOpen } from "lucide-react";
import Header from "./components/Header";
import MetricsDashboard from "./components/MetricsDashboard";
import OrderTable from "./components/OrderTable";
import AttestationManager from "./components/AttestationManager";
import NotebookLM from "./components/NotebookLM";
import ApiDocs from "./components/ApiDocs";
import SettingsPanel from "./components/SettingsPanel";
import AIAssistant from "./components/AIAssistant";
import { Order, Attestation, ActivityLog, UserRole } from "./types";

type TabAction = 'DASHBOARD' | 'EXCEL_ORDERS' | 'CERTIFICATES' | 'API_DOCS' | 'SETTINGS';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabAction>('DASHBOARD');
  const [certificatesSubTab, setCertificatesSubTab] = useState<'ATTESTATIONS' | 'NOTEBOOKLM'>('ATTESTATIONS');
  const [currentRole, setCurrentRole] = useState<UserRole>('ADMIN');
  const [isSyncing, setIsSyncing] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  // Theme selection configuration
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      const stored = localStorage.getItem("applet-theme");
      return (stored as 'dark' | 'light') || 'dark';
    } catch {
      return 'dark';
    }
  });

  const toggleTheme = () => {
    setTheme(prev => {
      const next = prev === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem("applet-theme", next);
      } catch (e) {
        console.error("Impossible de sauvegarder le thème :", e);
      }
      return next;
    });
  };

  // Database lists
  const [orders, setOrders] = useState<Order[]>([]);
  const [attestations, setAttestations] = useState<Attestation[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [ordersCounts, setOrdersCounts] = useState({
    total: 2000,
    paye: 1720,
    enAttente: 200,
    annule: 80,
    totalRevenue: 2450000
  });

  // Filters & Pagination state
  const [ordersPagination, setOrdersPagination] = useState({
    total: 2000,
    page: 1,
    limit: 12,
    totalPages: 167
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");

  // Certificate template preselection state
  const [selectedOrderForCertify, setSelectedOrderForCertify] = useState<Order | null>(null);

  // Fetch Excel Orders with filters
  const fetchOrders = async (targetPage = 1) => {
    try {
      const query = new URLSearchParams({
        page: targetPage.toString(),
        limit: ordersPagination.limit.toString(),
        search: searchTerm,
        status: statusFilter,
        category: categoryFilter
      }).toString();

      const response = await fetch(`/api/orders?${query}`);
      const data = await response.json();
      if (data.orders) {
        setOrders(data.orders);
        setOrdersPagination(data.pagination);
        setOrdersCounts(data.counts);
      }
    } catch (e) {
      console.error("Échec de récupération des commandes :", e);
    }
  };

  // Fetch Attestations list
  const fetchAttestations = async () => {
    try {
      const response = await fetch("/api/attestations");
      const data = await response.json();
      setAttestations(data.attestations || []);
    } catch (e) {
      console.error("Échec de récupération des attestations :", e);
    }
  };

  // Fetch Activity Logs
  const fetchLogs = async () => {
    try {
      const response = await fetch("/api/activity-logs");
      const data = await response.json();
      setActivityLogs(data.logs || []);
    } catch (e) {
      console.error("Échec de récupération des rapports d'activité :", e);
    }
  };

  // Trigger sync in real-time
  useEffect(() => {
    fetchOrders(ordersPagination.page);
  }, [searchTerm, statusFilter, categoryFilter, ordersPagination.page]);

  useEffect(() => {
    fetchAttestations();
    fetchLogs();
  }, []);

  // Update backend Switched Access Role to keep APIs synced
  const handleRoleChange = async (role: UserRole) => {
    setCurrentRole(role);
    try {
      await fetch("/api/current-role", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role })
      });
      fetchLogs(); // reload logs to display role switch audit log
    } catch (e) {
      console.error(e);
    }
  };

  // Excel Simulator Row parser
  const handleImportExcelSimulation = async (rowCount: number) => {
    setIsSyncing(true);
    try {
      const response = await fetch("/api/orders/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filename: `import_intel_${Date.now().toString().slice(-4)}.xlsx`, rowCount })
      });
      const data = await response.json();
      if (data.success) {
        fetchOrders(1); // go to page 1 to see imported prepended rows
        fetchLogs();
        setTimeout(() => alert(`${rowCount} lignes importées et traitées par notre classificateur IA !`), 100);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsSyncing(false);
    }
  };

  // Generate Certificate Fetch
  const handleGenerateCertificate = async (payload: {
    studentName: string;
    courseName: string;
    trainerName: string;
    durationHours: number;
    orderId?: string;
    sendEmail: boolean;
  }) => {
    setIsSyncing(true);
    try {
      const response = await fetch("/api/attestations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await response.json();
      if (data.success) {
        fetchAttestations();
        fetchLogs();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsSyncing(false);
    }
  };

  // Update Attestation Status (Archive Cloud etc)
  const handleUpdateAttestationStatus = async (id: string, status: 'VALIDE' | 'ARCHIVE' | 'BROUILLON') => {
    try {
      const response = await fetch(`/api/attestations/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
      });
      const data = await response.json();
      if (data.success) {
        fetchAttestations();
        fetchLogs();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Cloud archiving backup scheduler trigger
  const handleArchiveAllAll = async () => {
    setIsSyncing(true);
    try {
      const response = await fetch("/api/archive-all", { method: "POST" });
      const data = await response.json();
      if (data.success) {
        fetchAttestations();
        fetchLogs();
        alert(data.message);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsSyncing(false);
    }
  };

  // Connect table and certifier
  const handleTriggerGenerateFromOrder = (order: Order) => {
    setSelectedOrderForCertify(order);
    setCertificatesSubTab('ATTESTATIONS');
    setActiveTab('CERTIFICATES'); // auto route focus to certification page
  };

  const navItems = [
    { id: 'DASHBOARD', label: 'Rapports & KPIs', icon: LayoutDashboard },
    { id: 'EXCEL_ORDERS', label: "Fichier Excel 2000 lignes", icon: FileSpreadsheet },
    { id: 'CERTIFICATES', label: 'Attestations & Support', icon: Award },
    { id: 'API_DOCS', label: 'Passerelle API', icon: Globe },
    { id: 'SETTINGS', label: 'Alertes & Sauvegardes', icon: Settings },
  ] as const;

  return (
    <div className={`min-h-screen flex flex-col font-sans antialiased transition-colors duration-200 ${
      theme === 'light' 
        ? "bg-slate-50 text-slate-100 light-high-contrast" 
        : "bg-slate-950 text-slate-100"
    }`} id="root-app-portal">
      {/* Top Header */}
      <Header
        currentRole={currentRole}
        onChangeRole={handleRoleChange}
        onTriggerSync={handleArchiveAllAll}
        isSyncing={isSyncing}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      <div className="flex-1 flex flex-col md:flex-row relative">
        
        {/* Navigation Sidebar Drawer */}
        <aside className="bg-slate-900 border-r border-slate-850 w-full md:w-64 shrink-0 p-4 space-y-4 hidden md:block" id="desktop-sidebar">
          
          <button
            onClick={() => {
              setActiveTab('CERTIFICATES');
              setCertificatesSubTab('NOTEBOOKLM');
            }}
            className="w-full bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold font-sans py-2.5 px-4 rounded-xl shadow-sm transition-all flex items-center justify-center space-x-2"
          >
            <Sparkles className="h-4 w-4 text-indigo-400" />
            <span>Add Sources</span>
          </button>

          <div className="space-y-1 pb-3 border-b border-slate-850">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500 font-mono block px-3">
              MENUS DE TRAVAIL
            </span>
          </div>

          <nav className="space-y-1.5" id="nav-actions-list">
            {navItems.map((item) => {
              const IconComp = item.icon;
              const isActive = activeTab === item.id;
              
              return (
                <button
                  key={item.id}
                  id={`side-nav-${item.id.toLowerCase()}`}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold font-sans tracking-wide transition-all ${
                    isActive 
                      ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/10" 
                      : "text-slate-400 hover:text-white hover:bg-slate-850"
                  }`}
                >
                  <IconComp className="h-4.5 w-4.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Quick AI status footer inside sidebar */}
          <div className="p-3 bg-slate-950/60 border border-slate-850 rounded-xl space-y-2 mt-auto" id="sidebar-ai-tag">
            <div className="flex items-center space-x-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 animate-ping"></span>
              <span className="text-[10px] font-mono font-medium text-slate-400">Classificateur IA actif</span>
            </div>
            <p className="text-[10px] text-slate-500 font-sans leading-relaxed">
              Moteur Gemini 3.5 en arrière-plan prêt pour auto-generer les synthèses hebdomadaires.
            </p>
          </div>
        </aside>

        {/* Mobile menu panel toggler */}
        <div className="md:hidden bg-slate-900 border-b border-slate-850 px-4 py-3 flex items-center justify-between" id="mobile-menu-header">
          <span className="text-xs font-mono text-slate-500 font-bold uppercase">Navigation Rapide</span>
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-1.5 bg-slate-950 rounded-lg text-slate-300"
          >
            {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile floating responsive nav overlay */}
        {isMobileMenuOpen && (
          <div className="absolute top-12 left-0 w-full bg-slate-900 border-b border-slate-800 z-50 p-4 space-y-2 md:hidden animate-in fade-in" id="mobile-nav-panel">
            {navItems.map((item) => {
              const IconComp = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setIsMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-xs font-semibold ${
                    isActive ? "bg-emerald-600 text-white" : "text-slate-400"
                  }`}
                >
                  <IconComp className="h-4 w-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Primary Content Workspace Grid */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 overflow-y-auto max-w-7xl mx-auto w-full" id="workspace-layout">
          
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6" id="dashboard-col-grid">
            
            {/* Primary Left/Wide pane */}
            <div className="xl:col-span-8 space-y-6" id="primary-view-block">
              {activeTab === 'DASHBOARD' && (
                <MetricsDashboard
                  ordersCount={ordersCounts}
                  attestations={attestations}
                />
              )}

              {activeTab === 'EXCEL_ORDERS' && (
                <OrderTable
                  orders={orders}
                  pagination={ordersPagination}
                  onPageChange={fetchOrders}
                  searchTerm={searchTerm}
                  onSearchChange={setSearchTerm}
                  selectedStatus={statusFilter}
                  onStatusChange={setStatusFilter}
                  selectedCategory={categoryFilter}
                  onCategoryChange={setCategoryFilter}
                  onMockImportExcel={handleImportExcelSimulation}
                  onGenerateAttestationForOrder={handleTriggerGenerateFromOrder}
                />
              )}

              {activeTab === 'CERTIFICATES' && (
                <div className="space-y-6 w-full" id="certificates-tab-wrapper">
                  {/* High contrast sub tab bar */}
                  <div className="flex border-b border-slate-800 pb-px mb-2" id="certificates-sub-tabs">
                    <button
                      onClick={() => setCertificatesSubTab('ATTESTATIONS')}
                      className={`px-5 py-3 text-xs font-bold font-sans tracking-wide transition-all border-b-2 -mb-px flex items-center space-x-2 ${
                        certificatesSubTab === 'ATTESTATIONS'
                          ? "border-indigo-500 text-white font-semibold"
                          : "border-transparent text-slate-400 hover:text-white"
                      }`}
                      id="subtab-btn-attestations"
                    >
                      <Award className="h-4.5 w-4.5 text-indigo-400" />
                      <span>🎓 Générateur d'Attestations</span>
                    </button>
                    <button
                      onClick={() => setCertificatesSubTab('NOTEBOOKLM')}
                      className={`px-5 py-3 text-xs font-bold font-sans tracking-wide transition-all border-b-2 -mb-px flex items-center space-x-2 ${
                        certificatesSubTab === 'NOTEBOOKLM'
                          ? "border-indigo-500 text-white font-semibold"
                          : "border-transparent text-slate-400 hover:text-white"
                      }`}
                      id="subtab-btn-notebooklm"
                    >
                      <BookOpen className="h-4.5 w-4.5 text-indigo-400" />
                      <div className="flex items-center space-x-2">
                        <span>📚 Supports de Cours & Tuteur IA</span>
                        <span className="bg-indigo-600 text-white text-[9px] font-bold font-mono px-1.5 py-0.5 rounded uppercase tracking-wider">NotebookLM</span>
                      </div>
                    </button>
                  </div>

                  {certificatesSubTab === 'ATTESTATIONS' ? (
                    <AttestationManager
                      attestations={attestations}
                      onGenerateAttestation={handleGenerateCertificate}
                      onUpdateStatus={handleUpdateAttestationStatus}
                      selectedOrderForCertify={selectedOrderForCertify}
                      onClearSelectedOrder={() => setSelectedOrderForCertify(null)}
                    />
                  ) : (
                    <NotebookLM />
                  )}
                </div>
              )}

              {activeTab === 'API_DOCS' && (
                <ApiDocs />
              )}

              {activeTab === 'SETTINGS' && (
                <SettingsPanel
                  currentRole={currentRole}
                  activityLogs={activityLogs}
                  onTriggerBackup={handleArchiveAllAll}
                  isSyncing={isSyncing}
                  theme={theme}
                  onToggleTheme={toggleTheme}
                />
              )}
            </div>

            {/* AI Assistant Side column */}
            <div className="xl:col-span-4" id="ai-assistant-wrapper">
              <AIAssistant
                orders={orders}
                attestations={attestations}
              />
            </div>

          </div>

        </main>

      </div>
    </div>
  );
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Mail, Shield, Save, Cloud, CheckCircle, Flame, Send, MessageSquare, Terminal, Eye, Sliders, Bell } from "lucide-react";
import { ActivityLog, EmailAlertConfig, CollaborationNote, UserRole } from "../types";

interface SettingsPanelProps {
  currentRole: UserRole;
  activityLogs: ActivityLog[];
  onTriggerBackup: () => void;
  isSyncing: boolean;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
}

export default function SettingsPanel({
  currentRole,
  activityLogs,
  onTriggerBackup,
  isSyncing,
  theme,
  onToggleTheme,
}: SettingsPanelProps) {
  // Alerts config
  const [emailConfig, setEmailConfig] = useState<EmailAlertConfig>({
    enabled: true,
    recipient: "khairibadra@gmail.com",
    notifyOnNewOrder: true,
    notifyOnAttestation: true,
    notifyOnDiscrepancy: false,
  });

  // Collaboration State
  const [notes, setNotes] = useState<CollaborationNote[]>([]);
  const [newNoteText, setNewNoteText] = useState("");
  const [testMailResponse, setTestMailResponse] = useState<string | null>(null);

  // Load backend notes
  const fetchNotes = async () => {
    try {
      const response = await fetch("/api/collaboration");
      const data = await response.json();
      setNotes(data.notes || []);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchNotes();
  }, []);

  const handleSaveAlerts = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch("/api/alerts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(emailConfig)
      });
      const data = await response.json();
      if (data.success) {
        alert("Règles de notification par e-mail sauvegardées avec succès !");
      }
    } catch (err) {
      alert("Échec de la sauvegarde des alertes : " + err);
    }
  };

  const handleSendNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteText.trim()) return;

    try {
      const authorName = currentRole === 'ADMIN' ? 'Khairi Badra' : currentRole === 'TRAINER' ? 'Prof. Amina Benjelloun' : 'Étudiant Connecté';
      const response = await fetch("/api/collaboration", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          author: authorName,
          role: currentRole,
          content: newNoteText
        })
      });
      const data = await response.json();
      if (data.success) {
        setNotes(prev => [data.note, ...prev]);
        setNewNoteText("");
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleTestEmail = async () => {
    setTestMailResponse("Simulation d'envoi d'e-mail en cours...");
    try {
      const response = await fetch("/api/alerts/test", { method: "POST" });
      const data = await response.json();
      if (data.success) {
        setTestMailResponse(`📩 E-mail simulé envoyé vers <${emailConfig.recipient}> !\nMessage: ${data.simulatedMessage}`);
      }
    } catch (e) {
      setTestMailResponse("Échec de l'envoi de test : " + e);
    }
  };

  return (
    <div className="space-y-6" id="settings-parent-panel">
      
      {/* 2-Column layout: Configuration side vs Activity log side */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Row left: Alerts & Backups */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Email alerts notification rules */}
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-4" id="alerts-rules-card">
            <div>
              <h3 className="text-sm font-bold text-white font-sans flex items-center space-x-2">
                <Bell className="h-4.5 w-4.5 text-indigo-400" />
                <span>Système d'Alertes par E-mail</span>
              </h3>
              <p className="text-xs text-slate-400 font-sans">
                Configurer les e-mails envoyés aux administrateurs pédagogiques de cours d'IA.
              </p>
            </div>

            <form onSubmit={handleSaveAlerts} className="space-y-3.5" id="alerts-form">
              <div className="flex items-center space-x-3.5 pb-2 border-b border-slate-850">
                <input
                  type="checkbox"
                  id="alerts-enabled"
                  checked={emailConfig.enabled}
                  onChange={(e) => setEmailConfig({ ...emailConfig, enabled: e.target.checked })}
                  className="rounded border-slate-800 text-indigo-600 bg-slate-950 focus:ring-indigo-500 h-4.5 w-4.5"
                />
                <label htmlFor="alerts-enabled" className="text-xs text-white font-sans font-bold cursor-pointer select-none">
                  Activer le système de messagerie d'alerte automatisée (Production)
                </label>
              </div>

              {emailConfig.enabled && (
                <>
                  {/* Recipient alert input */}
                  <div className="space-y-1">
                    <label className="text-xs text-slate-400 font-sans font-medium">Adresse Email Destinataire</label>
                    <input
                      type="email"
                      value={emailConfig.recipient}
                      onChange={(e) => setEmailConfig({ ...emailConfig, recipient: e.target.value })}
                      placeholder="admin@acad-ia.com"
                      className="bg-slate-950 border border-slate-850 rounded-xl px-3.5 py-1.5 w-full text-xs font-mono text-white focus:outline-none focus:border-indigo-500 transition-colors"
                    />
                  </div>

                  {/* Rules switches */}
                  <div className="space-y-2.5 pt-1.5">
                    <div className="flex items-center space-x-2 text-xs font-sans text-slate-300">
                      <input
                        type="checkbox"
                        id="notify-order"
                        checked={emailConfig.notifyOnNewOrder}
                        onChange={(e) => setEmailConfig({ ...emailConfig, notifyOnNewOrder: e.target.checked })}
                        className="rounded border-slate-805 text-indigo-500 bg-slate-950 h-4 w-4"
                      />
                      <label htmlFor="notify-order" className="cursor-pointer select-none">Notifier l'administrateur lors de l'import de nouvelles commandes Excel</label>
                    </div>

                    <div className="flex items-center space-x-2 text-xs font-sans text-slate-300">
                      <input
                        type="checkbox"
                        id="notify-cert"
                        checked={emailConfig.notifyOnAttestation}
                        onChange={(e) => setEmailConfig({ ...emailConfig, notifyOnAttestation: e.target.checked })}
                        className="rounded border-slate-805 text-indigo-500 bg-slate-950 h-4 w-4"
                      />
                      <label htmlFor="notify-cert" className="cursor-pointer select-none">Notifier l'étudiant avec sa signature d'attestation de cours</label>
                    </div>

                    <div className="flex items-center space-x-2 text-xs font-sans text-slate-300">
                      <input
                        type="checkbox"
                        id="notify-disc"
                        checked={emailConfig.notifyOnDiscrepancy}
                        onChange={(e) => setEmailConfig({ ...emailConfig, notifyOnDiscrepancy: e.target.checked })}
                        className="rounded border-slate-805 text-indigo-500 bg-slate-950 h-4 w-4"
                      />
                      <label htmlFor="notify-disc" className="cursor-pointer select-none">Déclencher des alertes critiques lors d'écarts de données (Commandes / Examens)</label>
                    </div>
                  </div>

                  {/* Test alert block */}
                  <div className="flex gap-2 pt-2">
                    <button
                      type="submit"
                      className="bg-slate-850 hover:bg-slate-800 text-slate-200 border border-slate-750 font-sans font-semibold text-xs py-1.5 px-3 rounded-lg transition-colors"
                    >
                      Enregistrer les Règles
                    </button>
                    
                    <button
                      type="button"
                      onClick={handleTestEmail}
                      className="bg-indigo-600 hover:bg-indigo-500 text-white font-sans font-semibold text-xs py-1.5 px-3 rounded-lg transition-colors flex items-center space-x-1"
                    >
                      <span>Tester l'Envoi</span>
                    </button>
                  </div>

                  {testMailResponse && (
                    <div className="p-3 bg-slate-950 text-[10px] rounded-lg border border-indigo-500/20 font-mono text-indigo-400 whitespace-pre-wrap leading-relaxed">
                      {testMailResponse}
                    </div>
                  )}
                </>
              )}
            </form>
          </div>

          {/* Cloud archiving parameters & Scheduler backup */}
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-4" id="cloud-scheduler-backups-card">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white font-sans flex items-center space-x-2">
                  <Cloud className="h-4.5 w-4.5 text-indigo-400" />
                  <span>Archivage Automatique & Sauvegarde Cloud</span>
                </h3>
                <p className="text-xs text-slate-400 font-sans">
                  Garantir l'archivage crypté de vos attestations et des 2000 lignes Excel dans des espaces de stockage cloud.
                </p>
              </div>

              {/* Status orb */}
              <span className={`inline-flex items-center space-x-1 text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
                isSyncing ? "bg-amber-500/10 text-amber-400" : "bg-indigo-500/10 text-indigo-400 animate-pulse"
              }`}>
                {isSyncing ? "En cours de transfert" : "Actif cloud"}
              </span>
            </div>

            <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 divide-y divide-slate-850" id="scheduler-specs-list">
              <div className="pb-3.5 flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-slate-200 font-sans">Intervalle de synchronisation programmée</h4>
                  <p className="text-[10px] text-slate-500 font-sans">Synchronise en tâche de fond les modifications documentaires.</p>
                </div>
                <select defaultValue="12" className="bg-slate-900 border border-slate-800 rounded px-2 py-1 text-[11px] font-semibold text-slate-300 focus:outline-none">
                  <option value="1">Chaque Heure</option>
                  <option value="12">Toutes les 12 Heures</option>
                  <option value="24">Quotidien</option>
                  <option value="weekly">Hebdomadaire</option>
                </select>
              </div>

              <div className="pt-3.5 flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-slate-200 font-sans">Déclencheur de sauvegarde manuelle instantanée</h4>
                  <p className="text-[10px] text-slate-500 font-sans">Transfère à chaud l'intégralité du cache de commandes vers Google Workspace.</p>
                </div>
                
                <button
                  id="btn-manual-sync-settings"
                  onClick={onTriggerBackup}
                  disabled={isSyncing}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white font-sans font-bold text-xs px-3.5 py-1.5 rounded-lg disabled:opacity-50 transition-all flex items-center space-x-1"
                >
                  <Cloud className="h-3 w-3" />
                  <span>Activer</span>
                </button>
              </div>
            </div>
          </div>

        </div>

        {/* Row right: Granular admin privileges & Collaboration notes */}
        <div className="lg:col-span-5 space-y-6">

          {/* Theme Display settings option */}
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-4" id="display-settings-card">
            <div>
              <h3 className="text-sm font-bold text-white font-sans flex items-center space-x-2">
                <Sliders className="h-4.5 w-4.5 text-indigo-400" />
                <span>Personnalisation Visuelle</span>
              </h3>
              <p className="text-xs text-slate-400 font-sans">
                Ajuster le rendu et le contraste visuels de l'application Bento.
              </p>
            </div>

            <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-3" id="display-mode-options">
              <span className="text-[10px] font-mono font-bold text-slate-500 uppercase block">Thème de l'Espace de Travail</span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  id="btn-theme-dark"
                  onClick={() => theme !== 'dark' && onToggleTheme()}
                  className={`flex items-center justify-center space-x-2 px-3 py-2 rounded-xl text-xs font-semibold font-sans tracking-wide transition-all border ${
                    theme === 'dark'
                      ? "bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-500/10"
                      : "bg-slate-900 text-slate-400 border-slate-800 hover:text-white"
                  }`}
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-950 border border-white"></span>
                  <span>Mode Sombre</span>
                </button>

                <button
                  type="button"
                  id="btn-theme-light"
                  onClick={() => theme !== 'light' && onToggleTheme()}
                  className={`flex items-center justify-center space-x-2 px-3 py-2 rounded-xl text-xs font-semibold font-sans tracking-wide transition-all border ${
                    theme === 'light'
                      ? "bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-500/10"
                      : "bg-slate-900 text-slate-400 border-slate-800 hover:text-white"
                  }`}
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-white border border-slate-900"></span>
                  <span>Clair Haute-Contraste</span>
                </button>
              </div>
            </div>
          </div>

          {/* Secure Granular Privileges Checker for Administrators */}
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-4" id="access-control-card">
            <div>
              <h3 className="text-sm font-bold text-white font-sans flex items-center space-x-2">
                <Shield className="h-4.5 w-4.5 text-rose-400" />
                <span>Contrôle d'Accès Granulaire</span>
              </h3>
              <p className="text-xs text-slate-400 font-sans">
                Vérification des habilitations associées à votre rôle actuel de sécurité.
              </p>
            </div>

            <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-3" id="privileges-checklist">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Rôle de session actif :</span>
                <span className="font-bold text-slate-200 uppercase tracking-widest">{currentRole}</span>
              </div>

              <div className="space-y-2.5 pt-1">
                {/* Rule item 1 */}
                <div className="flex items-start space-x-2.5 text-[11px] font-sans">
                  <CheckCircle className={`h-4 w-4 mt-0.5 shrink-0 ${currentRole === 'ADMIN' ? 'text-indigo-400' : 'text-slate-600'}`} />
                  <div>
                    <span className="text-slate-300 font-semibold block">Configuration & alertes e-mail</span>
                    <span className="text-slate-500">Modifier l'e-mail destinataire et les webhook d'alertes. (Admin uniquement)</span>
                  </div>
                </div>

                {/* Rule item 2 */}
                <div className="flex items-start space-x-2.5 text-[11px] font-sans">
                  <CheckCircle className={`h-4 w-4 mt-0.5 shrink-0 ${currentRole !== 'STUDENT' ? 'text-indigo-400' : 'text-slate-600'}`} />
                  <div>
                    <span className="text-slate-300 font-semibold block">Génération d'attestations de cours d'IA</span>
                    <span className="text-slate-500">Signer et certifier les modules de support pédagogique. (Admin + Formateur)</span>
                  </div>
                </div>

                {/* Rule item 3 */}
                <div className="flex items-start space-x-2.5 text-[11px] font-sans">
                  <CheckCircle className="h-4 w-4 text-indigo-400 mt-0.5 shrink-0" />
                  <div>
                    <span className="text-slate-300 font-semibold block">Consultation des rapports d'activité</span>
                    <span className="text-slate-500">Audit de base et visualisation des tendances hebdomadaires. (Tous)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Secure collaborative dashboard comments */}
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-4" id="collaboration-forum-card">
            <div>
              <h3 className="text-sm font-bold text-white font-sans flex items-center space-x-2">
                <MessageSquare className="h-4.5 w-4.5 text-indigo-400" />
                <span>Espace Collaboratif Sécurisé</span>
              </h3>
              <p className="text-xs text-slate-400 font-sans">
                Laissez des mémos synchronisés en temps réel pour l'équipe pédagogique.
              </p>
            </div>

            {/* Note form input */}
            <form onSubmit={handleSendNote} className="flex gap-2" id="notes-form">
              <input
                type="text"
                required
                value={newNoteText}
                onChange={(e) => setNewNoteText(e.target.value)}
                placeholder="Écrire une note pour l'équipe..."
                className="bg-slate-950 border border-slate-850 rounded-xl px-3 py-1.5 w-full text-xs font-sans text-white focus:outline-none focus:border-indigo-500 transition-colors"
                id="collaboration-text-input"
              />
              <button
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-sans font-bold text-xs p-1.5 rounded-lg text-center"
                id="btn-post-collaboration"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>

            {/* Notes vertical list */}
            <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1" id="notes-list-scroller">
              {notes.map((n) => (
                <div key={n.id} className="p-2.5 bg-slate-950 rounded-xl border border-slate-850/80 text-[11px] font-sans space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-indigo-400">{n.author}</span>
                    <span className="text-[10px] font-mono text-slate-500 uppercase">{n.role}</span>
                  </div>
                  <p className="text-slate-300 italic">"{n.content}"</p>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

      {/* Detailed Activity Reports (audit trail) occupying full width */}
      <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-4" id="activity-reports-card">
        <div>
          <h3 className="text-sm font-bold text-white font-sans flex items-center space-x-2">
            <Terminal className="h-4.5 w-4.5 text-indigo-400" />
            <span>Rapports d'Activité Détaillés (Journal d'Audit Documentaire)</span>
          </h3>
          <p className="text-xs text-slate-400 font-sans">
            Historique complet des actions d'import, d'archivage, de signature et de synchronisation cloud réalisées par les administrateurs.
          </p>
        </div>

        {/* Real-time streaming log grid */}
        <div className="bg-slate-950 rounded-xl border border-slate-850 overflow-hidden text-xs" id="audit-trail-grid">
          <div className="grid grid-cols-4 bg-slate-900 px-4 py-2 border-b border-slate-850 font-bold text-slate-400 font-sans">
            <div>Horodatage</div>
            <div>Acteur / Rôle</div>
            <div>Action Réalisée</div>
            <div>Détails Techniques</div>
          </div>

          <div className="divide-y divide-slate-850 max-h-[220px] overflow-y-auto" id="audit-logs-scroller">
            {activityLogs.map((log) => (
              <div key={log.id} className="grid grid-cols-4 px-4 py-2.5 items-center font-sans hover:bg-slate-850/40 transition-colors">
                <div className="font-mono text-slate-400 text-[10px]">
                  {new Date(log.timestamp).toLocaleString('fr-FR')}
                </div>
                <div className="flex items-center space-x-1.5 font-bold">
                  <span className="text-white">{log.user}</span>
                  <span className={`text-[8px] font-semibold px-1 rounded uppercase font-mono ${
                    log.role === 'ADMIN' ? 'bg-rose-500/10 text-rose-400' : 'bg-amber-500/10 text-amber-400'
                  }`}>
                    {log.role}
                  </span>
                </div>
                <div className="font-semibold text-indigo-400">
                  {log.action}
                </div>
                <div className="text-slate-400 font-mono text-[11px] truncate" title={log.details}>
                  {log.details}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

    </div>
  );
}

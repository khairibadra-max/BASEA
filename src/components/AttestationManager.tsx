/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Award, Feather, Calendar, ShieldCheck, Mail, Send, CheckCircle2, ChevronRight, Sparkles, Printer, ArrowRight, DownloadCloud, FileText } from "lucide-react";
import { Attestation, Order } from "../types";

interface AttestationManagerProps {
  attestations: Attestation[];
  onGenerateAttestation: (data: {
    studentName: string;
    courseName: string;
    trainerName: string;
    durationHours: number;
    orderId?: string;
    sendEmail: boolean;
  }) => void;
  onUpdateStatus: (id: string, status: 'VALIDE' | 'ARCHIVE' | 'BROUILLON') => void;
  selectedOrderForCertify: Order | null;
  onClearSelectedOrder: () => void;
}

export default function AttestationManager({
  attestations,
  onGenerateAttestation,
  onUpdateStatus,
  selectedOrderForCertify,
  onClearSelectedOrder,
}: AttestationManagerProps) {
  // Input Form States
  const [studentName, setStudentName] = useState(selectedOrderForCertify?.clientName || "");
  const [courseName, setCourseName] = useState(selectedOrderForCertify?.courseName || "");
  const [trainerName, setTrainerName] = useState("Prof. Amina Benjelloun");
  const [durationHours, setDurationHours] = useState(24);
  const [sendEmail, setSendEmail] = useState(true);

  // Active preview cert
  const [activePreviewCert, setActivePreviewCert] = useState<Attestation | null>(null);

  // Sync state if parent selected value changes
  if (selectedOrderForCertify && (studentName !== selectedOrderForCertify.clientName || courseName !== selectedOrderForCertify.courseName)) {
    setStudentName(selectedOrderForCertify.clientName);
    setCourseName(selectedOrderForCertify.courseName);
  }

  // Real-time validation
  const studentNameError = studentName.trim().length === 0 
    ? "" // Don't show error immediately on empty field if not touched, but will be caught by form validity
    : studentName.trim().length < 3
    ? "Le nom doit contenir au moins 3 caractères."
    : !/^[a-zA-ZÀ-ÿ\s\-']+$/.test(studentName)
    ? "Le nom ne doit contenir que des lettres."
    : "";

  const durationHoursError = durationHours <= 0 || isNaN(durationHours)
    ? "La durée doit être supérieure à 0."
    : durationHours > 1000
    ? "La durée semble anormalement longue (max 1000h)."
    : "";

  const courseNameError = courseName.trim().length === 0
    ? ""
    : courseName.trim().length < 2
    ? "L'intitulé du cours est trop court."
    : "";

  const isFormValid = studentName.trim().length >= 3 && courseName.trim().length >= 2 && !studentNameError && !durationHoursError && !courseNameError;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid) return;

    onGenerateAttestation({
      studentName,
      courseName,
      trainerName,
      durationHours,
      orderId: selectedOrderForCertify?.id || undefined,
      sendEmail,
    });

    // Reset Form
    setStudentName("");
    setCourseName("");
    onClearSelectedOrder();

    // Trigger visual notification
    const alertMsg = "Attestation générée et certifiée avec succès !";
    alert(alertMsg);
  };

  const triggerPrint = (cert: Attestation) => {
    // Generate specialized inline print structure or alert printable fallback
    const printWindow = window.open("", "_blank");
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Certificat d'Attestation - DocuIntel AI</title>
            <style>
              body {
                font-family: 'Georgia', serif;
                background-color: #fcfbf7;
                color: #1a202c;
                padding: 40px;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                height: 90vh;
                margin: 0;
              }
              .cert-border {
                border: 8px double #b45309;
                padding: 40px 60px;
                background-color: #ffffff;
                text-align: center;
                max-width: 800px;
                box-shadow: 0 4px 6px rgba(0,0,0,0.05);
                position: relative;
              }
              .cert-title {
                font-size: 38px;
                color: #1e293b;
                margin-bottom: 5px;
                text-transform: uppercase;
                letter-spacing: 2px;
              }
              .cert-subtitle {
                font-size: 16px;
                font-style: italic;
                color: #b45309;
                margin-bottom: 40px;
              }
              .cert-body {
                font-size: 18px;
                line-height: 1.6;
                margin-bottom: 40px;
              }
              .student-name {
                font-size: 28px;
                font-weight: bold;
                color: #1a202c;
                text-decoration: underline;
                margin: 15px 0;
              }
              .course-name {
                font-size: 22px;
                font-weight: bold;
                color: #10b981;
              }
              .footer-section {
                display: flex;
                justify-content: space-between;
                margin-top: 60px;
                font-size: 14px;
              }
              .signature {
                border-top: 1px font-sans solid #94a3b8;
                padding-top: 8px;
                width: 200px;
              }
              .meta-cert {
                position: absolute;
                bottom: 12px;
                left: 40px;
                font-family: monospace;
                font-size: 10px;
                color: #94a3b8;
              }
            </style>
          </head>
          <body>
            <div class="cert-border">
              <div class="cert-title">Attestation de Formation</div>
              <div class="cert-subtitle">DocuIntel Académie d'Intelligence Artificielle</div>
              
              <div class="cert-body">
                Le comité d'accréditation certifie que l'auditeur de cours<br>
                <div class="student-name">${cert.studentName}</div>
                a complété avec succès et brio le cours de support pédagogique approfondi intitulé<br>
                <div class="course-name">${cert.courseName}</div>
                pour une durée réglementaire de <strong>${cert.durationHours} heures</strong> de travaux dirigés.
              </div>

              <div class="footer-section">
                <div class="signature">
                  <strong>Date d'émission</strong><br>
                  ${cert.issueDate}
                </div>
                <div class="signature">
                  <strong>Formateur Habilité</strong><br>
                  ${cert.trainerName}
                </div>
              </div>

              <div class="meta-cert">
                DocuIntel ID: ${cert.id} | Hash Sécurisé: ${cert.hash}
              </div>
            </div>
            <script>
              window.onload = function() { window.print(); }
            </script>
          </body>
        </html>
      `);
      printWindow.document.close();
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="attestations-view-grid">
      {/* Dynamic Certificator Form Builder */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 lg:col-span-5 space-y-5" id="cert-form-builder">
        <div>
          <h2 className="text-sm font-bold text-white font-sans flex items-center space-x-2">
            <Feather className="h-4 w-4 text-indigo-400" />
            <span>Générateur Automatisé d'Attestations</span>
          </h2>
          <p className="text-xs text-slate-400 font-sans mt-0.5">
            Saisissez les informations pour générer un document certifié avec signature cryptographique SHA-256.
          </p>
        </div>

        {selectedOrderForCertify && (
          <div className="bg-indigo-500/10 border border-indigo-500/20 p-3 rounded-xl flex items-center justify-between" id="cert-selected-order-indicator">
            <div className="space-y-0.5">
              <span className="text-[10px] uppercase font-mono font-bold text-indigo-400">Commande Sélectionnée</span>
              <p className="text-xs font-semibold text-white font-sans">{selectedOrderForCertify.reference} ({selectedOrderForCertify.clientName})</p>
            </div>
            <button
              onClick={onClearSelectedOrder}
              className="text-[10px] text-slate-400 hover:text-white underline font-sans"
            >
              Annuler
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" id="add-attestation-form">
          {/* Recipient Student Name */}
          <div className="space-y-1">
            <label className="text-xs text-slate-300 font-sans font-medium flex items-center justify-between">
              <span>Nom de l'Étudiant / Auditeur</span>
              {studentNameError && <span className="text-[10px] text-rose-400 animate-pulse">{studentNameError}</span>}
            </label>
            <input
              type="text"
              required
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              placeholder="Ex: Khairi Badra"
              className={`bg-slate-950 border rounded-xl px-3 py-2 w-full text-xs font-sans text-white focus:outline-none transition-colors ${
                studentNameError ? "border-rose-500/50 focus:border-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.1)]" : "border-slate-800 focus:border-indigo-500"
              }`}
            />
          </div>

          {/* Training Name */}
          <div className="space-y-1">
            <label className="text-xs text-slate-300 font-sans font-medium flex items-center justify-between">
              <span>Intitulé du Cours de Support</span>
              {courseNameError && <span className="text-[10px] text-rose-400 animate-pulse">{courseNameError}</span>}
            </label>
            <input
              type="text"
              required
              value={courseName}
              onChange={(e) => setCourseName(e.target.value)}
              placeholder="Ex: Large Language Models en Production (LLM)"
              className={`bg-slate-950 border rounded-xl px-3 py-1.5 w-full text-xs font-sans text-white focus:outline-none transition-colors ${
                courseNameError ? "border-rose-500/50 focus:border-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.1)]" : "border-slate-800 focus:border-indigo-500"
              }`}
            />
          </div>

          {/* Grid fields for hours and Trainer */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs text-slate-300 font-sans font-medium flex items-center justify-between">
                <span>Heures de Formation</span>
              </label>
              <input
                type="number"
                min="1"
                required
                value={durationHours}
                onChange={(e) => setDurationHours(parseInt(e.target.value))}
                className={`bg-slate-950 border rounded-xl px-3 py-1.5 w-full text-xs font-sans text-white focus:outline-none transition-colors ${
                  durationHoursError ? "border-rose-500/50 focus:border-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.1)]" : "border-slate-800 focus:border-indigo-500"
                }`}
              />
              {durationHoursError && <p className="text-[10px] text-rose-400 mt-1">{durationHoursError}</p>}
            </div>

            <div className="space-y-1">
              <label className="text-xs text-slate-300 font-sans font-medium">Formateur Certifié</label>
              <select
                value={trainerName}
                onChange={(e) => setTrainerName(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-xl px-2 py-1.5 w-full text-xs font-sans text-white focus:outline-none focus:border-indigo-500 transition-colors"
              >
                <option value="Dr. Jean-Pierre Cloutier">Dr. J.P. Cloutier</option>
                <option value="Prof. Amina Benjelloun">Prof. A. Benjelloun</option>
                <option value="Marc-Antoine Dupuis">M.A. Dupuis</option>
                <option value="Dr. Hélène Roussel">Dr. H. Roussel</option>
              </select>
            </div>
          </div>

          {/* Email Notification Sync */}
          <div className="flex items-center space-x-2.5 pt-1.5" id="alert-sync-checkbox">
            <input
              type="checkbox"
              id="sendEmail"
              checked={sendEmail}
              onChange={(e) => setSendEmail(e.target.checked)}
              className="rounded border-slate-800 text-indigo-600 bg-slate-950 focus:ring-indigo-500 h-4 w-4"
            />
            <label htmlFor="sendEmail" className="text-xs text-slate-400 font-sans select-none cursor-pointer">
              Notifier l'étudiant par e-mail avec sa clé d'accès
            </label>
          </div>

          <button
            type="submit"
            disabled={!isFormValid}
            className={`w-full font-sans font-bold text-xs py-2.5 px-4 rounded-xl shadow-lg flex items-center justify-center space-x-2 transition-all ${
              isFormValid 
                ? "bg-indigo-600 hover:bg-indigo-500 text-white select-auto cursor-pointer" 
                : "bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700"
            }`}
          >
            <Sparkles className="h-4 w-4" />
            <span>Générer & Publier l'Attestation</span>
          </button>
        </form>
      </div>

      {/* Attestations list and detail drawer */}
      <div className="lg:col-span-12 xl:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between" id="attestations-browse-panel">
        <div className="space-y-4">
          <div>
            <h2 className="text-sm font-bold text-white font-sans flex items-center space-x-2">
              <Award className="h-4 w-4 text-indigo-400" />
              <span>Attestations Enregistrées ({attestations.length})</span>
            </h2>
            <p className="text-xs text-slate-400 font-sans mt-0.5">
              Suivi et administration des attestations de formation d'IA archivées.
            </p>
          </div>

          {/* Certificate listing block */}
          <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1" id="attestations-vertical-scroller">
            {attestations.length === 0 ? (
              <p className="text-xs text-slate-500 font-sans py-12 text-center italic">
                Aucune attestation n'a encore été générée. Utilisez le bouton "Attester" sur une commande validée.
              </p>
            ) : (
              attestations.map((att) => (
                <div
                  key={att.id}
                  onClick={() => setActivePreviewCert(att)}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                    activePreviewCert?.id === att.id 
                      ? "bg-slate-850 border-indigo-500 text-white" 
                      : "bg-slate-950/60 border-slate-800 hover:border-slate-700 text-slate-300"
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-slate-900 rounded-lg">
                      <FileText className="h-4 w-4 text-indigo-400" />
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-bold font-sans text-xs">{att.studentName}</span>
                        <span className="text-[10px] font-mono text-slate-400">#{att.id.replace("att_", "")}</span>
                      </div>
                      <p className="text-[11px] text-slate-400 font-sans">{att.courseName}</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <div className="text-right">
                      <p className="text-[10px] font-mono text-slate-500">{att.issueDate}</p>
                      <span className={`inline-block text-[9px] font-semibold px-2 py-0.5 rounded font-mono ${
                        att.status === 'ARCHIVE' 
                          ? "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20" 
                          : "bg-emerald-500/10 text-emerald-400"
                      }`}>
                        {att.status === 'ARCHIVE' ? 'Archivé Cloud' : 'Valide'}
                      </span>
                    </div>
                    <ChevronRight className="h-4 w-4 text-slate-500" />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Selected certificate detail & Exportation drawer rendering */}
        {activePreviewCert && (
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 mt-6 space-y-3" id="active-cert-preview-card">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase font-mono font-bold text-amber-500 tracking-wider">Aperçu du Certificat Officiel</span>
              <span className="text-[11px] font-mono text-slate-500">Hash: {activePreviewCert.hash.substring(0, 18)}...</span>
            </div>

            <div className="border border-slate-800 p-4 rounded-lg bg-slate-900 text-center space-y-1 relative overflow-hidden">
              <div className="absolute top-1 right-2 opacity-5">
                <Award className="h-24 w-24" />
              </div>
              <h4 className="text-xs uppercase tracking-widest font-mono text-indigo-400 font-semibold">ATTESTATION DE SUIVI DE COURS</h4>
              <p className="text-slate-400 text-[10px] italic">DocuIntel Académie d'Intelligence Artificielle</p>
              
              <p className="text-xs font-sans text-slate-300 pt-2">
                Décerné à <span className="text-white font-bold">{activePreviewCert.studentName}</span> pour le module :
              </p>
              <h5 className="text-sm font-bold text-slate-100 font-sans">{activePreviewCert.courseName}</h5>
              <p className="text-[11px] text-slate-400 font-sans">
                Durée : <strong>{activePreviewCert.durationHours} Heures</strong>. Formateur : {activePreviewCert.trainerName}
              </p>
            </div>

            <div className="flex items-center justify-end space-x-2 pt-1" id="cert-export-actions">
              {activePreviewCert.status === 'VALIDE' && (
                <button
                  onClick={() => {
                    onUpdateStatus(activePreviewCert.id, 'ARCHIVE');
                    // update local preview object state too
                    setActivePreviewCert({ ...activePreviewCert, status: 'ARCHIVE', cloudUrl: '...' });
                  }}
                  className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-750 text-sky-400 font-sans transition-colors"
                >
                  <DownloadCloud className="h-3 w-3" />
                  <span>Archiver automatiquement</span>
                </button>
              )}

              <button
                onClick={() => triggerPrint(activePreviewCert)}
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white font-sans shadow transition-all"
              >
                <Printer className="h-3 w-3" />
                <span>Imprimer / Exporter PDF</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

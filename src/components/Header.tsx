/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Shield, Sparkles, User, RefreshCw, Layers, Sun, Moon } from "lucide-react";
import { UserRole } from "../types";

interface HeaderProps {
  currentRole: UserRole;
  onChangeRole: (role: UserRole) => void;
  onTriggerSync: () => void;
  isSyncing: boolean;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

export default function Header({ currentRole, onChangeRole, onTriggerSync, isSyncing, theme, onToggleTheme }: HeaderProps) {
  return (
    <header className="bg-slate-900/50 border-b border-slate-800 text-white sticky top-0 z-40 backdrop-blur-md" id="app-header">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Info */}
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center font-bold text-white">
              D
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-sans font-semibold text-lg tracking-tight text-white">
                  DocuIntel <span className="text-indigo-400">AI</span>
                </span>
                <span className="px-2 py-0.5 text-[10px] font-mono font-medium rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                  v4.2
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-sans hidden sm:block">
                Certification Bento & Analyse de Commandes de Cours d'IA
              </p>
            </div>
          </div>

          {/* Role selection & Sync Controls */}
          <div className="flex items-center space-x-3">
            {/* Theme Toggle Button */}
            <button
              onClick={onToggleTheme}
              className="p-1.5 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              title="Changer le thème"
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

            {/* Sync Cloud status */}
            <button
              id="sync-cloud-btn"
              onClick={onTriggerSync}
              disabled={isSyncing}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-full text-xs font-medium font-sans border transition-all ${
                isSyncing 
                  ? "bg-slate-800 text-slate-400 border-slate-700 cursor-not-allowed" 
                  : "bg-indigo-950/40 text-indigo-400 border-indigo-500/20 hover:bg-indigo-600/20"
              }`}
              title="Synchroniser les modifications en temps réel sur le cloud"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isSyncing ? "animate-spin" : ""}`} />
              <span className="hidden md:inline">Synchroniser Cloud</span>
            </button>

            {/* Custom Admin switcher with nice glowing indicator */}
            <div className="flex items-center bg-slate-950/60 p-1.5 rounded-xl border border-slate-800" id="role-selector-container">
              <span className="text-slate-400 font-sans text-xs px-2.5 hidden lg:inline-flex items-center space-x-1">
                <Shield className="h-3.5 w-3.5 text-slate-400" />
                <span>Accès :</span>
              </span>
              
              <div className="flex space-x-1">
                {(['ADMIN', 'TRAINER', 'STUDENT'] as UserRole[]).map((r) => {
                  const isActive = r === currentRole;
                  let colorClass = "";
                  if (isActive) {
                    if (r === 'ADMIN') colorClass = "bg-indigo-600 text-white shadow-md shadow-indigo-500/20";
                    else if (r === 'TRAINER') colorClass = "bg-slate-800 text-slate-200 border border-slate-700";
                    else colorClass = "bg-slate-800 text-slate-300 border border-slate-700";
                  }

                  return (
                    <button
                      key={r}
                      id={`role-btn-${r.toLowerCase()}`}
                      onClick={() => onChangeRole(r)}
                      className={`px-3 py-1 rounded-lg text-xs font-medium uppercase font-sans tracking-wide transition-all active:scale-95 ${
                        isActive 
                          ? colorClass 
                          : "text-slate-400 hover:text-white hover:bg-slate-800/40"
                      }`}
                    >
                      {r === 'ADMIN' ? 'Administrateur' : r === 'TRAINER' ? 'Formateur' : 'Étudiant'}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active user status orb */}
            <div className="flex items-center space-x-2 pl-1">
              <div className="relative">
                <div className="w-9 h-9 rounded-full bg-slate-700 border border-slate-650 flex items-center justify-center text-sm font-bold text-white">
                  KB
                </div>
                <span className="absolute bottom-0 right-0 block h-2.5 w-2.5 rounded-full bg-green-500 ring-2 ring-slate-900 animate-pulse"></span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

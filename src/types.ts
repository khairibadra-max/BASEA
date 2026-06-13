/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'ADMIN' | 'TRAINER' | 'STUDENT';

export interface Order {
  id: string;
  reference: string;
  clientName: string;
  courseName: string;
  amount: number;
  date: string;
  status: 'PAYE' | 'EN_ATTENTE' | 'ANNULE';
  category: string;
  linesCount: number;
}

export interface Attestation {
  id: string;
  orderId?: string;
  studentName: string;
  trainerName: string;
  courseName: string;
  issueDate: string;
  durationHours: number;
  status: 'VALIDE' | 'ARCHIVE' | 'BROUILLON';
  hash: string;
  cloudUrl?: string;
  sentToEmail?: string;
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  user: string;
  role: UserRole;
  action: string;
  details: string;
  type: 'INFO' | 'SUCCESS' | 'WARNING' | 'CRITICAL';
}

export interface EmailAlertConfig {
  enabled: boolean;
  recipient: string;
  notifyOnNewOrder: boolean;
  notifyOnAttestation: boolean;
  notifyOnDiscrepancy: boolean;
}

export interface CollaborationNote {
  id: string;
  timestamp: string;
  author: string;
  role: UserRole;
  content: string;
}

export interface CourseDocument {
  id: string;
  name: string;
  size: string;
  pages: number;
  uploadDate: string;
  category: string;
  summary: string;
  keyConcepts: string[];
  content: string;
}


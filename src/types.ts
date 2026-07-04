/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'admin' | 'kepsek' | 'siswa';

export interface UserSession {
  uid: string;
  email: string;
  role: UserRole;
  displayName: string;
  studentId?: string; // Optional: linked student ID for students
}

export interface Student {
  id: string; // Document ID / NIS (Nomor Induk Siswa)
  name: string;
  grade: string; // e.g., 'Kelas 1', 'Kelas 7'
  gender: 'Laki-laki' | 'Perempuan';
  parentName: string;
  parentPhone: string; // WhatsApp destination
  sppStatus: 'Lunas' | 'Menunggak';
  outstandingMonths: number; // 0 = Lunas, 1 = Menunggak 1 bulan, 2+ = Menunggak >= 2 bulan
  paymentHistory: string[]; // List of SPP months paid (e.g., ["Mei 2026", "April 2026"])
  customSppFee?: number;
  monthlyPayments?: Record<string, number>;
  
  // OKP (Tahunan)
  okpPaid?: number;
  
  // Uang Pengembangan
  developmentTarget?: number;
  developmentPaid?: number;
  developmentHistory?: Array<{ date: string; amount: number }>;
  
  createdAt?: string;
  updatedAt?: string;
}

export interface SchoolProfile {
  name: string;
  kepsek: string;
  address: string;
  phone: string;
  sppFee: number;
  logo: string; // data URL or path
  watermarkText: string;
  watermarkImage?: string; // data URL or path
  region?: string;
  nip?: string;
}

export interface SparklineData {
  month: string;
  revenue: number;
}

export interface Transaction {
  id: string;
  studentId: string;
  studentName: string;
  amount: number;
  month: string; // SPP Month paid (e.g., "Mei 2026")
  timestamp: string; // ISO string representation
  recordedBy: string; // e.g., 'admin@miftahussalam.sch.id'
  waSentStatus: boolean;
}

export const ACADEMIC_GRADES = [
  // SD/MI
  'Kelas 1',
  'Kelas 2',
  'Kelas 3',
  'Kelas 4',
  'Kelas 5',
  'Kelas 6',
  // MTs
  'Kelas 7',
  'Kelas 8',
  'Kelas 9'
];

export const MONTHS_LIST = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

export const calculateOkpTarget = (grade: string): number => {
  if (!grade || !grade.includes('Kelas')) return 0;
  const gradeNum = parseInt(grade.split(' ')[1]);
  if (isNaN(gradeNum)) return 0;
  
  if (gradeNum <= 6) {
    return gradeNum * 500000;
  } else {
    return (gradeNum - 6) * 1250000;
  }
};

export const calculateOkpYearlyRate = (grade: string): number => {
  if (!grade || !grade.includes('Kelas')) return 0;
  const gradeNum = parseInt(grade.split(' ')[1]);
  if (isNaN(gradeNum)) return 0;
  return gradeNum <= 6 ? 500000 : 1250000;
};

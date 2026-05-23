/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Student } from '../types';

export const INITIAL_STUDENTS: Student[] = [
  // SD/MI Class 1-6
  { 
    id: '1001', 
    name: 'Ahmad Al-Buchori', 
    grade: 'Kelas 1', 
    gender: 'Laki-laki', 
    parentName: 'H. Sudirman', 
    parentPhone: '081287654321', 
    sppStatus: 'Lunas', 
    outstandingMonths: 0,
    paymentHistory: ['Mei 2026', 'April 2026']
  },
  { 
    id: '1002', 
    name: 'Zahra Muthmainnah', 
    grade: 'Kelas 1', 
    gender: 'Perempuan', 
    parentName: 'Siti Aminah', 
    parentPhone: '085712345678', 
    sppStatus: 'Menunggak', 
    outstandingMonths: 1,
    paymentHistory: ['April 2026']
  },
  { 
    id: '1003', 
    name: 'Muhammad Al-Fatih', 
    grade: 'Kelas 2', 
    gender: 'Laki-laki', 
    parentName: 'Lukman Hakim', 
    parentPhone: '081398765432', 
    sppStatus: 'Lunas', 
    outstandingMonths: 0,
    paymentHistory: ['Mei 2026', 'April 2026', 'Maret 2026']
  },
  { 
    id: '1004', 
    name: 'Aisyah Az-Zahra', 
    grade: 'Kelas 2', 
    gender: 'Perempuan', 
    parentName: 'Rahmat Hidayat', 
    parentPhone: '081923456789', 
    sppStatus: 'Menunggak', 
    outstandingMonths: 2,
    paymentHistory: ['Maret 2026']
  },
  { 
    id: '1005', 
    name: 'Bilal Ar-Rayyan', 
    grade: 'Kelas 3', 
    gender: 'Laki-laki', 
    parentName: 'H. Abdul Azis', 
    parentPhone: '085233445566', 
    sppStatus: 'Lunas', 
    outstandingMonths: 0,
    paymentHistory: ['Mei 2026']
  },
  { 
    id: '1006', 
    name: 'Fatimah An-Najah', 
    grade: 'Kelas 3', 
    gender: 'Perempuan', 
    parentName: 'Zainal Abidin', 
    parentPhone: '081211223344', 
    sppStatus: 'Lunas', 
    outstandingMonths: 0,
    paymentHistory: ['Mei 2026', 'April 2026']
  },
  { 
    id: '1007', 
    name: 'Yusuf Habibi', 
    grade: 'Kelas 4', 
    gender: 'Laki-laki', 
    parentName: 'Dharmawan', 
    parentPhone: '081199887766', 
    sppStatus: 'Menunggak', 
    outstandingMonths: 3,
    paymentHistory: ['Februari 2026']
  },
  { 
    id: '1008', 
    name: 'Siti Khadijah', 
    grade: 'Kelas 4', 
    gender: 'Perempuan', 
    parentName: 'Ujang Solihin', 
    parentPhone: '089876543210', 
    sppStatus: 'Lunas', 
    outstandingMonths: 0,
    paymentHistory: ['Mei 2026', 'April 2026']
  },
  { 
    id: '1009', 
    name: 'Hasan Al-Banna', 
    grade: 'Kelas 5', 
    gender: 'Laki-laki', 
    parentName: 'M. Syarif', 
    parentPhone: '085644556677', 
    sppStatus: 'Menunggak', 
    outstandingMonths: 1,
    paymentHistory: ['April 2026']
  },
  { 
    id: '1010', 
    name: 'Safira Aulia', 
    grade: 'Kelas 5', 
    gender: 'Perempuan', 
    parentName: 'Cecep', 
    parentPhone: '087711223355', 
    sppStatus: 'Lunas', 
    outstandingMonths: 0,
    paymentHistory: ['Mei 2026']
  },
  { 
    id: '1011', 
    name: 'Ali bin Abi Thalib', 
    grade: 'Kelas 6', 
    gender: 'Laki-laki', 
    parentName: 'H. Ridwan', 
    parentPhone: '081299001122', 
    sppStatus: 'Lunas', 
    outstandingMonths: 0,
    paymentHistory: ['Mei 2026', 'April 2026', 'Maret 2026', 'Februari 2026']
  },
  { 
    id: '1012', 
    name: 'Rania Salsabila', 
    grade: 'Kelas 6', 
    gender: 'Perempuan', 
    parentName: 'Imron', 
    parentPhone: '082233445566', 
    sppStatus: 'Menunggak', 
    outstandingMonths: 4,
    paymentHistory: ['Januari 2026']
  },
  
  // MTs Class 7-9
  { 
    id: '2001', 
    name: 'Fatih Hammami', 
    grade: 'Kelas 7', 
    gender: 'Laki-laki', 
    parentName: 'Kiai Mahrus', 
    parentPhone: '081244557788', 
    sppStatus: 'Lunas', 
    outstandingMonths: 0,
    paymentHistory: ['Mei 2026', 'April 2026']
  },
  { 
    id: '2002', 
    name: 'Naila Mazaya', 
    grade: 'Kelas 7', 
    gender: 'Perempuan', 
    parentName: 'Agus Subagja', 
    parentPhone: '085299008811', 
    sppStatus: 'Menunggak', 
    outstandingMonths: 2,
    paymentHistory: ['Maret 2026']
  },
  { 
    id: '2003', 
    name: 'Hamzah Fansuri', 
    grade: 'Kelas 8', 
    gender: 'Laki-laki', 
    parentName: 'Sholehuddin', 
    parentPhone: '081399881122', 
    sppStatus: 'Lunas', 
    outstandingMonths: 0,
    paymentHistory: ['Mei 2026', 'April 2026', 'Maret 2026']
  },
  { 
    id: '2004', 
    name: 'Siti Mashitoh', 
    grade: 'Kelas 8', 
    gender: 'Perempuan', 
    parentName: 'Kuswara', 
    parentPhone: '087812123434', 
    sppStatus: 'Menunggak', 
    outstandingMonths: 1,
    paymentHistory: ['April 2026']
  },
  { 
    id: '2005', 
    name: 'Usman Afandi', 
    grade: 'Kelas 9', 
    gender: 'Laki-laki', 
    parentName: 'Dadang supratman', 
    parentPhone: '081255667799', 
    sppStatus: 'Lunas', 
    outstandingMonths: 0,
    paymentHistory: ['Mei 2026', 'April 2026', 'Maret 2026', 'Februari 2026']
  },
  { 
    id: '2006', 
    name: 'Kayla Syahida', 
    grade: 'Kelas 9', 
    gender: 'Perempuan', 
    parentName: 'H. Mustofa', 
    parentPhone: '081199008877', 
    sppStatus: 'Menunggak', 
    outstandingMonths: 3,
    paymentHistory: ['Februari 2026']
  }
];

export const GRADES = [
  'Kelas 1', 'Kelas 2', 'Kelas 3', 'Kelas 4', 'Kelas 5', 'Kelas 6',
  'Kelas 7', 'Kelas 8', 'Kelas 9'
];

export const GRADE_COLORS: Record<string, string> = {
  'Kelas 1': 'bg-purple-50 hover:bg-purple-100/90 border-purple-200 text-purple-900',
  'Kelas 2': 'bg-sky-50 hover:bg-sky-100/90 border-sky-200 text-sky-900',
  'Kelas 3': 'bg-teal-50 hover:bg-teal-100/90 border-teal-200 text-teal-900',
  'Kelas 4': 'bg-emerald-50 hover:bg-emerald-100/90 border-emerald-200 text-emerald-900',
  'Kelas 5': 'bg-amber-50 hover:bg-amber-100/90 border-amber-200 text-amber-950',
  'Kelas 6': 'bg-yellow-50 hover:bg-yellow-100/90 border-yellow-200 text-yellow-950',
  'Kelas 7': 'bg-indigo-50 hover:bg-indigo-100/90 border-indigo-200 text-indigo-900',
  'Kelas 8': 'bg-rose-50 hover:bg-rose-100/90 border-rose-200 text-rose-950',
  'Kelas 9': 'bg-slate-100 hover:bg-slate-200/90 border-slate-300 text-slate-800'
};

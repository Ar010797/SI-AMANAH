/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Users, 
  DollarSign, 
  TrendingUp, 
  AlertCircle, 
  CheckCircle2, 
  ArrowRight, 
  ShieldAlert, 
  Award,
  Calendar,
  Activity,
  UserCheck,
  Printer
} from 'lucide-react';
import { Student, SchoolProfile } from '../types';

interface DashboardTabProps {
  students: Student[];
  paymentHistory: Array<{ date: string; amount: number; studentName: string }>;
  onNavigateToTab: (tab: string) => void;
  currentUserRole: 'admin' | 'kepsek';
  schoolProfile: SchoolProfile;
  onViewReceipt?: (historyItem: { date: string; amount: number; studentName: string }) => void;
}

export default function DashboardTab({ 
  students, 
  paymentHistory, 
  onNavigateToTab,
  currentUserRole,
  schoolProfile,
  onViewReceipt
}: DashboardTabProps) {
  
  // Calculate analytics
  const totalStudents = students.length;
  const lunasCount = students.filter(s => s.sppStatus === 'Lunas').length;
  const menunggakCount = students.filter(s => s.sppStatus === 'Menunggak').length;
  const ratioSehat = totalStudents > 0 ? Math.round((lunasCount / totalStudents) * 100) : 0;

  // Revenue math
  const monthlySPPPrice = schoolProfile.sppFee;
  const currentMonthCollection = lunasCount * monthlySPPPrice;
  const potentialDues = students.reduce((acc, curr) => {
    if (curr.sppStatus === 'Menunggak') {
      return acc + (curr.outstandingMonths * monthlySPPPrice);
    }
    return acc;
  }, 0);

  // Group by grade for statistics
  const gradeCompliance = [
    { name: 'Kelas 1', total: 0, lunas: 0 },
    { name: 'Kelas 2', total: 0, lunas: 0 },
    { name: 'Kelas 3', total: 0, lunas: 0 },
    { name: 'Kelas 4', total: 0, lunas: 0 },
    { name: 'Kelas 5', total: 0, lunas: 0 },
    { name: 'Kelas 6', total: 0, lunas: 0 },
    { name: 'Kelas 7', total: 0, lunas: 0 },
    { name: 'Kelas 8', total: 0, lunas: 0 },
    { name: 'Kelas 9', total: 0, lunas: 0 }
  ];

  students.forEach(student => {
    const entry = gradeCompliance.find(g => g.name === student.grade);
    if (entry) {
      entry.total += 1;
      if (student.sppStatus === 'Lunas') {
        entry.lunas += 1;
      }
    }
  });

  return (
    <div className="space-y-6" id="dashboard_tab_content">
      
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-[#064e40] to-emerald-800 rounded-3xl p-6 text-white shadow-md relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 opacity-10">
          <Award className="w-64 h-64 text-white" />
        </div>
        <div className="relative z-10 max-w-2xl space-y-2">
          <span className="bg-amber-500/20 text-amber-300 text-[11px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full border border-amber-500/30">
            Kemudahan Administrasi Keuangan
          </span>
          <h2 className="text-3xl font-extrabold tracking-tight">
            Selamat Datang di SI-AMANAH
          </h2>
          <p className="text-emerald-100 text-sm leading-relaxed">
            Sistem Informasi Akademik & Keuangan Sekolah {schoolProfile.name}. Memudahkan monitoring persentase penagihan SPP siswa, laporan kas, hingga sinkronisasi data real-time antar perangkat.
          </p>
          <div className="pt-2 flex items-center space-x-3 text-xs text-amber-300 font-semibold">
            <span className="flex items-center space-x-1">
              <Calendar className="w-3.5 h-3.5" />
              <span>Sesi Akademik: Mei 2026</span>
            </span>
            <span>•</span>
            <span>Otoritas: {currentUserRole === 'admin' ? 'Administrator / TU (Full Access)' : 'Kepala Sekolah (View-Only)'}</span>
          </div>
        </div>
      </div>

      {/* Main stats layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* SPP Compliance Circle Gauge */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm flex flex-col justify-between">
          <div className="border-b border-slate-100 pb-3 mb-4">
            <h3 className="font-bold text-slate-800 text-sm tracking-wide uppercase">Persentase Kepatuhan SPP</h3>
            <p className="text-xs text-slate-400 mt-0.5">Siswa lunas dibanding total populasi</p>
          </div>
          
          <div className="flex flex-col items-center justify-center py-4 relative">
            {/* SVG circle meter */}
            <svg className="w-36 h-36 transform -rotate-90">
              <circle
                cx="72"
                cy="72"
                r="64"
                className="stroke-slate-100 fill-none"
                strokeWidth="10"
              />
              <circle
                cx="72"
                cy="72"
                r="64"
                className="stroke-emerald-600 fill-none transition-all duration-1000 ease-out"
                strokeWidth="10"
                strokeDasharray={2 * Math.PI * 64}
                strokeDashoffset={2 * Math.PI * 64 * (1 - ratioSehat / 100)}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute text-center">
              <span className="text-3xl font-black text-[#064e3b] font-mono">{ratioSehat}%</span>
              <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold mt-0.5">Lunas</p>
            </div>
          </div>

          <div className="bg-slate-50 rounded-2xl p-3 border border-slate-100 flex justify-between text-center mt-3 text-xs">
            <div>
              <p className="text-slate-400">Total Siswa</p>
              <p className="font-bold text-slate-800">{totalStudents} Anak</p>
            </div>
            <div className="border-r border-slate-200"></div>
            <div>
              <p className="text-emerald-600">Lunas</p>
              <p className="font-bold text-emerald-700">{lunasCount} Anak</p>
            </div>
            <div className="border-r border-slate-200"></div>
            <div>
              <p className="text-red-500">Tunggak</p>
              <p className="font-bold text-red-600">{menunggakCount} Anak</p>
            </div>
          </div>
        </div>

        {/* Financial collection visualizer */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm flex flex-col justify-between">
          <div className="border-b border-slate-100 pb-3 mb-4">
            <h3 className="font-bold text-slate-800 text-sm tracking-wide uppercase">Realisasi Keuangan Bulanan</h3>
            <p className="text-xs text-slate-400 mt-0.5">Target dana SPP periode berlangsung</p>
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1">
                <span>Dana Terpaut (Lunas)</span>
                <span className="text-emerald-700 font-bold font-mono">Rp {currentMonthCollection.toLocaleString('id-ID')}</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                <div 
                  className="bg-emerald-600 h-full rounded-full transition-all duration-1000"
                  style={{ width: `${ratioSehat}%` }}
                ></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1">
                <span>Potensi Tagihan Tertunda (Outstanding)</span>
                <span className="text-red-600 font-bold font-mono">Rp {potentialDues.toLocaleString('id-ID')}</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                <div 
                  className="bg-red-500 h-full rounded-full transition-all duration-1000"
                  style={{ width: `${100 - ratioSehat}%` }}
                ></div>
              </div>
            </div>
          </div>

          <div className="bg-emerald-50 border border-emerald-100 p-3 rounded-2xl flex items-center space-x-2.5 text-xs text-emerald-800 mt-4 leading-relaxed">
            <TrendingUp className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>
              Tingkat likuiditas sekolah saat ini berada pada level <strong>cukup memadai</strong>. Dukung kelancaran operasional dengan rajin mendistribusikan notifikasi tagihan ke WhatsApp orang tua.
            </span>
          </div>
        </div>

        {/* Quick actions & announcement widget */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm flex flex-col justify-between">
          <div className="border-b border-slate-100 pb-3 mb-3">
            <h3 className="font-bold text-slate-800 text-sm tracking-wide uppercase">Informasi & Akses Pintas</h3>
            <p className="text-xs text-slate-400 mt-0.5">Navigasi cepat & panduan operasional</p>
          </div>

          <div className="space-y-2.5">
            <button
              onClick={() => onNavigateToTab('students')}
              className="w-full p-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-left text-xs font-semibold text-slate-700 flex items-center justify-between cursor-pointer transition-all"
            >
              <span className="flex items-center space-x-2">
                <Users className="w-4 h-4 text-emerald-600" />
                <span>Lihat & Kelola Siswa</span>
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {currentUserRole === 'admin' && (
              <button
                onClick={() => onNavigateToTab('import')}
                className="w-full p-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-left text-xs font-semibold text-slate-700 flex items-center justify-between cursor-pointer transition-all"
              >
                <span className="flex items-center space-x-2">
                  <UserCheck className="w-4 h-4 text-amber-500" />
                  <span>Impor Data Siswa Baru (XLSX)</span>
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
              </button>
            )}

            <button
              onClick={() => onNavigateToTab('financial')}
              className="w-full p-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-left text-xs font-semibold text-slate-700 flex items-center justify-between cursor-pointer transition-all"
            >
              <span className="flex items-center space-x-2">
                <DollarSign className="w-4 h-4 text-sky-600" />
                <span>Rincian Buku Kas SPP</span>
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
            </button>
          </div>

          <div className="border-t border-slate-100 pt-3 mt-3 flex items-center justify-between text-xs text-slate-500">
            <span className="font-mono">IP Server: 3000 (Internal Host)</span>
            <span className="font-semibold text-emerald-600">Terbuka Aman</span>
          </div>
        </div>

      </div>

      {/* Class Compliance SVG Bar Chart Visualization */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm">
        <div className="border-b border-slate-100 pb-3 mb-6">
          <h3 className="font-bold text-slate-800 text-sm tracking-wide uppercase">Kepatuhan SPP Berdasarkan Tingkat Kelas</h3>
          <p className="text-xs text-slate-400 mt-0.5">Rasio kelunasan spp per masing-masing tingkat kelas (Januari - Mei 2026)</p>
        </div>

        {/* Custom SVG responsive chart */}
        <div className="w-full overflow-x-auto pb-2">
          <div className="min-w-[640px] space-y-4">
            <div className="grid grid-cols-9 gap-4 text-center">
              {gradeCompliance.map((g) => {
                const innerPercentage = g.total > 0 ? Math.round((g.lunas / g.total) * 100) : 0;
                return (
                  <div key={g.name} className="flex flex-col items-center space-y-3">
                    {/* SVG cylinder container representation */}
                    <div className="relative w-12 h-44 bg-slate-50 border border-slate-200 rounded-2xl overflow-hidden flex items-end">
                      <div 
                        className="w-full bg-gradient-to-t from-emerald-600 to-emerald-400 transition-all duration-1000"
                        style={{ height: `${innerPercentage}%` }}
                      >
                        <div className="text-[10px] text-white font-extrabold text-center pb-2">
                          {innerPercentage}%
                        </div>
                      </div>
                    </div>

                    <div>
                      <p className="text-xs font-bold text-slate-800">{g.name}</p>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        {g.lunas}/{g.total} Lunas
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Recent payment verifications timeline logs */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm">
        <div className="border-b border-slate-100 pb-3 mb-4 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-slate-800 text-sm tracking-wide uppercase">Log Transaksi Kuitansi Terbaru</h3>
            <p className="text-xs text-slate-400 mt-0.5">Verifikasi pembayaran terakhir yang tercatat di cloud database</p>
          </div>
          <span className="flex items-center space-x-1 text-xs text-emerald-600 font-bold bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100">
            <Activity className="w-3.5 h-3.5 animate-pulse" />
            <span>Aktif Real-Time</span>
          </span>
        </div>

        {paymentHistory.length === 0 ? (
          <div className="py-8 text-center text-slate-400 text-xs">
            Belum ada log transfer / pembayaran terverifikasi hari ini.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {paymentHistory.slice(0, 5).map((history, idx) => (
              <div key={idx} className="py-3 flex items-center justify-between text-xs md:text-sm hover:bg-slate-50/50 px-2 rounded-xl transition-all">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-emerald-50 text-emerald-800 rounded-xl border border-emerald-100">
                    <UserCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-bold text-slate-800">{history.studentName}</p>
                    <p className="text-slate-400 text-[11px] flex items-center gap-1">
                      <span>{history.date}</span>
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <p className="font-bold text-emerald-700 font-mono">+ Rp {history.amount.toLocaleString('id-ID')}</p>
                    <p className="text-[9px] text-emerald-600 bg-emerald-50/80 px-1.5 py-0.5 rounded italic">Terverifikasi & Kuitansi Elektronik</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onViewReceipt && onViewReceipt(history)}
                    className="p-1.5 bg-white hover:bg-emerald-600 text-slate-400 hover:text-white rounded-lg border border-slate-200 hover:border-emerald-600 transition-all cursor-pointer shadow-sm flex items-center justify-center shrink-0"
                    title="Cetak Kuitansi Resmi / Ekspor PDF"
                  >
                    <Printer className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}

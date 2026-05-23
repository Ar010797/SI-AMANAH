/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  DollarSign, 
  Wallet, 
  HelpCircle, 
  ArrowUpRight, 
  ChevronRight, 
  ShieldAlert, 
  Sparkles,
  PhoneCall,
  Printer
} from 'lucide-react';
import { Student, SchoolProfile } from '../types';

interface FinancialTabProps {
  students: Student[];
  paymentHistory: Array<{ date: string; amount: number; studentName: string }>;
  schoolProfile: SchoolProfile;
}

export default function FinancialTab({ students, paymentHistory, schoolProfile }: FinancialTabProps) {
  const monthlyFee = schoolProfile.sppFee;
  
  // Financial calculation math definitions
  const totalStudents = students.length;
  const lunasCount = students.filter(s => s.sppStatus === 'Lunas').length;
  const menunggakCount = students.filter(s => s.sppStatus === 'Menunggak').length;

  const totalCollected = lunasCount * monthlyFee;
  const totalPendingOutstanding = students.reduce((acc, curr) => {
    if (curr.sppStatus === 'Menunggak') {
      return acc + (curr.outstandingMonths * monthlyFee);
    }
    return acc;
  }, 0);

  const targetedRevenueValue = totalCollected + totalPendingOutstanding;

  // Render list of active outstanding debtors
  const debtors = students.filter(s => s.sppStatus === 'Menunggak');

  const printReceiptReport = () => {
    window.print();
  };

  return (
    <div className="space-y-6" id="financial_tab_content">
      
      {/* Top Ledger summary cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Card 1: Total cash collected */}
        <div className="bg-gradient-to-br from-[#064e3b] to-[#14532d] p-6 rounded-3xl border border-emerald-600/20 text-white shadow-md relative overflow-hidden">
          <div className="absolute right-0 bottom-0 translate-x-4 translate-y-4 opacity-10">
            <Wallet className="w-32 h-32 text-white" />
          </div>
          <div className="space-y-4 relative z-10">
            <p className="text-xs text-emerald-200 font-bold uppercase tracking-wider">Total Kas Terpaut (Lunas)</p>
            <div>
              <p className="text-3xl font-black font-mono">Rp {totalCollected.toLocaleString('id-ID')}</p>
              <p className="text-[11px] text-emerald-300 mt-1">Sesi berjalan Mei 2026</p>
            </div>
            <div className="text-[10px] bg-white/10 px-2 py-1 rounded inline-block text-amber-300 font-semibold uppercase">
              {lunasCount} Rekening Siswa Lunas
            </div>
          </div>
        </div>

        {/* Card 2: Pending Receivables */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm relative overflow-hidden">
          <div className="absolute right-0 bottom-0 translate-x-4 translate-y-4 opacity-10">
            <ShieldAlert className="w-32 h-32 text-[#d97706]" />
          </div>
          <div className="space-y-4 relative z-10">
            <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Tunggakan Belum Tertagih</p>
            <div>
              <p className="text-3xl font-black font-mono text-red-650">Rp {totalPendingOutstanding.toLocaleString('id-ID')}</p>
              <p className="text-[11px] text-slate-500 mt-1">Sisa piutang spp yang mengendap</p>
            </div>
            <div className="text-[10px] bg-red-50 border border-red-200 px-2 py-1 rounded inline-block text-red-700 font-bold uppercase">
              {menunggakCount} Rekening Siswa Menunggak
            </div>
          </div>
        </div>

        {/* Card 3: Targeted Revenue */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm relative overflow-hidden">
          <div className="space-y-4 relative z-10">
            <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Target Kas Ideal Terkumpul</p>
            <div>
              <p className="text-3xl font-black font-mono text-slate-800">Rp {targetedRevenueValue.toLocaleString('id-ID')}</p>
              <p className="text-[11px] text-slate-500 mt-1">Estimasi pendapatan kotor 100% lunas</p>
            </div>
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
              <div 
                className="bg-emerald-600 h-full rounded-full transition-all"
                style={{ width: `${targetedRevenueValue > 0 ? (totalCollected / targetedRevenueValue) * 100 : 0}%` }}
              ></div>
            </div>
          </div>
        </div>

      </div>

      {/* Debtors List & Outstanding Ledger Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="font-extrabold text-[#064e3b] text-base">Ikhtisar Piutang Tunggakan Wali Murid</h3>
            <p className="text-xs text-slate-400 mt-0.5">Daftar siswa terhutang SPP untuk peninjauan administrasi</p>
          </div>
          <button
            type="button"
            onClick={printReceiptReport}
            className="bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-bold text-xs py-2 px-3 rounded-lg flex items-center space-x-1 transition-all cursor-pointer shadow-sm btn-print"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Cetak Saldo Piutang</span>
          </button>
        </div>

        <div className="w-full overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-[11px] font-bold uppercase tracking-wider border-b border-slate-100">
                <th className="py-3 px-5">NIS</th>
                <th className="py-3 px-4">Nama Siswa / Kelas</th>
                <th className="py-3 px-4">Nama Orang Tua</th>
                <th className="py-3 px-4">Bulan Menunggak</th>
                <th className="py-3 px-4 text-right">Piutang Terhutang</th>
                <th className="py-3 px-5 text-center">Rekomendasi Tindak Lanjut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {debtors.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400 text-xs">
                    Alhamdulillah! Tidak ada tunggakan SPP. Semua siswa {schoolProfile.name} berstatus lunas.
                  </td>
                </tr>
              ) : (
                debtors.map((debtor) => {
                  const debtAmount = debtor.outstandingMonths * monthlyFee;
                  const isSanksiTinggi = debtor.outstandingMonths >= 2;
                  
                  return (
                    <tr key={debtor.id} className="hover:bg-slate-50 text-xs md:text-sm">
                      <td className="py-3.5 px-5 font-mono text-xs font-semibold text-slate-500">
                        {debtor.id}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-slate-800">
                        <div>
                          {debtor.name}
                          <span className="block text-[10px] text-emerald-800 font-bold">
                            {debtor.grade}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">
                        {debtor.parentName}
                      </td>
                      <td className="py-3.5 px-4 font-mono font-bold text-red-600">
                        {debtor.outstandingMonths} Bulan
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-semibold text-slate-700">
                        Rp {debtAmount.toLocaleString('id-ID')}
                      </td>
                      <td className="py-3.5 px-5 text-center">
                        {isSanksiTinggi ? (
                          <span className="bg-rose-100 text-rose-800 font-bold text-[9px] uppercase px-2.5 py-0.5 rounded-full inline-flex items-center space-x-1">
                            <ShieldAlert className="w-3 h-3 text-rose-600" />
                            <span>Prioritas Hubungi</span>
                          </span>
                        ) : (
                          <span className="bg-amber-100 text-amber-800 font-bold text-[9px] uppercase px-2.5 py-0.5 rounded-full inline-flex items-center space-x-1">
                            <ShieldAlert className="w-3 h-3 text-amber-600" />
                            <span>Kirim Pengingat</span>
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Financial policy notice bar */}
      <div className="bg-amber-50 p-5 rounded-3xl border border-amber-200 text-xs text-amber-900 leading-relaxed space-y-2">
        <h4 className="font-extrabold flex items-center space-x-1.5 uppercase tracking-wide">
          <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
          <span>Informasi Koordinasi Administrasi SPP Wali Murid ({schoolProfile.name})</span>
        </h4>
        <p className="text-slate-705 text-slate-800">
          Untuk mendukung kelancaran administrasi lembaga pendidikan, bendahara disarankan menggunakan pendekatan kekeluargaan dan koordinasi yang proaktif. Manfaatkan fitur WhatsApp Gateway untuk mengirimkan bukti kuitansi digital instant langsung setelah pembayaran selesai diverifikasi.
        </p>
      </div>

    </div>
  );
}

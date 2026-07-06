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
  Printer,
  MessageCircle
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
      return acc + (curr.outstandingMonths * (curr.customSppFee || monthlyFee));
    }
    return acc;
  }, 0);

  const targetedRevenueValue = totalCollected + totalPendingOutstanding;

  // Additional fees metrics
  const totalOkpCollected = students.reduce((acc, curr) => acc + (curr.okpPaid || 0), 0);
  const totalDevCollected = students.reduce((acc, curr) => acc + (curr.developmentPaid || 0), 0);

  // Render list of active outstanding debtors (SPP, OKP, Dev)
  const unifiedDebtors = students.map(s => {
    // SPP Debt
    const sppDebt = s.sppStatus === 'Menunggak' ? s.outstandingMonths * (s.customSppFee || monthlyFee) : 0;
    
    // OKP Debt
    const isSD = s.grade.includes('Kelas 1') || s.grade.includes('Kelas 2') || s.grade.includes('Kelas 3') || s.grade.includes('Kelas 4') || s.grade.includes('Kelas 5') || s.grade.includes('Kelas 6');
    const okpTarif = isSD ? 500000 : 1250000;
    const okpDebt = Math.max(0, okpTarif - (s.okpPaid || 0));

    // Dev Debt
    const devTarget = s.developmentTarget || 2000000;
    const devDebt = Math.max(0, devTarget - (s.developmentPaid || 0));

    const totalDebt = sppDebt + okpDebt + devDebt;
    return { ...s, sppDebt, okpDebt, devDebt, totalDebt };
  }).filter(s => s.totalDebt > 0);

    const handleSendWAGroup = () => {
    let msg = `Assalamu'alaikum Warahmatullahi Wabarakatuh\n\nYang Terhormat Bapak/Ibu Wali Murid *${schoolProfile.name}*,\n\nKami mengingatkan bahwa ini adalah awal bulan. Mohon kesediaannya untuk menyelesaikan administrasi (SPP/OKP/Pengembangan) demi kelancaran kegiatan belajar mengajar bulan ini.\n\nBagi yang telah melunasi, kami ucapkan Jazakumullah Khairan Katsiran.\nBagi yang belum, dapat menghubungi Admin/TU.\n\nTerima kasih atas kerja sama Bapak/Ibu.\n\nWassalamu'alaikum Warahmatullahi Wabarakatuh\n\n-- Keuangan Sekolah`;
    const encoded = encodeURIComponent(msg);
    window.open(`https://wa.me/?text=${encoded}`, '_blank');
  };

const printReceiptReport = () => {
    window.print();
  };

  return (
    <div className="space-y-6 relative" id="financial_tab_content">
      
      {/* PRINT ONLY: Watermark & Kop Surat */}
      <div className="hidden print:block mb-8">
        {/* Kop Surat */}
        <div className="text-center border-b-2 border-slate-900 pb-4 mb-8 relative z-10">
          <h1 className="text-2xl font-black uppercase tracking-wider text-slate-900">SI Miftahussalam Kotayasa</h1>
          <p className="text-sm font-bold text-slate-700 mt-1">{schoolProfile.address}</p>
        </div>
        
        {/* Centered Watermark exactly 10% opacity, non-rotated */}
        <div className="fixed inset-0 flex items-center justify-center pointer-events-none z-0">
          {schoolProfile.watermarkImage ? (
            <img src={schoolProfile.watermarkImage} className="w-[500px] object-contain opacity-10" alt="watermark" />
          ) : (
            <div className="text-[120px] font-black uppercase tracking-widest text-slate-900 opacity-10 whitespace-nowrap text-center">
              {schoolProfile.watermarkText || 'MIFTAHUSSALAM'}
            </div>
          )}
        </div>
      </div>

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

      {/* Secondary Payments Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-emerald-50 p-6 rounded-3xl border border-emerald-100 shadow-sm relative overflow-hidden">
          <div className="space-y-2 relative z-10">
            <p className="text-[11px] text-emerald-600 font-extrabold uppercase tracking-wider">Total Kas OKP Terkumpul</p>
            <p className="text-2xl font-black font-mono text-emerald-900">Rp {totalOkpCollected.toLocaleString('id-ID')}</p>
            <p className="text-[10px] text-emerald-700 font-bold">Dana operasional tahunan yang sudah disetorkan wali murid</p>
          </div>
        </div>
        <div className="bg-amber-50 p-6 rounded-3xl border border-amber-100 shadow-sm relative overflow-hidden">
          <div className="space-y-2 relative z-10">
            <p className="text-[11px] text-amber-600 font-extrabold uppercase tracking-wider">Total Uang Pengembangan Terkumpul</p>
            <p className="text-2xl font-black font-mono text-amber-900">Rp {totalDevCollected.toLocaleString('id-ID')}</p>
            <p className="text-[10px] text-amber-700 font-bold">Dana bangunan / pengembangan berkelanjutan yang sudah masuk</p>
          </div>
        </div>
      </div>

      {/* Unified Transaction History Ledger */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="font-extrabold text-slate-800 text-base">Riwayat Uang Masuk (Log Transaksi)</h3>
            <p className="text-xs text-slate-400 mt-0.5">Mencatat semua pembayaran masuk dari SPP, OKP, dan Uang Pengembangan</p>
          </div>
        </div>
        <div className="w-full overflow-x-auto max-h-80 overflow-y-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-[11px] font-bold uppercase tracking-wider border-b border-slate-100">
                <th className="py-3 px-5 sticky top-0 bg-slate-50">Tanggal Input</th>
                <th className="py-3 px-4 sticky top-0 bg-slate-50">Keterangan / Siswa</th>
                <th className="py-3 px-4 sticky top-0 bg-slate-50 text-right">Nominal Masuk</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paymentHistory.length === 0 ? (
                <tr>
                  <td colSpan={3} className="py-12 text-center text-slate-400 text-xs">
                    Belum ada catatan transaksi uang masuk.
                  </td>
                </tr>
              ) : (
                paymentHistory.map((trx, idx) => (
                  <tr key={idx} className="hover:bg-slate-50 text-xs md:text-sm transition-colors">
                    <td className="py-3.5 px-5 font-mono text-xs text-slate-500">
                      {trx.date}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-800">
                      {trx.studentName}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-emerald-600">
                      + Rp {trx.amount.toLocaleString('id-ID')}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Rekapitulasi Pembayaran Per Siswa */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden mb-6">
        <div className="p-5 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="font-extrabold text-indigo-900 text-base">Rekapitulasi Pembayaran Siswa</h3>
            <p className="text-xs text-slate-400 mt-0.5">Laporan rekap masuk (SPP, OKP, Pengembangan) per siswa</p>
          </div>
          <button
            type="button"
            onClick={printReceiptReport}
            className="bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 font-bold text-xs py-2 px-3 rounded-lg flex items-center space-x-1 transition-all cursor-pointer shadow-sm no-print"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Cetak Rekap</span>
          </button>
        </div>
        <div className="w-full overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-[11px] font-bold uppercase tracking-wider border-b border-slate-100">
                <th className="py-3 px-5">NIS / Nama Siswa</th>
                <th className="py-3 px-4 text-right">SPP (Masuk)</th>
                <th className="py-3 px-4 text-right">OKP (Masuk)</th>
                <th className="py-3 px-4 text-right">Pengembangan (Masuk)</th>
                <th className="py-3 px-5 text-right text-emerald-700">Total Masuk</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {students.map((student) => {
                const sppPaid = (student.paymentHistory?.length || 0) * (student.customSppFee || monthlyFee) + Object.keys(student.monthlyPayments || {}).length * (student.customSppFee || monthlyFee);
                const okpPaid = student.okpPaid || 0;
                const devPaid = student.developmentPaid || 0;
                const totalPaid = sppPaid + okpPaid + devPaid;
                
                return (
                  <tr key={student.id} className="hover:bg-slate-50 text-xs transition-colors">
                    <td className="py-3.5 px-5">
                      <div className="font-bold text-slate-800">{student.name}</div>
                      <div className="text-[10px] text-slate-500 font-mono mt-0.5">{student.id} • {student.grade}</div>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-medium text-slate-600">Rp {sppPaid.toLocaleString('id-ID')}</td>
                    <td className="py-3.5 px-4 text-right font-mono font-medium text-slate-600">Rp {okpPaid.toLocaleString('id-ID')}</td>
                    <td className="py-3.5 px-4 text-right font-mono font-medium text-slate-600">Rp {devPaid.toLocaleString('id-ID')}</td>
                    <td className="py-3.5 px-5 text-right font-mono font-bold text-emerald-600">Rp {totalPaid.toLocaleString('id-ID')}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Debtors List & Outstanding Ledger Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="font-extrabold text-[#064e3b] text-base">Ikhtisar Piutang Tunggakan Wali Murid</h3>
            <p className="text-xs text-slate-400 mt-0.5">Daftar siswa terhutang SPP untuk peninjauan administrasi</p>
          </div>
          <div className="flex gap-2 btn-print no-print">
          <button
            type="button"
            onClick={handleSendWAGroup}
            className="bg-[#25D366] hover:bg-[#1ebd5b] text-white font-bold text-xs py-2 px-3 rounded-lg flex items-center space-x-1.5 transition-all cursor-pointer shadow-sm"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>Kirim Pengingat Grup WA</span>
          </button>
          <button
            type="button"
            onClick={printReceiptReport}
            className="bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-bold text-xs py-2 px-3 rounded-lg flex items-center space-x-1 transition-all cursor-pointer shadow-sm"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Cetak Saldo Piutang</span>
          </button>
          </div>
        </div>

        <div className="w-full overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-[11px] font-bold uppercase tracking-wider border-b border-slate-100">
                <th className="py-3 px-5">NIS</th>
                <th className="py-3 px-4">Nama Siswa / Kelas</th>
                <th className="py-3 px-4">Rincian Tunggakan</th>
                <th className="py-3 px-4 text-right">Total Piutang</th>
                <th className="py-3 px-5 text-center">Tindak Lanjut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {unifiedDebtors.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-400 text-xs">
                    Alhamdulillah! Tidak ada tunggakan Administrasi (SPP, OKP, Dev). Semua lunas.
                  </td>
                </tr>
              ) : (
                unifiedDebtors.map((debtor) => {
                  const isSanksiTinggi = debtor.totalDebt >= 1000000;
                  
                  return (
                    <tr key={debtor.id} className="hover:bg-slate-50 text-xs md:text-sm">
                      <td className="py-3.5 px-5 font-mono text-xs font-semibold text-slate-500">
                        {debtor.id}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-slate-800">
                        <div>
                          {debtor.name}
                          <span className="block text-[10px] text-emerald-800 font-bold">
                            {debtor.grade} - {debtor.parentName}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="space-y-0.5 text-[10px] font-bold text-slate-600">
                          {debtor.sppDebt > 0 && <p className="text-red-500">SPP: Rp {debtor.sppDebt.toLocaleString('id-ID')} ({debtor.outstandingMonths} bln)</p>}
                          {debtor.okpDebt > 0 && <p className="text-indigo-500">OKP: Rp {debtor.okpDebt.toLocaleString('id-ID')}</p>}
                          {debtor.devDebt > 0 && <p className="text-amber-600">Dev: Rp {debtor.devDebt.toLocaleString('id-ID')}</p>}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-black text-rose-600">
                        Rp {debtor.totalDebt.toLocaleString('id-ID')}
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

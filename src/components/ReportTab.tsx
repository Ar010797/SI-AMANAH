import React, { useState } from 'react';
import { 
  FileSpreadsheet, 
  Calendar,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { Student, SchoolProfile, calculateOkpTarget, calculateOkpYearlyRate } from '../types';

interface ReportTabProps {
  students: Student[];
  schoolProfile: SchoolProfile;
}

export default function ReportTab({ students, schoolProfile }: ReportTabProps) {
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [selectedRecapMonth, setSelectedRecapMonth] = useState('Mei 2026');

  const getAllPaymentMonths = () => {
    const monthsSet = new Set<string>();
    monthsSet.add('Mei 2026');
    students.forEach(s => {
      if (s.paymentHistory) {
        s.paymentHistory.forEach(m => {
          if (m && m.trim()) {
            monthsSet.add(m.trim());
          }
        });
      }
    });
    return Array.from(monthsSet).sort((a, b) => b.localeCompare(a));
  };

  const handleDownloadRecap = () => {
    const fee = schoolProfile.sppFee;
    
    let totalLunasCount = 0;
    let totalMenunggakCount = 0;
    let totalDanaMasukSPP = 0;
    let totalDanaMasukOKP = 0;
    let totalDanaMasukPengembangan = 0;
    let totalTunggakanSPP = 0;

    const dataRows = students.map((s, index) => {
      const activeFee = s.customSppFee || fee;
      const isPaid = s.paymentHistory?.includes(selectedRecapMonth);
      
      let paidAmountSPP = 0;
      let billAmountSPP = 0;
      
      if (isPaid) {
        paidAmountSPP = s.monthlyPayments?.[selectedRecapMonth] !== undefined 
          ? s.monthlyPayments[selectedRecapMonth] 
          : activeFee;
        totalLunasCount++;
        totalDanaMasukSPP += paidAmountSPP;
      } else {
        billAmountSPP = activeFee;
        totalMenunggakCount++;
        totalTunggakanSPP += billAmountSPP;
      }

      const okp = s.okpPaid || 0;
      const pengembangan = s.developmentPaid || 0;
      
      totalDanaMasukOKP += okp;
      totalDanaMasukPengembangan += pengembangan;
      
      const totalSemua = paidAmountSPP + okp + pengembangan;

      return [
        index + 1,
        s.id,
        s.name,
        s.grade,
        activeFee,
        isPaid ? 'LUNAS (TERVERIFIKASI)' : 'BELUM BAYAR',
        paidAmountSPP,
        billAmountSPP,
        okp,
        pengembangan,
        totalSemua,
        s.parentName,
        s.parentPhone
      ];
    });

    const totalSemuaDana = totalDanaMasukSPP + totalDanaMasukOKP + totalDanaMasukPengembangan;

    const sheetData = [
      [`LAPORAN REKAPITULASI PELURUSAN ADMINISTRASI - ${schoolProfile.name.toUpperCase()}`],
      [`Bulan Tagihan SPP: ${selectedRecapMonth}`],
      [`Alamat Sekolah: ${schoolProfile.address}`],
      [`Kepala Sekolah: ${schoolProfile.kepsek} ${schoolProfile.nip ? `(NIP: ${schoolProfile.nip})` : ''}`],
      [`Diunduh Secara Otentik Pada: ${new Date().toLocaleString('id-ID')} WIB`],
      [],
      ['RINGKASAN LAPORAN (SPP):', '', '', '', 'RINGKASAN LAPORAN (OKP & PENGEMBANGAN):'],
      [`Siswa Lunas SPP: ${totalLunasCount} Orang`, '', '', '', `Total Dana OKP Terkumpul: Rp ${totalDanaMasukOKP.toLocaleString('id-ID')}`],
      [`Siswa Menunggak SPP: ${totalMenunggakCount} Orang`, '', '', '', `Total Dana Pengembangan Terkumpul: Rp ${totalDanaMasukPengembangan.toLocaleString('id-ID')}`],
      [`Total Setoran SPP Bulan Ini: Rp ${totalDanaMasukSPP.toLocaleString('id-ID')}`, '', '', '', `TOTAL KESELURUHAN DANA (SPP + OKP + Dev): Rp ${totalSemuaDana.toLocaleString('id-ID')}`],
      [`Sisa Target Tunggakan SPP: Rp ${totalTunggakanSPP.toLocaleString('id-ID')}`],
      [],
      [
        'No',
        'NIS / ID',
        'Nama Siswa',
        'Tingkat Kelas',
        'Saran Nominal SPP',
        'Status SPP',
        'Setoran SPP (Rp)',
        'Sisa Tagihan SPP (Rp)',
        'OKP Terbayar (Rp)',
        'Pengembangan Terbayar (Rp)',
        'Total Semua Setoran (Rp)',
        'Nama Orang Tua / Wali',
        'No WhatsApp'
      ],
      ...dataRows
    ];

    const worksheet = XLSX.utils.aoa_to_sheet(sheetData);
    
    // Add merges for titles
    worksheet['!merges'] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: 12 } },
      { s: { r: 1, c: 0 }, e: { r: 1, c: 12 } },
      { s: { r: 2, c: 0 }, e: { r: 2, c: 12 } },
      { s: { r: 3, c: 0 }, e: { r: 3, c: 12 } },
      { s: { r: 4, c: 0 }, e: { r: 4, c: 12 } },
      { s: { r: 6, c: 0 }, e: { r: 6, c: 3 } },
      { s: { r: 6, c: 4 }, e: { r: 6, c: 7 } },
      { s: { r: 7, c: 0 }, e: { r: 7, c: 3 } },
      { s: { r: 7, c: 4 }, e: { r: 7, c: 7 } },
      { s: { r: 8, c: 0 }, e: { r: 8, c: 3 } },
      { s: { r: 8, c: 4 }, e: { r: 8, c: 7 } },
      { s: { r: 9, c: 0 }, e: { r: 9, c: 3 } },
      { s: { r: 9, c: 4 }, e: { r: 9, c: 7 } },
      { s: { r: 10, c: 0 }, e: { r: 10, c: 3 } }
    ];

    worksheet['!cols'] = [
      { wch: 5 }, { wch: 15 }, { wch: 25 }, { wch: 15 }, 
      { wch: 18 }, { wch: 20 }, { wch: 18 }, { wch: 20 }, 
      { wch: 18 }, { wch: 25 }, { wch: 25 }, { wch: 25 }, { wch: 18 }
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Laporan Atasan');
    XLSX.writeFile(workbook, `Laporan_Rekap_Administrasi_${selectedRecapMonth.replace(' ', '_')}_${schoolProfile.name.split(' ').join('_')}.xlsx`);
    
    setSuccessMsg(`Alhamdulillah! Laporan rekapitulasi administrasi bulan ${selectedRecapMonth} beserta rincian OKP & Pengembangan berhasil diekspor.`);
    setTimeout(() => setSuccessMsg(''), 5000);
  };

  const handleExportDataSiswa = () => {
    let totalPiutangSPP = 0;
    let totalPiutangOKP = 0;
    let totalPiutangPengembangan = 0;
    let totalKeseluruhanPiutang = 0;

    const dataRows = students.map((s, index) => {
      const activeSppFee = s.customSppFee || schoolProfile.sppFee;
      const tunggakanSPP = s.outstandingMonths * activeSppFee;
      
      const okpTarget = calculateOkpTarget(s.grade);
      const okpRate = calculateOkpYearlyRate(s.grade);
      const okpPaid = s.okpPaid || 0;
      const tunggakanOKP = Math.max(0, okpTarget - okpPaid);

      const devTarget = s.developmentTarget || 2000000;
      const devPaid = s.developmentPaid || 0;
      const tunggakanDev = Math.max(0, devTarget - devPaid);

      const totalHutangSiswa = tunggakanSPP + tunggakanOKP + tunggakanDev;

      totalPiutangSPP += tunggakanSPP;
      totalPiutangOKP += tunggakanOKP;
      totalPiutangPengembangan += tunggakanDev;
      totalKeseluruhanPiutang += totalHutangSiswa;

      return [
        index + 1,
        s.id,
        s.name,
        s.grade,
        s.parentName,
        s.parentPhone,
        s.outstandingMonths,
        tunggakanSPP,
        okpPaid,
        tunggakanOKP,
        Math.ceil(tunggakanOKP / (okpRate || 1)),
        devPaid,
        tunggakanDev,
        totalHutangSiswa
      ];
    });

    const sheetData = [
      [`LAPORAN KESELURUHAN PIUTANG & ADMINISTRASI - ${schoolProfile.name.toUpperCase()}`],
      [`Diunduh Pada: ${new Date().toLocaleString('id-ID')} WIB`],
      [],
      ['RINGKASAN TOTAL PIUTANG / HUTANG:'],
      [`Total Piutang SPP Keseluruhan: Rp ${totalPiutangSPP.toLocaleString('id-ID')}`],
      [`Total Sisa Hutang OKP Keseluruhan: Rp ${totalPiutangOKP.toLocaleString('id-ID')}`],
      [`Total Sisa Hutang Pengembangan Keseluruhan: Rp ${totalPiutangPengembangan.toLocaleString('id-ID')}`],
      [`GRAND TOTAL PIUTANG SEKOLAH: Rp ${totalKeseluruhanPiutang.toLocaleString('id-ID')}`],
      [],
      [
        'No',
        'NIS / ID',
        'Nama Siswa',
        'Tingkat Kelas',
        'Nama Orang Tua / Wali',
        'No WhatsApp Wali',
        'Tunggakan SPP (Bulan)',
        'Total Tunggakan SPP (Rp)',
        'OKP Terbayar (Rp)',
        'Sisa Hutang OKP (Rp)',
        'Tunggakan OKP (Berapa Tahun)',
        'Pengembangan Terbayar (Rp)',
        'Sisa Hutang Pengembangan (Rp)',
        'Total Keseluruhan Piutang Siswa (Rp)'
      ],
      ...dataRows
    ];

    const worksheet = XLSX.utils.aoa_to_sheet(sheetData);
    
    worksheet['!merges'] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: 13 } },
      { s: { r: 1, c: 0 }, e: { r: 1, c: 13 } },
      { s: { r: 3, c: 0 }, e: { r: 3, c: 13 } },
      { s: { r: 4, c: 0 }, e: { r: 4, c: 13 } },
      { s: { r: 5, c: 0 }, e: { r: 5, c: 13 } },
      { s: { r: 6, c: 0 }, e: { r: 6, c: 13 } },
      { s: { r: 7, c: 0 }, e: { r: 7, c: 13 } }
    ];

    worksheet['!cols'] = [
      { wch: 5 }, { wch: 15 }, { wch: 25 }, { wch: 15 }, 
      { wch: 25 }, { wch: 18 }, { wch: 20 }, { wch: 22 }, 
      { wch: 20 }, { wch: 20 }, { wch: 25 }, { wch: 25 }, { wch: 25 }, { wch: 30 }
    ];

    const workbook = XLSX.utils.book_new();
    const rawSheetName = `Piutang ${schoolProfile.name || 'Siswa'}`;
    const safeSheetName = rawSheetName.slice(0, 31);
    XLSX.utils.book_append_sheet(workbook, worksheet, safeSheetName);
    
    XLSX.writeFile(workbook, `Laporan_Piutang_Siswa_${(schoolProfile.name || 'Siswa').split(' ').join('_')}.xlsx`);
    
    setSuccessMsg('Alhamdulillah! Laporan Piutang & Keseluruhan data siswa berhasil diekspor dengan rapi.');
    setTimeout(() => setSuccessMsg(''), 5000);
  };

  return (
    <div className="space-y-6 animate-[fadeIn_0.4s_ease]">
      {/* Tab Header */}
      <div className="bg-gradient-to-r from-emerald-800 to-teal-700 rounded-3xl p-6 md:p-8 text-white shadow-lg relative overflow-hidden">
        <div className="relative z-10 max-w-2xl space-y-2">
          <div className="inline-flex items-center space-x-2 bg-emerald-900/40 backdrop-blur px-3 py-1 rounded-full text-xs font-semibold text-amber-300 border border-emerald-500/20">
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Laporan Eksekutif</span>
          </div>
          <h2 className="text-xl md:text-3xl font-black mt-2 tracking-tight">
            Download Laporan Administrasi
          </h2>
          <p className="text-xs md:text-sm text-emerald-100/90 leading-relaxed font-medium">
            Unduh rekapitulasi pembayaran bulanan dan laporan tunggakan siswa dalam bentuk Excel untuk diserahkan kepada pimpinan sekolah/atasan.
          </p>
        </div>
      </div>

      {successMsg && (
        <div className="bg-emerald-50 border-2 border-emerald-200 rounded-2xl p-4 text-xs font-semibold text-emerald-800 flex items-center space-x-3 shadow-sm">
          <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-4 text-xs font-semibold text-red-800 flex items-center space-x-3 shadow-sm">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Monthly Reporting / Deposit Recap card for superiors */}
      <div className="bg-amber-50/50 border border-amber-200/80 p-6 rounded-3xl space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="space-y-1">
            <h4 className="font-extrabold text-slate-800 text-sm tracking-wide flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-[#d97706]" />
              <span>Ekspor Rekap Setoran Bulanan (Setoran ke Atasan)</span>
            </h4>
            <p className="text-xs text-slate-500">
              Menyusun dan mengekspor rincian setoran SPP lunas, nominal masuk, serta daftar tunggakan pada bulan tertentu.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <select
              id="recap_month_selector"
              value={selectedRecapMonth}
              onChange={(e) => setSelectedRecapMonth(e.target.value)}
              className="text-xs font-bold text-slate-800 bg-white border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-amber-500 cursor-pointer"
            >
              {getAllPaymentMonths().map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleDownloadRecap}
              id="btn_download_monthly_recap"
              className="bg-[#064e40] hover:bg-emerald-800 text-white text-xs font-extrabold py-2.5 px-4 rounded-xl transition-all cursor-pointer flex items-center justify-center space-x-1.5 shadow-md shadow-emerald-50 shrink-0 border border-emerald-600"
            >
              <FileSpreadsheet className="w-4 h-4 text-amber-400" />
              <span>Unduh Rekap {selectedRecapMonth}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Export active inventory tool */}
      <div className="bg-rose-50/50 border border-rose-200/80 p-6 rounded-3xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h4 className="font-extrabold text-slate-800 text-sm tracking-wide flex items-center gap-1.5">
            <AlertCircle className="w-4 h-4 text-rose-600" />
            <span>Cetak Laporan Piutang & Keseluruhan Data</span>
          </h4>
          <p className="text-xs text-slate-500">
            Unduh rekapitulasi tunggakan SPP, sisa hutang OKP, dan sisa hutang uang pengembangan seluruh murid untuk pelacakan piutang.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportDataSiswa}
          id="btn_export_active_database"
          className="bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold py-2.5 px-4 rounded-xl transition-all cursor-pointer flex items-center justify-center space-x-1.5 shrink-0 shadow-md border border-rose-500"
        >
          <FileSpreadsheet className="w-4 h-4 text-white" />
          <span>Download Laporan Piutang</span>
        </button>
      </div>
    </div>
  );
}

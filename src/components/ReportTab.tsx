import React, { useState, useMemo } from 'react';
import { 
  FileSpreadsheet, 
  Calendar,
  CheckCircle,
  AlertCircle,
  Printer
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

  
  const recapData = useMemo(() => {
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

      return {
        index: index + 1,
        id: s.id,
        name: s.name,
        grade: s.grade,
        activeFee,
        statusLabel: isPaid ? 'LUNAS (TERVERIFIKASI)' : 'BELUM BAYAR',
        paidAmountSPP,
        okp,
        pengembangan,
        totalSemua,
        billAmountSPP,
        parentName: s.parentName,
        parentPhone: s.parentPhone
      };
    });

    return {
      totalLunasCount,
      totalMenunggakCount,
      totalDanaMasukSPP,
      totalDanaMasukOKP,
      totalDanaMasukPengembangan,
      totalTunggakanSPP,
      dataRows
    };
  }, [students, selectedRecapMonth, schoolProfile.sppFee]);

  const handleDownloadRecap = () => {
    const {
      totalLunasCount,
      totalMenunggakCount,
      totalDanaMasukSPP,
      totalTunggakanSPP,
      totalDanaMasukOKP,
      totalDanaMasukPengembangan,
      dataRows
    } = recapData;
    
    const sheetDataRows = dataRows.map(r => [
      r.index, r.id, r.name, r.grade, r.activeFee, r.statusLabel, r.paidAmountSPP, r.billAmountSPP, r.okp, r.pengembangan, r.totalSemua, r.parentName, r.parentPhone
    ]);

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
      ...sheetDataRows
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

    const handlePrintPDF = () => {
    window.print();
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
              <span>Unduh Rekap</span>
            </button>
            <button
              type="button"
              onClick={handlePrintPDF}
              className="bg-white hover:bg-slate-50 text-slate-700 text-xs font-extrabold py-2.5 px-4 rounded-xl transition-all cursor-pointer flex items-center justify-center space-x-1.5 shadow-sm shrink-0 border border-slate-200"
            >
              <Printer className="w-4 h-4 text-slate-500" />
              <span>Cetak PDF</span>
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

      {/* Printable Area (Hidden on Screen, Visible on Print) */}
      <div className="hidden print:block absolute inset-0 bg-white z-[9999] p-8 text-black" style={{ minHeight: '100vh' }}>
        <style>
          {`
            @media print {
              body * {
                visibility: hidden;
              }
              .print-container, .print-container * {
                visibility: visible;
              }
              .print-container {
                position: absolute;
                left: 0;
                top: 0;
                width: 100%;
              }
              .no-print {
                display: none !important;
              }
            }
          `}
        </style>
        <div className="print-container space-y-6 max-w-4xl mx-auto font-sans">
          {/* Header */}
          <div className="text-center border-b-2 border-slate-800 pb-4 mb-6">
            <h1 className="text-2xl font-black uppercase tracking-widest">{schoolProfile.name}</h1>
            <p className="text-sm text-slate-600">{schoolProfile.address}</p>
            <p className="text-sm text-slate-600">Telp: {schoolProfile.phone}</p>
            <h2 className="text-lg font-bold mt-4 bg-slate-100 py-1 inline-block px-4 rounded-full border border-slate-300">
              REKAPITULASI PEMBAYARAN SPP - BULAN {selectedRecapMonth.toUpperCase()}
            </h2>
          </div>
          
          {/* Summary stats */}
          <div className="grid grid-cols-2 gap-4 mb-6 border border-slate-200 p-4 rounded-xl bg-slate-50">
            <div>
              <p className="text-xs font-bold text-slate-500">Total Siswa Lunas (Bulan Ini): <span className="text-emerald-700 text-sm">{recapData.totalLunasCount} Siswa</span></p>
              <p className="text-xs font-bold text-slate-500">Total Siswa Menunggak: <span className="text-rose-700 text-sm">{recapData.totalMenunggakCount} Siswa</span></p>
            </div>
            <div className="text-right">
              <p className="text-xs font-bold text-slate-500">Total Dana Masuk SPP: <span className="text-slate-800 text-sm">Rp {recapData.totalDanaMasukSPP.toLocaleString('id-ID')}</span></p>
              <p className="text-xs font-bold text-slate-500">Total Tunggakan SPP: <span className="text-rose-700 text-sm">Rp {recapData.totalTunggakanSPP.toLocaleString('id-ID')}</span></p>
            </div>
          </div>

          {/* Table */}
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100 border-y-2 border-slate-800 font-bold">
                <th className="py-2 px-2">No</th>
                <th className="py-2 px-2">NIS</th>
                <th className="py-2 px-2">Nama Siswa</th>
                <th className="py-2 px-2">Kelas</th>
                <th className="py-2 px-2 text-right">Tarif (Rp)</th>
                <th className="py-2 px-2">Status</th>
                <th className="py-2 px-2 text-right">Masuk (Rp)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {recapData.dataRows.map((r) => (
                <tr key={r.id}>
                  <td className="py-2 px-2">{r.index}</td>
                  <td className="py-2 px-2 font-mono">{r.id}</td>
                  <td className="py-2 px-2 font-semibold">{r.name}</td>
                  <td className="py-2 px-2">{r.grade}</td>
                  <td className="py-2 px-2 text-right">{r.activeFee.toLocaleString('id-ID')}</td>
                  <td className="py-2 px-2 font-bold">
                    <span className={r.statusLabel.includes('LUNAS') ? 'text-emerald-700' : 'text-rose-700'}>
                      {r.statusLabel}
                    </span>
                  </td>
                  <td className="py-2 px-2 text-right font-mono font-bold text-slate-700">
                    {r.paidAmountSPP.toLocaleString('id-ID')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {/* Footer Signature */}
          <div className="mt-12 flex justify-end">
            <div className="text-center w-48">
              <p className="text-xs mb-16">Mengetahui,<br/>Bendahara {schoolProfile.name}</p>
              <p className="text-sm font-bold border-b border-slate-400 pb-0.5">_______________________</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

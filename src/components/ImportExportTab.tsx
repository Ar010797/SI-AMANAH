/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState } from 'react';
import { 
  FileDown, 
  UploadCloud, 
  FileSpreadsheet, 
  CheckCircle, 
  AlertCircle, 
  HelpCircle,
  Calendar
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { Student, SchoolProfile } from '../types';

interface ImportExportTabProps {
  onImportSuccess: (importedStudents: Student[]) => void;
  students: Student[];
  schoolProfile: SchoolProfile;
}

export default function ImportExportTab({ onImportSuccess, students, schoolProfile }: ImportExportTabProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [selectedRecapMonth, setSelectedRecapMonth] = useState('Mei 2026');

  // Extract all unique months from students' payment histories
  const getAllPaymentMonths = () => {
    const monthsSet = new Set<string>();
    monthsSet.add('Mei 2026'); // default
    students.forEach(s => {
      if (s.paymentHistory) {
        s.paymentHistory.forEach(m => {
          if (m && m.trim()) {
            monthsSet.add(m.trim());
          }
        });
      }
    });
    return Array.from(monthsSet).sort((a, b) => {
      // Custom order based on month name if possible, or simple sorting
      return b.localeCompare(a); 
    });
  };

  // Monthly Recap Export for setoran ke atasan
  const handleDownloadRecap = () => {
    const fee = schoolProfile.sppFee;
    
    // Summary counters
    let totalLunasCount = 0;
    let totalMenunggakCount = 0;
    let totalDanaMasuk = 0;
    let totalTunggakan = 0;

    const dataRows = students.map((s, index) => {
      const activeFee = s.customSppFee || fee;
      
      // Determine if they paid for this month
      const isPaid = s.paymentHistory?.includes(selectedRecapMonth);
      let paidAmount = 0;
      let billAmount = 0;
      
      if (isPaid) {
        paidAmount = s.monthlyPayments?.[selectedRecapMonth] !== undefined 
          ? s.monthlyPayments[selectedRecapMonth] 
          : activeFee;
        totalLunasCount++;
        totalDanaMasuk += paidAmount;
      } else {
        billAmount = activeFee;
        totalMenunggakCount++;
        totalTunggakan += billAmount;
      }

      return {
        'No': index + 1,
        'NIS / ID': s.id,
        'Nama Siswa': s.name,
        'Tingkat Kelas': s.grade,
        'Nominal SPP Perbulan': activeFee,
        'Status Pembayaran': isPaid ? 'LUNAS (TERVERIFIKASI)' : 'BELUM BAYAR (MENUNGGAK)',
        'Jumlah Setoran (Rp)': paidAmount,
        'Sisa Tagihan (Rp)': billAmount,
        'Nama Orang Tua / Wali': s.parentName,
        'No WhatsApp': s.parentPhone
      };
    });

    const workbook = XLSX.utils.book_new();

    // Custom headers with school metadata
    const sheetData = [
      { 'No': `LAPORAN REKAPITULASI PELURUSAN SPP - ${schoolProfile.name.toUpperCase()}` },
      { 'No': `Bulan Tagihan: ${selectedRecapMonth}` },
      { 'No': `Alamat Sekolah: ${schoolProfile.address}` },
      { 'No': `Kepala Sekolah: ${schoolProfile.kepsek} ${schoolProfile.nip ? `(NIP: ${schoolProfile.nip})` : ''}` },
      { 'No': `Diunduh Secara Otentik Pada: ${new Date().toLocaleString('id-ID')} WIB` },
      { 'No': '' }, // Spacer row
      { 
        'No': 'RINGKASAN LAPORAN:', 
        'NIS / ID': `Siswa Lunas: ${totalLunasCount} Orang`, 
        'Nama Siswa': `Siswa Menunggak: ${totalMenunggakCount} Orang`,
        'Tingkat Kelas': `Total Dana Setoran Masuk: Rp ${totalDanaMasuk.toLocaleString('id-ID')}`,
        'Nominal SPP Perbulan': `Sisa Target Tunggakan: Rp ${totalTunggakan.toLocaleString('id-ID')}`,
      },
      { 'No': '' }, // Spacer row
      {
        'No': 'No',
        'NIS / ID': 'NIS / ID',
        'Nama Siswa': 'Nama Siswa',
        'Tingkat Kelas': 'Tingkat Kelas',
        'Nominal SPP Perbulan': 'Saran Nominal SPP Perbulan',
        'Status Pembayaran': 'Status Pembayaran',
        'Jumlah Setoran (Rp)': 'Jumlah Setoran (Rp)',
        'Sisa Tagihan (Rp)': 'Sisa Tagihan (Rp)',
        'Nama Orang Tua / Wali': 'Nama Orang Tua / Wali',
        'No WhatsApp': 'No WhatsApp'
      },
      ...dataRows.map(row => ({
        'No': String(row.No),
        'NIS / ID': String(row['NIS / ID']),
        'Nama Siswa': row['Nama Siswa'],
        'Tingkat Kelas': row['Tingkat Kelas'],
        'Nominal SPP Perbulan': row['Nominal SPP Perbulan'],
        'Status Pembayaran': row['Status Pembayaran'],
        'Jumlah Setoran (Rp)': row['Jumlah Setoran (Rp)'],
        'Sisa Tagihan (Rp)': row['Sisa Tagihan (Rp)'],
        'Nama Orang Tua / Wali': row['Nama Orang Tua / Wali'],
        'No WhatsApp': row['No WhatsApp']
      }))
    ];

    const worksheet = XLSX.utils.json_to_sheet(sheetData, { skipHeader: true });

    // Format column widths beautifully
    worksheet['!cols'] = [
      { wch: 8 }, { wch: 15 }, { wch: 25 }, { wch: 15 }, 
      { wch: 25 }, { wch: 25 }, { wch: 22 }, { wch: 22 }, 
      { wch: 25 }, { wch: 18 }
    ];

    XLSX.utils.book_append_sheet(workbook, worksheet, 'Laporan Atasan');
    XLSX.writeFile(workbook, `Laporan_Rekap_SPP_${selectedRecapMonth.replace(' ', '_')}_${schoolProfile.name.split(' ').join('_')}.xlsx`);

    setSuccessMsg(`Alhamdulillah! Laporan rekapitulasi SPP bulan ${selectedRecapMonth} berhasil diekspor untuk atasan.`);
    setTimeout(() => setSuccessMsg(''), 5000);
  };

  // Download template Excel with standard columns
  const handleDownloadTemplate = () => {
    const templateData = [
      {
        'NIS (Unik)': '3001',
        'Nama Lengkap': 'Faris Al-Mujahid',
        'Tingkat Kelas': 'Kelas 7',
        'Jenis Kelamin': 'Laki-laki',
        'Nama Wali': 'M. Subhan',
        'No WhatsApp Wali (08...)': '081299998888',
        'Status Kepatuhan SPP': 'Lunas',
        'Jumlah Bulan Menunggak (0 jika lunas)': 0,
        'Nominal SPP Perbulan': 250000
      },
      {
        'NIS (Unik)': '3002',
        'Nama Lengkap': 'Husna Syarifah',
        'Tingkat Kelas': 'Kelas 8',
        'Jenis Kelamin': 'Perempuan',
        'Nama Wali': 'Asep Solihin',
        'No WhatsApp Wali (08...)': '085733334444',
        'Status Kepatuhan SPP': 'Menunggak',
        'Jumlah Bulan Menunggak (0 jika lunas)': 2,
        'Nominal SPP Perbulan': 200000
      }
    ];

    const worksheet = XLSX.utils.json_to_sheet(templateData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Template Siswa');
    
    // Auto-fit column widths
    const max_widths = [
      { wch: 12 }, { wch: 25 }, { wch: 15 }, { wch: 15 }, 
      { wch: 20 }, { wch: 25 }, { wch: 22 }, { wch: 35 }, { wch: 25 }
    ];
    worksheet['!cols'] = max_widths;

    XLSX.writeFile(workbook, 'Template_Siswa_SI_AMANAH.xlsx');
    setSuccessMsg('Alhamdulillah! Template Excel berhasil diunduh dengan kolom Nominal SPP Perbulan. Silakan isi data siswa baru.');
    setTimeout(() => setSuccessMsg(''), 5000);
  };

  // Export current active students state to Excel
  const handleExportDataSiswa = () => {
    const exportData = students.map((s, index) => {
      const activeSppFee = s.customSppFee || schoolProfile.sppFee;
      return {
        'No': index + 1,
        'NIS / ID': s.id,
        'Nama Siswa': s.name,
        'Tingkat Kelas': s.grade,
        'Jenis Kelamin': s.gender,
        'Nama Orang Tua / Wali': s.parentName,
        'No WhatsApp Wali': s.parentPhone,
        'Nominal SPP Perbulan': activeSppFee,
        'Status SPP': s.sppStatus,
        'Durasi Tunggakan (Bulan)': s.outstandingMonths,
        'Potensi Tagihan': s.sppStatus === 'Menunggak' ? `Rp ${(s.outstandingMonths * activeSppFee).toLocaleString('id-ID')}` : 'Rp 0'
      };
    });

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    const rawSheetName = `SI-AMANAH ${schoolProfile.name || 'Siswa'}`;
    const safeSheetName = rawSheetName.slice(0, 31);
    XLSX.utils.book_append_sheet(workbook, worksheet, safeSheetName);
    XLSX.writeFile(workbook, `Data_Siswa_${(schoolProfile.name || 'Siswa').split(' ').join('_')}_SPP.xlsx`);
    
    setSuccessMsg('Alhamdulillah! Seluruh data siswa berhasil diekspor ke berkas excel.');
    setTimeout(() => setSuccessMsg(''), 5000);
  };

  // Parse excel file
  const handleImportFile = (file: File) => {
    if (!file) return;
    setErrorMsg('');
    setSuccessMsg('');

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        if (!data) throw new Error('Berkas kosong atau tidak dapat dibaca.');

        const workbook = XLSX.read(data, { type: 'binary' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        
        // Convert sheet columns to array of objects
        const rawRows = XLSX.utils.sheet_to_json(worksheet) as any[];

        if (rawRows.length === 0) {
          throw new Error('Alur pendaftaran Excel kosong, silakan isi minimal 1 siswa.');
        }

        // Validate structure and map to Student format
        const parsedStudents: Student[] = rawRows.map((row: any, index: number) => {
          const id = String(row['NIS (Unik)'] || row['NIS / ID'] || row['NIS'] || Math.floor(1000 + Math.random() * 8999));
          const name = String(row['Nama Lengkap'] || row['Nama Siswa'] || '').trim();
          const grade = String(row['Tingkat Kelas'] || 'Kelas 1').trim();
          const gender = row['Jenis Kelamin'] === 'Perempuan' ? 'Perempuan' : 'Laki-laki';
          const parentName = String(row['Nama Wali'] || row['Nama Orang Tua / Wali'] || 'Wali Siswa').trim();
          const parentPhone = String(row['No WhatsApp Wali (08...)'] || row['No WhatsApp Wali'] || '0812').trim();
          const rawStatus = String(row['Status Kepatuhan SPP'] || row['Status SPP'] || 'Lunas').trim();
          const sppStatus = (rawStatus.toLowerCase() === 'kurang' || rawStatus.toLowerCase() === 'menunggak') ? 'Menunggak' : 'Lunas';
          
          let outstandingMonths = Number(row['Jumlah Bulan Menunggak (0 jika lunas)'] || row['Durasi Tunggakan (Bulan)'] || 0);
          if (isNaN(outstandingMonths)) {
            outstandingMonths = sppStatus === 'Menunggak' ? 1 : 0;
          }

          // Parse Custom SPP fee if defined
          let customSppFee: number | undefined = undefined;
          const rawCustomFee = row['Nominal SPP Perbulan'] || row['Nominal SPP'] || row['Tanggungan SPP'] || row['Unit SPP'];
          if (rawCustomFee !== undefined && rawCustomFee !== null && rawCustomFee !== '') {
            const parsedFee = Number(String(rawCustomFee).replace(/[^0-9]/g, ''));
            if (!isNaN(parsedFee) && parsedFee > 0) {
              customSppFee = parsedFee;
            }
          }

          if (!name) {
            throw new Error(`Baris ke-${index + 1} tidak memiliki Nama Siswa.`);
          }

          return {
            id,
            name,
            grade,
            gender,
            parentName,
            parentPhone,
            sppStatus,
            outstandingMonths: sppStatus === 'Lunas' ? 0 : outstandingMonths,
            paymentHistory: sppStatus === 'Lunas' ? ['Mei 2026'] : [],
            customSppFee
          };
        });

        // Callback on successful import
        onImportSuccess(parsedStudents);
        setSuccessMsg(`Alhamdulillah! Berhasil mengimpor ${parsedStudents.length} siswa secara massal ke cloud.`);
      } catch (err: any) {
        setErrorMsg(`Format berkas tidak sesuai: ${err.message || err}`);
      }
    };

    reader.onerror = () => {
      setErrorMsg('Gagal membaca dokumen berkas Excel.');
    };

    reader.readAsBinaryString(file);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleImportFile(files[0]);
    }
  };

  // Drag and drop event handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      handleImportFile(files[0]);
    }
  };

  return (
    <div className="space-y-6" id="import_export_tab_content">
      
      {/* Informative Header Banner */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm">
        <h2 className="text-xl font-extrabold text-slate-800 tracking-tight flex items-center space-x-2">
          <span>Integrasi Penyimpanan Excel (SheetJS & CDN)</span>
        </h2>
        <p className="text-xs text-slate-500 mt-1 max-w-2xl leading-relaxed">
          Unggah seluruh data sekolah {schoolProfile.name} secara seketika melalui XLSX. Formulir pendaftaran otomatis memigrasikan jenis kelamin, data wali murid, hingga masa tunggakan secara real-time.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Step 1: Download template */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm flex flex-col justify-between space-y-5">
          <div className="space-y-2">
            <span className="text-xs text-amber-500 font-bold bg-amber-50 border border-amber-200 py-1 px-2.5 rounded-full inline-block">
              Langkah 1
            </span>
            <h3 className="font-extrabold text-slate-800 text-base">Unduh Template Registrasi</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Silakan unduh dokumen biner prasetel di bawah ini terlebih dahulu agar penyusunan kolom data sesuai dengan parameter verifikator miftahussalam.
            </p>
          </div>

          <div className="bg-slate-50 p-4 rounded-2xl space-y-2 text-xs border border-slate-100 text-slate-600">
            <p className="font-semibold text-[#064e3b]">Ketentuan Pengisian Berkas:</p>
            <ul className="list-disc list-inside space-y-1 text-slate-500 text-[11px]">
              <li><b>NIS:</b> Hindari menggunakan nomor induk siswa ganda.</li>
              <li><b>Tingkat Kelas:</b> Wajib diisi seperti 'Kelas 1' sampai 'Kelas 9'.</li>
              <li><b>Status Kepatuhan:</b> Isikan 'Lunas' atau 'Menunggak'.</li>
            </ul>
          </div>

          <button
            type="button"
            onClick={handleDownloadTemplate}
            id="btn_download_excel_template"
            className="w-full bg-[#064e40] hover:bg-emerald-800 text-white font-bold py-3 px-4 rounded-xl shadow-md transition-all flex items-center justify-center space-x-2 border border-emerald-600 cursor-pointer text-xs md:text-sm"
          >
            <FileDown className="w-4 h-4 text-amber-400" />
            <span>Unduh Template Excel Baru</span>
          </button>
        </div>

        {/* Step 2: Upload File Drag and drop */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm flex flex-col justify-between space-y-5">
          <div className="space-y-2">
            <span className="text-xs text-[#064e3b] font-bold bg-emerald-50 border border-emerald-200 py-1 px-2.5 rounded-full inline-block">
              Langkah 2
            </span>
            <h3 className="font-extrabold text-slate-800 text-base">Unggah Berkas Excel Siswa</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Unggah berkas excel (.xlsx) yang telah Anda lengkapi di sini untuk mempublikasikannya ke dalam ekosistem virtual SI-AMANAH.
            </p>
          </div>

          {/* Drag & Drop Area */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-6 text-center transition-all cursor-pointer flex flex-col items-center justify-center space-y-2 ${
              isDragging 
                ? 'border-amber-400 bg-amber-50/50' 
                : 'border-slate-200 hover:border-emerald-600'
            }`}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileInputChange}
              accept=".xlsx, .xls"
              className="hidden"
            />
            <UploadCloud className="w-10 h-10 text-[#064e3b] animate-bounce" />
            <p className="text-xs font-bold text-slate-800">Tarik berkas excel ke sini, atau Klik untuk memilih</p>
            <p className="text-[10px] text-slate-400">Mendukung format berkas modern (.xlsx / .xls)</p>
          </div>
        </div>

      </div>

      {/* Notifications and messages inside current layout container */}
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
              Menyusun dan mengekspor rincian setoran SPP lunas, nominal masuk, serta daftar tunggakan pada bulan tertentu untuk diserahkan kepada pihak yayasan atau pimpinan sekolah.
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
      <div className="bg-[#064e3b]/10 border border-[#064e3b]/30 p-6 rounded-3xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h4 className="font-bold text-slate-800 text-sm tracking-wide">Ekspor Saldo & Data Siswa {schoolProfile.name}</h4>
          <p className="text-xs text-slate-500">
            Unduh status administrasi keuangan seluruh murid saat ini sebagai cadangan lokal (Laporan SPP).
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportDataSiswa}
          id="btn_export_active_database"
          className="bg-[#d97706] hover:bg-amber-600 text-white text-xs md:text-sm font-bold py-3 px-5 rounded-xl transition-all cursor-pointer flex items-center justify-center space-x-1.5 shrink-0 shadow-md border border-amber-400"
        >
          <FileSpreadsheet className="w-4 h-4 text-white" />
          <span>Ekspor Data ke Excel</span>
        </button>
      </div>

    </div>
  );
}

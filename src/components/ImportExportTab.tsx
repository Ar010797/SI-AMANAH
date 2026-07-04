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
import { Student, SchoolProfile, calculateOkpTarget, calculateOkpYearlyRate } from '../types';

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
        'Nominal SPP Perbulan': 250000,
        'OKP Terbayar': 1250000,
        'Tunggakan OKP (Berapa Tahun)': 0,
        'Pengembangan Terbayar': 2000000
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
        'Nominal SPP Perbulan': 200000,
        'OKP Terbayar': 0,
        'Tunggakan OKP (Berapa Tahun)': 2,
        'Pengembangan Terbayar': 500000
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


          let okpPaid = 0;
          const rawOkp = row['OKP Terbayar'];
          if (rawOkp !== undefined && rawOkp !== null && rawOkp !== '') {
            const parsedOkp = Number(String(rawOkp).replace(/[^0-9]/g, ''));
            if (!isNaN(parsedOkp)) okpPaid = parsedOkp;
          } else {
             // Calculate okpPaid from 'Tunggakan OKP (Berapa Tahun)' if okpPaid is empty
             const rawYears = row['Tunggakan OKP (Berapa Tahun)'] || row['Jumlah Tahun Tunggakan OKP'];
             if (rawYears !== undefined && rawYears !== null && rawYears !== '') {
               const parsedYears = Number(String(rawYears).replace(/[^0-9]/g, ''));
               if (!isNaN(parsedYears)) {
                  const target = calculateOkpTarget(grade);
                  const rate = calculateOkpYearlyRate(grade);
                  okpPaid = Math.max(0, target - (parsedYears * rate));
               }
             }
          }

          let devPaid = 0;
          const rawDev = row['Pengembangan Terbayar'];
          if (rawDev !== undefined && rawDev !== null && rawDev !== '') {
            const parsedDev = Number(String(rawDev).replace(/[^0-9]/g, ''));
            if (!isNaN(parsedDev)) devPaid = parsedDev;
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
            customSppFee,
            okpPaid,
            developmentPaid: devPaid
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



    </div>
  );
}

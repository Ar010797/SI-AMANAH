/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  CheckCircle, 
  AlertTriangle, 
  Trash2, 
  Edit, 
  Phone, 
  BadgeAlert, 
  HelpCircle,
  Sparkles,
  Unlock,
  Coins,
  ChevronDown,
  UserCheck,
  UserX
} from 'lucide-react';
import { Student } from '../types';
import { GRADE_COLORS } from '../data/mockData';

interface StudentManageTabProps {
  students: Student[];
  searchQuery: string;
  onSearchQueryChange: (query: string) => void;
  selectedGradeFilter: string;
  onGradeFilterChange: (grade: string) => void;
  selectedStatusFilter: string;
  onStatusFilterChange: (status: string) => void;
  currentUserRole: 'admin' | 'kepsek';
  onNavigateToVerification: (id: string) => void;
  onSetUnpaid: (id: string) => void;
  onOpenEditModal: (student: Student) => void;
  onDeleteStudent: (id: string, name: string) => void;
  onOpenAddModal: () => void;
  onDeleteAllInGrade?: (grade: string) => void;
  onOpenSecondaryModal: (student: Student) => void;
}

export default function StudentManageTab({
  students,
  searchQuery,
  onSearchQueryChange,
  selectedGradeFilter,
  onGradeFilterChange,
  selectedStatusFilter,
  onStatusFilterChange,
  currentUserRole,
  onNavigateToVerification,
  onSetUnpaid,
  onOpenEditModal,
  onDeleteStudent,
  onOpenAddModal,
  onDeleteAllInGrade,
  onOpenSecondaryModal
}: StudentManageTabProps) {

  // Total calculated students
  const filteredCount = students.length;

  return (
    <div className="space-y-6" id="student_manage_tab_content">
      
      {/* Top Banner with description of color status */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <h2 className="text-xl font-extrabold text-slate-800 tracking-tight flex items-center space-x-2">
            <span>Sistem Pemantauan & Klasifikasi Siswa</span>
            <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
              {filteredCount} Terdaftar
            </span>
          </h2>
          <p className="text-xs text-slate-500 leading-relaxed max-w-2xl">
            Tabel diberi pewarnaan <strong>pastel khas</strong> per tingkat kelas demi kepraktisan data entry. Namun apabila siswa terdeteksi <strong>"Menunggak" &gt;= 1 Bulan</strong>, baris tabel akan disoroti warna merah muda kontras demi memudahkan administrasi.
          </p>
        </div>

        {currentUserRole === 'admin' && (
          <button
            type="button"
            onClick={onOpenAddModal}
            id="btn_add_student_trigger"
            className="bg-[#064e3b] hover:bg-emerald-800 text-white font-bold text-xs md:text-sm py-2.5 px-4 rounded-xl transition-all shadow-md flex items-center space-x-1.5 shrink-0 cursor-pointer border border-emerald-600"
          >
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Tambah Siswa Baru</span>
          </button>
        )}
      </div>

      {/* Advanced Filter Toolbar Component */}
      <div className="bg-white p-4 rounded-3xl border border-slate-200/80 shadow-sm flex flex-col lg:flex-row gap-4 items-center justify-between">
        
        {/* Search */}
        <div className="w-full lg:max-w-sm relative">
          <input
            type="text"
            id="manage_search_student"
            value={searchQuery}
            onChange={(e) => onSearchQueryChange(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all rounded-xl py-2 px-4 text-xs md:text-sm focus:outline-none"
            placeholder="Cari NIS, nama siswa, atau orang tua..."
          />
        </div>

        {/* Filters Group */}
        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
          {/* Kelas filter */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-500">Tingkat Kelas:</span>
            <select
              value={selectedGradeFilter}
              onChange={(e) => onGradeFilterChange(e.target.value)}
              className="bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700 cursor-pointer"
            >
              <option value="Semua">Semua Kelas</option>
              <option value="Kelas 1">Kelas 1 (SD/MI)</option>
              <option value="Kelas 2">Kelas 2 (SD/MI)</option>
              <option value="Kelas 3">Kelas 3 (SD/MI)</option>
              <option value="Kelas 4">Kelas 4 (SD/MI)</option>
              <option value="Kelas 5">Kelas 5 (SD/MI)</option>
              <option value="Kelas 6">Kelas 6 (SD/MI)</option>
              <option value="Kelas 7">Kelas 7 (MTs)</option>
              <option value="Kelas 8">Kelas 8 (MTs)</option>
              <option value="Kelas 9">Kelas 9 (MTs)</option>
            </select>

            {currentUserRole === 'admin' && selectedGradeFilter !== 'Semua' && (
              <button
                type="button"
                onClick={() => onDeleteAllInGrade?.(selectedGradeFilter)}
                className="bg-red-50 hover:bg-red-100/90 text-red-700 border border-red-200 px-3 py-1.5 rounded-xl text-xs font-black transition-all flex items-center space-x-1 cursor-pointer shadow-sm animate-pulse"
                title={`Hapus semua data siswa di ${selectedGradeFilter}`}
              >
                <Trash2 className="w-3.5 h-3.5 text-red-600" />
                <span>Hapus Semua {selectedGradeFilter}</span>
              </button>
            )}
          </div>

          {/* Status filter */}
          <div className="flex items-center space-x-2">
            <span className="text-xs font-bold text-slate-500">Kolektabilitas SPP:</span>
            <select
              value={selectedStatusFilter}
              onChange={(e) => onStatusFilterChange(e.target.value)}
              className="bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700 cursor-pointer"
            >
              <option value="Semua">Semua Status</option>
              <option value="Lunas">Hanya Lunas</option>
              <option value="Menunggak 1 Bulan">Menunggak 1 Bulan</option>
              <option value="Menunggak >= 2 Bulan">Menunggak ≥ 2 Bulan</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Student Data Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="w-full overflow-x-auto">
          <table className="w-full text-left border-collapse" id="students_table_grid">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-[11px] font-bold uppercase tracking-wider border-b border-slate-200">
                <th className="py-4 px-5">NIS</th>
                <th className="py-4 px-4">Nama Siswa</th>
                <th className="py-4 px-4">Kelas</th>
                <th className="py-4 px-4">Jenis Kelamin</th>
                <th className="py-4 px-4">Nama Wali (Orang Tua)</th>
                <th className="py-4 px-4">No WhatsApp</th>
                <th className="py-4 px-4">Status & Tunggakan</th>
                <th className="py-4 px-5 text-right">Aksi Operasi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {students.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400 text-xs md:text-sm">
                    Afwan, tidak ditemukan siswa yang memenuhi kriteria filter pencarian Anda.
                  </td>
                </tr>
              ) : (
                students.map((student) => {
                  const isMenunggak = student.sppStatus === 'Menunggak';
                  
                  // Grade background look
                  const pastelBgColor = GRADE_COLORS[student.grade] || 'bg-slate-50 hover:bg-slate-100/95';

                  return (
                    <tr
                      key={student.id}
                      className={`transition-all ${
                        isMenunggak
                          ? 'bg-rose-50/90 hover:bg-rose-100 border-2 border-red-300 text-rose-950 font-medium scale-[0.99] shadow-sm animate-[pulse_5s_infinite]'
                          : pastelBgColor
                      }`}
                    >
                      {/* NIS */}
                      <td className="py-3 px-5 font-mono text-xs font-semibold">
                        {student.id}
                      </td>

                      {/* Name with locked indicator representation */}
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-slate-800 text-xs md:text-sm block">
                            {student.name}
                          </span>
                        </div>
                      </td>

                      {/* Grade */}
                      <td className="py-3 px-4">
                        <span className="text-xs font-bold px-2 py-1 rounded bg-[#064e3b]/10 text-[#064e3b]">
                          {student.grade}
                        </span>
                      </td>

                      {/* Gender */}
                      <td className="py-3 px-4 text-xs">
                        {student.gender}
                      </td>

                      {/* Parent Name */}
                      <td className="py-3 px-4 text-xs">
                        {student.parentName}
                      </td>

                      {/* Parent Phone */}
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-2 text-xs font-mono text-slate-600">
                          <Phone className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>{student.parentPhone}</span>
                          <a
                            href={`https://wa.me/${student.parentPhone.replace(/\D/g, '').replace(/^0/, '62')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-[10px] font-black tracking-wide px-2 py-1 rounded-lg transition-all cursor-pointer flex items-center gap-1 shrink-0"
                            title="Buka Chat WhatsApp dengan Orang Tua"
                          >
                            💬 WA
                          </a>
                        </div>
                      </td>

                      {/* Status and outstanding count */}
                      <td className="py-3 px-4">
                        {isMenunggak ? (
                          <div className="flex items-center space-x-2">
                            <span className="bg-red-200 text-red-900 border border-red-300 text-[10px] font-black px-2 py-0.5 rounded-full inline-flex items-center space-x-1 uppercase animate-pulse">
                              <AlertTriangle className="w-3 h-3 text-red-600" />
                              <span>Tunggak</span>
                            </span>
                            <span className="text-[11px] text-red-700 font-bold bg-white px-1.5 py-0.5 rounded border border-red-200 font-mono">
                              {student.outstandingMonths} Bulan
                            </span>
                          </div>
                        ) : (
                          <span className="bg-emerald-100 text-emerald-800 border border-emerald-300 text-[10px] font-bold px-2.5 py-0.5 rounded-full inline-flex items-center space-x-1 uppercase">
                            <CheckCircle className="w-3 h-3 text-emerald-600" />
                            <span>Lunas</span>
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-5 text-right">
                        <div className="inline-flex items-center space-x-1">
                          
                          {/* Payment Verification Trigger */}
                          {currentUserRole === 'admin' ? (
                            <div className="flex gap-1.5 flex-wrap justify-end">
                              <button
                                type="button"
                                onClick={() => onOpenSecondaryModal(student)}
                                className="bg-emerald-600 hover:bg-emerald-700 text-white border border-emerald-700 text-[11px] font-black py-1.5 px-3 rounded-lg flex items-center space-x-1 shadow-sm transition-all cursor-pointer"
                                title="Input Pembayaran (SPP, OKP, Pengembangan)"
                              >
                                <Coins className="w-3.5 h-3.5" />
                                <span>Input Pembayaran</span>
                              </button>
                              {student.sppStatus === 'Lunas' ? (
                                <button
                                  type="button"
                                  onClick={() => onSetUnpaid(student.id)}
                                  className="bg-red-50 hover:bg-red-150 border border-red-200 text-red-800 text-[10px] font-black py-1.5 px-2.5 rounded-lg flex items-center space-x-1 transition-all cursor-pointer"
                                  title="Simulasikan Tunggakan Baru (Uji Penalti)"
                                >
                                  <BadgeAlert className="w-3.5 h-3.5 text-red-600" />
                                  <span>Uji Tunggakan</span>
                                </button>
                              ) : null}
                            </div>
                          ) : (
                            // Kepsek view only
                            <span className="text-slate-400 text-[11px] italic font-mono px-2">
                              BACA SAJA
                            </span>
                          )}

                          {/* Edit Details */}
                          {currentUserRole === 'admin' && (
                            <button
                              type="button"
                              onClick={() => onOpenEditModal(student)}
                              className="p-1.5 text-slate-600 hover:text-emerald-700 hover:bg-slate-100 rounded-lg transition-all cursor-pointer"
                              title="Sunting Data"
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </button>
                          )}

                          {/* Delete Details */}
                          {currentUserRole === 'admin' && (
                            <button
                              type="button"
                              onClick={() => onDeleteStudent(student.id, student.name)}
                              className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-550 rounded-lg transition-all cursor-pointer"
                              title="Hapus Siswa"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}

                        </div>
                      </td>

                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Informative Table Note Footer */}
        <div className="bg-slate-50 p-4 border-t border-slate-200 text-[11px] text-slate-500 flex flex-col md:flex-row items-center justify-between">
          <span>Menampilkan <strong>{filteredCount}</strong> siswa dari database lokal / Firestore</span>
          <span className="font-semibold text-[#064e3b]">Rapat Wali Kelas • Sekolah Istiqomah Digital</span>
        </div>
      </div>

    </div>
  );
}

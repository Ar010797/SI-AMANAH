/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Check, 
  ChevronDown, 
  Search, 
  X, 
  Sparkles, 
  Calendar, 
  ShieldCheck, 
  Info,
  Users,
  Filter
} from 'lucide-react';
import { Student, SchoolProfile } from '../types';

interface PaymentVerificationProps {
  students: Student[];
  schoolProfile: SchoolProfile;
  preselectedStudentId?: string | null;
  onClearPreselectedStudentId?: () => void;
  onVerifyPaymentSubmit: (
    studentId: string,
    selectedMonths: string[],
    totalAmount: number,
    transactionDate: string
  ) => void;
  showToast: (msg: string, type: 'success' | 'info' | 'error') => void;
}

const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

const FULL_MONTHS: Record<string, string> = {
  'Jan': 'Januari',
  'Feb': 'Februari',
  'Mar': 'Maret',
  'Apr': 'April',
  'Mei': 'Mei',
  'Jun': 'Juni',
  'Jul': 'Juli',
  'Agu': 'Agustus',
  'Sep': 'September',
  'Okt': 'Oktober',
  'Nov': 'November',
  'Des': 'Desember'
};

const AVAILABLE_GRADES = [
  'Semua Kelas',
  'Kelas 1',
  'Kelas 2',
  'Kelas 3',
  'Kelas 4',
  'Kelas 5',
  'Kelas 6',
  'Kelas 7',
  'Kelas 8',
  'Kelas 9'
];

export default function PaymentVerification({
  students,
  schoolProfile,
  preselectedStudentId,
  onClearPreselectedStudentId,
  onVerifyPaymentSubmit,
  showToast
}: PaymentVerificationProps) {
  
  // Search and selection states
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [selectedGrade, setSelectedGrade] = useState('Semua Kelas');
  const [searchQuery, setSearchQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Month checkbox states
  const [checkedMonths, setCheckedMonths] = useState<Record<string, boolean>>({});
  
  // Amount state
  const [amount, setAmount] = useState<number>(0);
  const [displayAmount, setDisplayAmount] = useState<string>('0');

  // Load standard SPP fee rate
  const standardFee = schoolProfile.sppFee;
  const effectiveFee = selectedStudent?.customSppFee || standardFee;

  // Handle outside click of dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Sync / load trigger when preselected student id arrives
  useEffect(() => {
    if (preselectedStudentId) {
      const target = students.find(s => s.id === preselectedStudentId);
      if (target) {
        setSelectedStudent(target);
        setSearchQuery(target.name);
        setSelectedGrade(target.grade); // automatically set class filter to matching class
        
        // Reset check state
        const freshChecks: Record<string, boolean> = {};
        SHORT_MONTHS.forEach(short => {
          freshChecks[short] = false;
        });
        setCheckedMonths(freshChecks);
        
        if (onClearPreselectedStudentId) {
          onClearPreselectedStudentId();
        }
        showToast(`Siswa ${target.name} otomatis dimuat untuk Verifikasi Pembayaran!`, 'success');
      }
    }
  }, [preselectedStudentId, students]);

  // Filter students based on both Selected Class and Searchbox terms
  const filteredStudents = students.filter(student => {
    const matchesClass = selectedGrade === 'Semua Kelas' || student.grade === selectedGrade;
    const matchesSearch = 
      student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.id.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesClass && matchesSearch;
  });

  // Check if a specific month is already paid/Lunas by the selected student
  const isAlreadyPaid = (monthShort: string) => {
    if (!selectedStudent) return false;
    const fullNameCombined = `${FULL_MONTHS[monthShort]} 2026`;
    
    // Check in history
    const inHistory = selectedStudent.paymentHistory?.includes(fullNameCombined) || false;
    
    // Check in payments record
    const alreadyPaidSum = selectedStudent.monthlyPayments?.[fullNameCombined] || 0;
    const rateOfStudent = selectedStudent.customSppFee || standardFee;
    const isPaidFullAmount = alreadyPaidSum >= rateOfStudent;

    return inHistory || isPaidFullAmount;
  };

  // Auto-recalculate money owed when checklists update
  useEffect(() => {
    if (!selectedStudent) {
      setAmount(0);
      setDisplayAmount('0');
      return;
    }

    const activeTickedMonths = Object.keys(checkedMonths).filter(
      monthShort => checkedMonths[monthShort] && !isAlreadyPaid(monthShort)
    );
    
    const feeRate = selectedStudent.customSppFee || standardFee;
    const computedTotal = activeTickedMonths.length * feeRate;
    
    setAmount(computedTotal);
    setDisplayAmount(computedTotal.toLocaleString('id-ID'));
  }, [checkedMonths, selectedStudent, standardFee]);

  // Action: Select Student
  const handleSelectStudent = (student: Student) => {
    setSelectedStudent(student);
    setSearchQuery(student.name);
    setIsOpen(false);
    
    const freshChecks: Record<string, boolean> = {};
    SHORT_MONTHS.forEach(short => {
      freshChecks[short] = false;
    });
    setCheckedMonths(freshChecks);
  };

  const handleClearStudent = () => {
    setSelectedStudent(null);
    setSearchQuery('');
    setCheckedMonths({});
    setAmount(0);
    setDisplayAmount('0');
  };

  const handleSelectAllUnpaid = () => {
    if (!selectedStudent) {
      showToast('Harap pilih siswa terlebih dahulu!', 'info');
      return;
    }

    const unpaidAvailable = SHORT_MONTHS.filter(m => !isAlreadyPaid(m));
    if (unpaidAvailable.length === 0) {
      showToast('Seluruh SPP 12 bulan siswa ini sudah Lunas!', 'info');
      return;
    }

    const allChecked = unpaidAvailable.every(m => checkedMonths[m]);
    
    const nextChecks = { ...checkedMonths };
    unpaidAvailable.forEach(m => {
      nextChecks[m] = !allChecked;
    });

    setCheckedMonths(nextChecks);
    if (!allChecked) {
      showToast(`Memilih semua tunggakan (${unpaidAvailable.length} Bulan).`, 'success');
    } else {
      showToast('Membatalkan pilihan semua tagihan.', 'info');
    }
  };

  const handleRawAmountInput = (valStr: string) => {
    const sanitizedVal = valStr.replace(/\D/g, '');
    const num = parseInt(sanitizedVal) || 0;
    setAmount(num);
    setDisplayAmount(num.toLocaleString('id-ID'));
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent) {
      showToast('Pilih siswa terlebih dahulu!', 'error');
      return;
    }

    const tickedUnpaidShorts = Object.keys(checkedMonths).filter(
      monthShort => checkedMonths[monthShort] && !isAlreadyPaid(monthShort)
    );

    if (tickedUnpaidShorts.length === 0) {
      showToast('Pilih minimal satu bulan tunggakan yang akan dibayar!', 'error');
      return;
    }

    if (amount <= 0) {
      showToast('Jumlah bayar tidak boleh nol!', 'error');
      return;
    }

    const mappedFullMonths = tickedUnpaidShorts.map(short => `${FULL_MONTHS[short]} 2026`);
    const nowLocalDate = new Date().toLocaleString('id-ID', { hour12: false }) + ' WIB';

    onVerifyPaymentSubmit(
      selectedStudent.id,
      mappedFullMonths,
      amount,
      nowLocalDate
    );

    showToast(
      `Verifikasi Sukses! Pembayaran ${selectedStudent.name} sebesar Rp ${amount.toLocaleString('id-ID')} berhasil dicatat & notifikasi terkirim.`,
      'success'
    );

    // Clean up
    handleClearStudent();
  };

  const isSubmissionDisabled = !selectedStudent || amount <= 0;

  return (
    <div className="bg-[#111827] text-slate-100 rounded-3xl p-6 md:p-8 shadow-2xl border border-slate-800 flex flex-col space-y-6" id="payment_verification_dark_panel">
      
      {/* Header */}
      <div className="space-y-1">
        <h2 className="text-2xl font-black font-sans tracking-tight text-white flex items-center gap-2">
          <ShieldCheck className="w-6 h-6 text-emerald-400" />
          <span>Verifikasi Pembayaran</span>
        </h2>
        <p className="text-xs text-emerald-500 font-extrabold uppercase tracking-widest text-[9px]">
          Gerbang Verifikasi Utama (Admin/TU)
        </p>
      </div>

      <form onSubmit={handleFormSubmit} className="space-y-5 bg-[#1f2937]/90 border border-slate-700/60 p-5 md:p-6 rounded-2xl relative shadow-inner">
        
        {/* Filter Kelas (Pilih Kelas) to shorten searching */}
        <div className="space-y-1.5">
          <label className="block text-[11px] font-extrabold text-[#9ca3af] uppercase tracking-wider flex items-center gap-1">
            <Filter className="w-3.5 h-3.5 text-amber-500" />
            <span>Pilih Kelas / Tingkat</span>
          </label>
          <select
            value={selectedGrade}
            onChange={(e) => {
              setSelectedGrade(e.target.value);
              handleClearStudent(); // clear previous selection to avoid mixups
            }}
            className="w-full bg-[#111827] border-2 border-slate-700 rounded-xl px-3 py-2.5 text-xs font-bold text-white focus:outline-none focus:border-amber-500 transition-all cursor-pointer"
          >
            {AVAILABLE_GRADES.map((grade) => (
              <option key={grade} value={grade} className="bg-[#1f2937] text-white">
                {grade === 'Semua Kelas' ? '🌍 Tampilkan Semua Kelas' : `🏫 ${grade}`}
              </option>
            ))}
          </select>
        </div>

        {/* Search & Select Student Dropdown */}
        <div className="space-y-1.5" ref={dropdownRef}>
          <label className="block text-[11px] font-extrabold text-[#9ca3af] uppercase tracking-wider">
            Nama Siswa ({selectedGrade === 'Semua Kelas' ? 'Seluruh Siswa' : selectedGrade})
          </label>
          <div className="relative">
            <div className={`flex items-center bg-[#111827] rounded-xl border-2 transition-all ${
              isOpen || selectedStudent 
                ? 'border-amber-500 ring-4 ring-amber-500/10' 
                : 'border-slate-700 hover:border-slate-600'
            }`}>
              <Search className="w-4 h-4 text-slate-400 ml-3 shrink-0" />
              
              <input
                type="text"
                placeholder="-- Ketik nama siswa untuk mencari --"
                value={searchQuery}
                onFocus={() => setIsOpen(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setIsOpen(true);
                  if (selectedStudent && e.target.value !== selectedStudent.name) {
                    setSelectedStudent(null);
                    setCheckedMonths({});
                  }
                }}
                className="w-full bg-transparent pl-2.5 pr-8 py-3 text-xs font-bold text-white focus:outline-none placeholder-slate-500"
              />

              {selectedStudent && (
                <button
                  type="button"
                  onClick={handleClearStudent}
                  className="absolute right-9 p-1 hover:bg-slate-800 rounded-full transition-colors text-slate-400 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}

              <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="absolute right-3 p-1 text-slate-400 focus:outline-none hover:text-white"
              >
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>

            {/* Suggestions Box */}
            {isOpen && (
              <div className="absolute left-0 right-0 mt-1 max-h-52 overflow-y-auto bg-[#1f2937] border-2 border-slate-755 rounded-xl shadow-2xl z-50 divide-y divide-slate-800/80">
                {filteredStudents.length === 0 ? (
                  <div className="p-4 text-center text-xs text-slate-500">
                    Siswa tidak ditemukan di {selectedGrade}!
                  </div>
                ) : (
                  filteredStudents.map((s) => {
                    const statusColor = s.sppStatus === 'Lunas' ? 'text-emerald-400' : 'text-rose-400';
                    return (
                      <div
                        key={s.id}
                        onClick={() => handleSelectStudent(s)}
                        className="p-3 hover:bg-[#111827] text-left cursor-pointer transition-all flex flex-col justify-between md:flex-row md:items-center gap-1.5"
                      >
                        <div>
                          <p className="font-extrabold text-white text-xs">{s.name}</p>
                          <p className="text-[10px] text-slate-400 mt-0.5">
                            NIS: <span className="font-mono text-amber-500">{s.id}</span> • Kelas: {s.grade}
                          </p>
                        </div>
                        <div className="shrink-0 text-right">
                          <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded ${
                            s.sppStatus === 'Lunas' ? 'bg-emerald-950/80 border border-emerald-500/20' : 'bg-rose-950/80 border border-rose-500/20'
                          } ${statusColor}`}>
                            {s.sppStatus === 'Lunas' ? 'Lunas' : `${s.outstandingMonths} Bln`}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </div>
        </div>

        {/* Selected Student Active Fee Rate Details */}
        {selectedStudent && (
          <div className="bg-amber-500/10 border border-amber-500/20 text-[#f59e0b] p-3 rounded-xl flex items-start space-x-2 text-[11px] leading-relaxed">
            <Info className="w-4 h-4 shrink-0 text-amber-500 mt-0.5" />
            <div className="space-y-0.5">
              <span className="font-bold uppercase tracking-wider block text-[10px]">Informasi Tarif SPP Aktif</span>
              <p>
                Siswa: <strong>{selectedStudent.name}</strong> • Kelas: <strong>{selectedStudent.grade}</strong> • Tarif: <strong>Rp {effectiveFee.toLocaleString('id-ID')} / Bulan</strong>
                {selectedStudent.customSppFee && (
                  <span className="text-emerald-450 font-black ml-1 font-mono uppercase bg-slate-900 px-1.5 py-0.5 rounded text-[8px]">Khusus</span>
                )}
              </p>
            </div>
          </div>
        )}

        {/* Grid Checkbox for Month selection */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="block text-[11px] font-extrabold text-[#9ca3af] uppercase tracking-wider">
              Bulan yang Dibayar
            </label>
            
            {selectedStudent && (
              <button
                type="button"
                onClick={handleSelectAllUnpaid}
                className="text-[10px] bg-slate-800 hover:bg-slate-700 text-[#cbd5e1] border border-slate-700 px-2.5 py-1 rounded-lg font-black uppercase transition-all flex items-center space-x-1 cursor-pointer"
              >
                <span>Pilih Semua Tunggakan</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2 border border-slate-700/60 bg-[#111827] p-3 rounded-2xl max-h-48 overflow-y-auto">
            {SHORT_MONTHS.map((month) => {
              const checked = checkedMonths[month] || false;
              const alreadyPaid = isAlreadyPaid(month);
              
              return (
                <label 
                  key={month}
                  className={`flex items-center space-x-2 p-2 rounded-xl border text-xs font-bold transition-all ${
                    alreadyPaid
                      ? 'bg-slate-800/10 border-slate-900 opacity-40 text-slate-500 cursor-not-allowed select-none'
                      : checked
                        ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400 shadow-sm'
                        : 'bg-slate-900/40 border-slate-800 hover:bg-slate-850 text-slate-400 hover:text-white cursor-pointer'
                  }`}
                >
                  <input
                    type="checkbox"
                    disabled={alreadyPaid}
                    checked={alreadyPaid ? true : checked}
                    onChange={() => {
                      if (!selectedStudent) {
                        showToast('Silakan pilih data siswa terlebih dahulu!', 'info');
                        return;
                      }
                      setCheckedMonths({
                        ...checkedMonths,
                        [month]: !checked
                      });
                    }}
                    className={`w-4 h-4 rounded text-emerald-600 bg-slate-900 border-slate-700 focus:ring-emerald-500 disabled:opacity-50 transition-all ${
                      alreadyPaid ? 'text-slate-500' : 'cursor-pointer'
                    }`}
                  />
                  <div className="flex flex-col ml-1">
                    <span>{month}</span>
                    {alreadyPaid && (
                      <span className="text-[8px] text-emerald-500 font-extrabold uppercase flex items-center">
                        ✓ Lunas
                      </span>
                    )}
                  </div>
                </label>
              );
            })}
          </div>
        </div>

        {/* Input Nominal automatically calculated but overrideable */}
        <div className="space-y-1.5">
          <label className="block text-[11px] font-extrabold text-[#9ca3af] uppercase tracking-wider">
            Jumlah (Rp)
          </label>
          <div className="relative rounded-xl bg-[#111827] border border-slate-700/80 overflow-hidden flex items-center px-4 py-3">
            <span className="text-slate-400 text-xs md:text-sm font-extrabold font-mono border-r border-slate-800 pr-3 mr-3 select-none">Rp</span>
            <input
              type="text"
              required
              disabled={!selectedStudent}
              value={displayAmount}
              onChange={(e) => handleRawAmountInput(e.target.value)}
              className="w-full bg-transparent border-none text-white font-mono text-sm md:text-base font-black focus:outline-none placeholder-slate-500 text-right pr-1"
              placeholder="0"
            />
          </div>
          {selectedStudent && (
            <p className="text-[10px] text-slate-550 text-right">
              * Terhitung otomatis berdasarkan bulan yang tercentang.
            </p>
          )}
        </div>

        {/* Verification Action Button */}
        <button
          type="submit"
          disabled={isSubmissionDisabled}
          className={`w-full py-4 rounded-xl font-bold transition-all shadow-lg flex items-center justify-center space-x-2 text-xs md:text-sm font-black border uppercase tracking-wider cursor-pointer ${
            isSubmissionDisabled
              ? 'bg-[#1f2937] border-slate-800 text-slate-500 cursor-not-allowed shadow-none'
              : 'bg-emerald-500 hover:bg-emerald-600 active:bg-emerald-700 border-emerald-400 text-white hover:scale-[1.01]'
          }`}
        >
          <Check className="w-4 h-4 shrink-0 stroke-[3px]" />
          <span>Verifikasi & Kirim Notifikasi WA</span>
        </button>

      </form>

    </div>
  );
}

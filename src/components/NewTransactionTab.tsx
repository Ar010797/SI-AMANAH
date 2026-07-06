import React, { useState, useMemo } from 'react';
import { Search, ChevronDown, CheckCircle, AlertCircle, Save, X } from 'lucide-react';
import { Student, calculateOkpTarget } from '../types';

interface NewTransactionTabProps {
  students: Student[];
  onVerifyPaymentSubmit: (studentId: string, selectedMonths: string[], totalAmount: number, transactionDate: string) => void;
  onSaveSecondaryPayment: (studentId: string, updatedFields: Partial<Student>, transactionLog: { amount: number; type: string; date: string }) => void;
  showToast: (msg: string, type: 'success' | 'info' | 'error') => void;
}

const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

export default function NewTransactionTab({ students, onVerifyPaymentSubmit, onSaveSecondaryPayment, showToast }: NewTransactionTabProps) {
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const [paymentType, setPaymentType] = useState<'spp' | 'okp' | 'dev'>('spp');
  
  // SPP state
  const [selectedMonths, setSelectedMonths] = useState<string[]>([]);
  
  // OKP/Dev State
  const [rawAmount, setRawAmount] = useState<string>('');

  // Confirmation Modal
  const [showConfirm, setShowConfirm] = useState(false);

  const filteredStudents = useMemo(() => {
    return students.filter(s => 
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      s.id.includes(searchQuery)
    );
  }, [students, searchQuery]);

  // Format IDR function (auto format)
  const formatIDR = (value: string) => {
    const numberString = value.replace(/[^,\d]/g, '').toString();
    const split = numberString.split(',');
    const sisa = split[0].length % 3;
    let rupiah = split[0].substr(0, sisa);
    const ribuan = split[0].substr(sisa).match(/\d{3}/gi);

    if (ribuan) {
      const separator = sisa ? '.' : '';
      rupiah += separator + ribuan.join('.');
    }

    rupiah = split[1] != undefined ? rupiah + ',' + split[1] : rupiah;
    return rupiah;
  };

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setRawAmount(formatIDR(e.target.value));
  };

  const parseAmount = (formatted: string) => {
    return parseInt(formatted.replace(/\./g, ''), 10) || 0;
  };

  const handleToggleMonth = (m: string) => {
    setSelectedMonths(prev => 
      prev.includes(m) ? prev.filter(x => x !== m) : [...prev, m]
    );
  };

  // Calculations
  const sppFee = selectedStudent?.customSppFee || 250000; // default if somehow not loaded
  const totalSppAmount = selectedMonths.length * sppFee;
  const inputAmount = parseAmount(rawAmount);

    const handleResetForm = () => {
    setSelectedStudent(null);
    setSearchQuery('');
    setRawAmount('');
    setSelectedMonths([]);
    setPaymentType('spp');
  };

const handleSubmitRequest = () => {
    if (!selectedStudent) {
      showToast('Pilih siswa terlebih dahulu.', 'error');
      return;
    }
    if (paymentType === 'spp' && selectedMonths.length === 0) {
      showToast('Pilih minimal 1 bulan SPP.', 'error');
      return;
    }
    if (paymentType !== 'spp' && inputAmount <= 0) {
      showToast('Masukkan nominal pembayaran yang valid.', 'error');
      return;
    }
    setShowConfirm(true);
  };

  const handleConfirmSave = () => {
    if (!selectedStudent) return;
    const dateStr = new Date().toLocaleString('id-ID');

    if (paymentType === 'spp') {
      onVerifyPaymentSubmit(selectedStudent.id, selectedMonths, totalSppAmount, dateStr);
    } else if (paymentType === 'okp') {
      const currentPaid = selectedStudent.okpPaid || 0;
      onSaveSecondaryPayment(selectedStudent.id, {
        okpPaid: currentPaid + inputAmount
      }, {
        amount: inputAmount,
        type: 'Pembayaran OKP (Tahunan)',
        date: dateStr
      });
    } else if (paymentType === 'dev') {
      const currentPaid = selectedStudent.developmentPaid || 0;
      const historyEntry = {
        amount: inputAmount,
        date: dateStr
      };
      onSaveSecondaryPayment(selectedStudent.id, {
        developmentPaid: currentPaid + inputAmount,
        developmentHistory: [...(selectedStudent.developmentHistory || []), historyEntry]
      }, {
        amount: inputAmount,
        type: 'Cicilan Uang Pengembangan',
        date: dateStr
      });
    }

    // Reset Form
    setSelectedStudent(null);
    setSearchQuery('');
    setRawAmount('');
    setSelectedMonths([]);
    setShowConfirm(false);
  };

  return (
    <div className="space-y-6 animate-[fadeIn_0.3s_ease-out]">
      <div className="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-sm">
        <div className="mb-6 border-b border-slate-100 pb-4">
          <h2 className="text-xl font-black text-slate-800">Transaksi Baru</h2>
          <p className="text-xs text-slate-500 font-bold mt-1">Input pembayaran administrasi siswa secara aman & valid</p>
        </div>

        <div className="space-y-6 max-w-2xl">
          {/* Student Selector */}
          <div className="relative space-y-2 z-20">
            <label className="text-xs font-bold text-slate-600">1. Pilih Siswa (Ketik Nama / NIS)</label>
            <div 
              className="relative bg-slate-50 border border-slate-200 rounded-xl cursor-pointer"
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            >
              <div className="flex items-center px-4 py-3">
                <Search className="w-4 h-4 text-slate-400 mr-2 shrink-0" />
                <input 
                  type="text"
                  placeholder="Cari nama siswa..."
                  value={selectedStudent && !isDropdownOpen ? `${selectedStudent.name} (${selectedStudent.grade})` : searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    if (!isDropdownOpen) setIsDropdownOpen(true);
                    if (selectedStudent) setSelectedStudent(null);
                  }}
                  className="bg-transparent w-full focus:outline-none text-sm font-bold text-slate-800"
                />
                <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
              </div>
            </div>
            
            {isDropdownOpen && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-slate-200 rounded-xl shadow-xl max-h-64 overflow-y-auto z-50">
                {filteredStudents.length === 0 ? (
                  <div className="p-4 text-center text-xs text-slate-500 font-bold">Siswa tidak ditemukan.</div>
                ) : (
                  filteredStudents.map(student => (
                    <div 
                      key={student.id}
                      onClick={() => {
                        setSelectedStudent(student);
                        setIsDropdownOpen(false);
                        setSearchQuery('');
                      }}
                      className="p-3 hover:bg-emerald-50 border-b border-slate-50 cursor-pointer transition-colors"
                    >
                      <div className="font-bold text-slate-800 text-sm">{student.name}</div>
                      <div className="text-[10px] text-slate-500 font-mono mt-0.5">{student.id} • {student.grade}</div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Payment Type Selector */}
          <div className="space-y-2 relative z-10">
            <label className="text-xs font-bold text-slate-600">2. Pilih Jenis Tagihan</label>
            <div className="grid grid-cols-3 gap-3">
              {[
                { id: 'spp', label: 'SPP Bulanan' },
                { id: 'okp', label: 'OKP Tahunan' },
                { id: 'dev', label: 'Uang Pengembangan' }
              ].map(pt => (
                <button
                  key={pt.id}
                  onClick={() => setPaymentType(pt.id as any)}
                  className={`py-3 px-2 rounded-xl text-xs font-black transition-all cursor-pointer border ${
                    paymentType === pt.id 
                    ? 'bg-emerald-600 text-white border-emerald-700 shadow-md shadow-emerald-100' 
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {pt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Dynamic Payment Input Section */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 relative z-10">
            {!selectedStudent ? (
              <div className="text-center py-6 text-slate-400 text-sm font-bold flex flex-col items-center">
                <AlertCircle className="w-8 h-8 mb-2 opacity-50" />
                Silakan pilih siswa terlebih dahulu.
              </div>
            ) : (
              <div className="space-y-4 animate-[fadeIn_0.2s_ease-out]">
                {paymentType === 'spp' && (
                  <div className="space-y-3">
                    <p className="text-xs font-bold text-slate-600 mb-2">Pilih Bulan SPP (Tarif: Rp {sppFee.toLocaleString('id-ID')})</p>
                    <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                      {SHORT_MONTHS.map((m) => {
                        const isPaid = selectedStudent.paymentHistory?.includes(m) || selectedStudent.monthlyPayments?.[m] !== undefined;
                        const isSelected = selectedMonths.includes(m);
                        let btnClass = "bg-white border border-slate-200 text-slate-600";
                        if (isPaid) {
                          btnClass = "bg-emerald-100 border-emerald-200 text-emerald-800 opacity-50 cursor-not-allowed";
                        } else if (isSelected) {
                          btnClass = "bg-emerald-600 border-emerald-700 text-white";
                        }
                        return (
                          <button
                            key={m}
                            disabled={isPaid}
                            onClick={() => handleToggleMonth(m)}
                            className={`py-2 rounded-lg text-xs font-bold transition-all ${btnClass}`}
                          >
                            {m}
                          </button>
                        );
                      })}
                    </div>
                    <div className="pt-4 flex justify-between items-center border-t border-slate-200">
                      <span className="text-sm font-bold text-slate-600">Total SPP:</span>
                      <span className="text-xl font-black font-mono text-emerald-600">Rp {totalSppAmount.toLocaleString('id-ID')}</span>
                    </div>
                  </div>
                )}

                {(paymentType === 'okp' || paymentType === 'dev') && (
                  <div className="space-y-3">
                    <label className="text-xs font-bold text-slate-600">Masukkan Nominal Pembayaran</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <span className="text-slate-500 font-bold">Rp</span>
                      </div>
                      <input
                        type="text"
                        value={rawAmount}
                        onChange={handleAmountChange}
                        className="w-full bg-white border border-slate-300 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 rounded-xl py-3 pl-12 pr-4 font-mono font-black text-lg text-slate-800 transition-all outline-none"
                        placeholder="0"
                      />
                    </div>
                    {paymentType === 'okp' && (
                      <p className="text-[10px] text-slate-500 font-bold">
                        Sisa Tunggakan OKP saat ini: Rp {Math.max(0, calculateOkpTarget(selectedStudent.grade) - (selectedStudent.okpPaid || 0)).toLocaleString('id-ID')}
                      </p>
                    )}
                    {paymentType === 'dev' && (
                      <p className="text-[10px] text-slate-500 font-bold">
                        Sisa Target Pengembangan saat ini: Rp {Math.max(0, (selectedStudent.developmentTarget || 2000000) - (selectedStudent.developmentPaid || 0)).toLocaleString('id-ID')}
                      </p>
                    )}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3 mt-4">
                  <button
                    onClick={handleResetForm}
                    className="w-full bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-600 font-bold py-3.5 rounded-xl transition-all border border-slate-200 hover:border-rose-200 flex justify-center items-center gap-2 cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                    <span>Reset</span>
                  </button>
                  <button
                    onClick={handleSubmitRequest}
                    className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-3.5 rounded-xl transition-all shadow-md flex justify-center items-center gap-2 cursor-pointer"
                  >
                    <Save className="w-5 h-5" />
                    <span>Simpan</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowConfirm(false)} />
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden relative z-10 animate-[slideIn_0.2s_ease]">
            <div className="bg-amber-500 p-5 flex items-center justify-center">
              <AlertCircle className="w-12 h-12 text-white" />
            </div>
            <div className="p-6 text-center space-y-4">
              <h3 className="text-lg font-black text-slate-800">Konfirmasi Pembayaran</h3>
              <div className="bg-slate-50 rounded-xl p-4 text-left space-y-2 border border-slate-100">
                <div className="flex justify-between border-b border-slate-200 pb-2">
                  <span className="text-xs text-slate-500 font-bold">Nama Siswa:</span>
                  <span className="text-xs font-black text-slate-800">{selectedStudent?.name}</span>
                </div>
                <div className="flex justify-between border-b border-slate-200 pb-2">
                  <span className="text-xs text-slate-500 font-bold">Jenis:</span>
                  <span className="text-xs font-black text-slate-800 uppercase">{paymentType === 'spp' ? 'SPP Bulanan' : paymentType === 'okp' ? 'OKP Tahunan' : 'Uang Pengembangan'}</span>
                </div>
                {paymentType === 'spp' && (
                  <div className="flex justify-between border-b border-slate-200 pb-2">
                    <span className="text-xs text-slate-500 font-bold">Bulan:</span>
                    <span className="text-xs font-black text-slate-800">{selectedMonths.join(', ')}</span>
                  </div>
                )}
                <div className="flex justify-between pt-1">
                  <span className="text-sm text-slate-600 font-black">TOTAL BAYAR:</span>
                  <span className="text-sm font-black font-mono text-emerald-600">Rp {(paymentType === 'spp' ? totalSppAmount : inputAmount).toLocaleString('id-ID')}</span>
                </div>
              </div>
              <p className="text-[10px] text-slate-500 font-bold">Notifikasi WhatsApp akan otomatis dikirimkan ke wali murid setelah disimpan.</p>
              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setShowConfirm(false)}
                  className="flex-1 bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 font-bold py-2.5 rounded-xl text-sm transition-all cursor-pointer"
                >
                  Batal
                </button>
                <button
                  onClick={handleConfirmSave}
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl text-sm transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-md"
                >
                  <CheckCircle className="w-4 h-4" />
                  Konfirmasi
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

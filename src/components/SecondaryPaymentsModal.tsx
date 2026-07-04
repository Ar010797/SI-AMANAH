import React, { useState, useEffect } from 'react';
import { X, Save, CheckCircle, TrendingUp, Sparkles, Coins, DollarSign, Calendar, FileText } from 'lucide-react';
import { Student, SchoolProfile } from '../types';

interface SecondaryPaymentsModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: Student | null;
  schoolProfile: SchoolProfile;
  onSaveSecondaryPayment: (
    studentId: string,
    updatedFields: Partial<Student>,
    transactionLog: { amount: number; type: string; date: string }
  ) => void;
  onVerifyPaymentSubmit: (
    studentId: string,
    selectedMonths: string[],
    totalAmount: number,
    transactionDate: string
  ) => void;
  showToast: (msg: string, type: 'success' | 'info' | 'error') => void;
}

const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

export default function SecondaryPaymentsModal({
  isOpen,
  onClose,
  student,
  schoolProfile,
  onSaveSecondaryPayment,
  onVerifyPaymentSubmit,
  showToast
}: SecondaryPaymentsModalProps) {
  
  if (!isOpen || !student) return null;

  const [activeTab, setActiveTab] = useState<'spp' | 'okp' | 'dev'>('spp');

  // SPP Logistics
  const monthlyFee = student.customSppFee || schoolProfile.sppFee;
  const [selectedMonths, setSelectedMonths] = useState<string[]>([]);
  
  const handleToggleMonth = (m: string) => {
    setSelectedMonths(prev => 
      prev.includes(m) ? prev.filter(x => x !== m) : [...prev, m]
    );
  };

  const sppTotalAmount = selectedMonths.length * monthlyFee;

  const handleSaveSPP = () => {
    if (selectedMonths.length === 0) {
      showToast('Pilih minimal 1 bulan untuk dibayar.', 'error');
      return;
    }
    const dateStr = new Date().toLocaleString('id-ID');
    onVerifyPaymentSubmit(student.id, selectedMonths, sppTotalAmount, dateStr);
    showToast(`Pembayaran SPP untuk ${selectedMonths.length} bulan berhasil diverifikasi.`, 'success');
    onClose();
  };

  // OKP Logistics
  const isSD = student.grade.includes('Kelas 1') || student.grade.includes('Kelas 2') || student.grade.includes('Kelas 3') || student.grade.includes('Kelas 4') || student.grade.includes('Kelas 5') || student.grade.includes('Kelas 6');
  const okpTarif = isSD ? 500000 : 1250000;
  const currentOkpPaid = student.okpPaid || 0;
  const okpSisa = Math.max(0, okpTarif - currentOkpPaid);
  const okpStatus = okpSisa === 0 ? 'Lunas' : 'Tunggakan';

  const [okpPayAmount, setOkpPayAmount] = useState<number>(okpSisa);

  // Uang Pengembangan Logistics
  const currentDevTarget = student.developmentTarget || 2000000;
  const currentDevPaid = student.developmentPaid || 0;
  const devSisa = Math.max(0, currentDevTarget - currentDevPaid);
  
  const [devTargetChoice, setDevTargetChoice] = useState<number>(currentDevTarget);
  const [devPayAmount, setDevPayAmount] = useState<number>(0);

  useEffect(() => {
    if (student) {
      setOkpPayAmount(Math.max(0, okpTarif - (student.okpPaid || 0)));
      setDevTargetChoice(student.developmentTarget || 2000000);
      setDevPayAmount(0);
      setSelectedMonths([]);
    }
  }, [student, okpTarif]);

  const handleSaveOKP = () => {
    if (okpPayAmount <= 0 || okpPayAmount > okpSisa) {
      showToast('Nominal OKP tidak valid atau melebihi sisa tunggakan.', 'error');
      return;
    }
    const newPaid = currentOkpPaid + okpPayAmount;
    
    onSaveSecondaryPayment(student.id, {
      okpPaid: newPaid
    }, {
      amount: okpPayAmount,
      type: 'Pembayaran OKP (Tahunan)',
      date: new Date().toLocaleString('id-ID')
    });
    showToast(`Pembayaran OKP Rp ${okpPayAmount.toLocaleString('id-ID')} berhasil dicatat.`, 'success');
    onClose();
  };

  const handleSaveDev = () => {
    if (devPayAmount <= 0) {
      showToast('Masukkan nominal cicilan Uang Pengembangan.', 'error');
      return;
    }
    const sisa = Math.max(0, devTargetChoice - currentDevPaid);
    if (devPayAmount > sisa) {
      showToast('Nominal cicilan melebihi sisa target pembayaran.', 'error');
      return;
    }

    const newPaid = currentDevPaid + devPayAmount;
    const historyEntry = {
      amount: devPayAmount,
      date: new Date().toLocaleString('id-ID')
    };

    onSaveSecondaryPayment(student.id, {
      developmentTarget: devTargetChoice,
      developmentPaid: newPaid,
      developmentHistory: [...(student.developmentHistory || []), historyEntry]
    }, {
      amount: devPayAmount,
      type: 'Cicilan Uang Pengembangan',
      date: new Date().toLocaleString('id-ID')
    });
    showToast(`Cicilan Uang Pengembangan Rp ${devPayAmount.toLocaleString('id-ID')} berhasil dicatat.`, 'success');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose} />
      
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden relative z-10 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-[#064e3b] p-6 text-white shrink-0">
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <h2 className="text-xl font-black flex items-center space-x-2">
                <Coins className="w-6 h-6 text-emerald-400" />
                <span>Input Transaksi Pembayaran</span>
              </h2>
              <p className="text-emerald-100 text-sm">
                Siswa: <strong className="text-white">{student.name}</strong> • Kelas: {student.grade}
              </p>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-emerald-800 rounded-xl transition-all cursor-pointer">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Custom Tabs */}
        <div className="flex border-b border-slate-200">
          <button 
            onClick={() => setActiveTab('spp')}
            className={`flex-1 py-3 text-sm font-bold transition-all ${activeTab === 'spp' ? 'text-emerald-700 border-b-2 border-emerald-600 bg-emerald-50' : 'text-slate-500 hover:bg-slate-50'}`}
          >
            SPP Bulanan
          </button>
          <button 
            onClick={() => setActiveTab('okp')}
            className={`flex-1 py-3 text-sm font-bold transition-all ${activeTab === 'okp' ? 'text-indigo-700 border-b-2 border-indigo-600 bg-indigo-50' : 'text-slate-500 hover:bg-slate-50'}`}
          >
            OKP Tahunan
          </button>
          <button 
            onClick={() => setActiveTab('dev')}
            className={`flex-1 py-3 text-sm font-bold transition-all ${activeTab === 'dev' ? 'text-amber-700 border-b-2 border-amber-600 bg-amber-50' : 'text-slate-500 hover:bg-slate-50'}`}
          >
            Uang Pengembangan
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-8">
          
          {/* SECTION SPP */}
          {activeTab === 'spp' && (
            <div className="space-y-4 animate-[fadeIn_0.2s_ease-out]">
              <div className="bg-emerald-50 rounded-2xl border border-emerald-100 p-5 space-y-4">
                <div className="flex justify-between items-center border-b border-emerald-200 pb-3">
                  <h3 className="font-extrabold text-emerald-900 flex items-center space-x-2">
                    <Calendar className="w-5 h-5 text-emerald-600" />
                    <span>Pembayaran SPP Bulanan</span>
                  </h3>
                </div>
                
                <div className="text-sm space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-600 font-bold">Tarif SPP Bulanan:</span>
                    <span className="font-mono font-black text-slate-800">Rp {monthlyFee.toLocaleString('id-ID')}</span>
                  </div>
                  
                  <div className="pt-2">
                    <span className="text-xs font-bold text-slate-500 mb-2 block">Pilih Bulan (Klik untuk memilih)</span>
                    <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                      {SHORT_MONTHS.map((m) => {
                        const isPaid = student.paymentHistory?.includes(m) || student.monthlyPayments?.[m] !== undefined;
                        const isSelected = selectedMonths.includes(m);
                        
                        let btnClass = "bg-white border border-slate-200 text-slate-600 hover:border-emerald-300";
                        if (isPaid) {
                          btnClass = "bg-emerald-100 border-emerald-200 text-emerald-800 opacity-60 cursor-not-allowed";
                        } else if (isSelected) {
                          btnClass = "bg-emerald-600 border-emerald-700 text-white shadow-inner";
                        }
                        
                        return (
                          <button
                            key={m}
                            type="button"
                            disabled={isPaid}
                            onClick={() => handleToggleMonth(m)}
                            className={`py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${btnClass}`}
                          >
                            {m}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  
                  <div className="mt-4 pt-4 border-t border-emerald-200 flex justify-between items-end">
                    <div>
                      <span className="text-xs font-bold text-slate-500">Total Nominal:</span>
                      <p className="text-xl font-black font-mono text-emerald-700">Rp {sppTotalAmount.toLocaleString('id-ID')}</p>
                    </div>
                    <button
                      type="button"
                      disabled={selectedMonths.length === 0}
                      onClick={handleSaveSPP}
                      className="bg-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-emerald-700 text-white font-bold py-2.5 px-6 rounded-xl text-sm transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
                    >
                      <CheckCircle className="w-4 h-4" />
                      <span>Bayar SPP</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SECTION OKP */}
          {activeTab === 'okp' && (
            <div className="space-y-4 animate-[fadeIn_0.2s_ease-out]">
              <div className="bg-indigo-50 rounded-2xl border border-indigo-100 p-5 space-y-4">
                <div className="flex justify-between items-center border-b border-indigo-200 pb-3">
                  <h3 className="font-extrabold text-indigo-900 flex items-center space-x-2">
                    <FileText className="w-5 h-5 text-indigo-600" />
                    <span>Pembayaran OKP (Tahunan)</span>
                  </h3>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${okpStatus === 'Lunas' ? 'bg-indigo-200 text-indigo-800' : 'bg-rose-200 text-rose-900'}`}>
                    Status: {okpStatus}
                  </span>
                </div>
                
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="bg-white p-3 rounded-xl border border-slate-200">
                    <span className="text-slate-500 block text-xs font-bold">Tarif OKP Tahunan ({isSD ? 'SD' : 'MTs'})</span>
                    <span className="font-mono font-bold text-slate-800">Rp {okpTarif.toLocaleString('id-ID')}</span>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-slate-200">
                    <span className="text-slate-500 block text-xs font-bold">Sisa Tunggakan OKP</span>
                    <span className={`font-mono font-bold ${okpSisa > 0 ? 'text-rose-600' : 'text-indigo-600'}`}>
                      Rp {okpSisa.toLocaleString('id-ID')}
                    </span>
                  </div>
                </div>

                {okpSisa > 0 && (
                  <div className="flex flex-col sm:flex-row items-end gap-3 mt-2">
                    <div className="flex-1 w-full space-y-1">
                      <label className="text-xs font-bold text-indigo-800">Nominal Pembayaran OKP</label>
                      <div className="relative">
                        <span className="absolute left-3 top-2 text-slate-400 font-bold">Rp</span>
                        <input 
                          type="number"
                          value={okpPayAmount}
                          onChange={(e) => setOkpPayAmount(Number(e.target.value))}
                          className="w-full bg-white border border-indigo-300 focus:border-indigo-500 rounded-xl py-2 pl-9 pr-4 text-sm font-bold font-mono focus:outline-none"
                        />
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleSaveOKP}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-6 rounded-xl text-sm transition-all shadow-sm w-full sm:w-auto cursor-pointer flex items-center justify-center gap-1"
                    >
                      <CheckCircle className="w-4 h-4" />
                      <span>Bayar OKP</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SECTION UANG PENGEMBANGAN */}
          {activeTab === 'dev' && (
            <div className="space-y-4 animate-[fadeIn_0.2s_ease-out]">
              <div className="bg-amber-50 rounded-2xl border border-amber-100 p-5 space-y-4">
                <div className="flex justify-between items-center border-b border-amber-200 pb-3">
                  <h3 className="font-extrabold text-amber-900 flex items-center space-x-2">
                    <TrendingUp className="w-5 h-5 text-amber-600" />
                    <span>Pembayaran Uang Pengembangan</span>
                  </h3>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-bold text-amber-800 block mb-1">Target Nominal (Pilih Salah Satu)</label>
                    <div className="flex flex-wrap gap-2">
                      {[2000000, 2500000, 3000000].map(val => (
                        <button
                          key={val}
                          type="button"
                          onClick={() => setDevTargetChoice(val)}
                          className={`px-4 py-2 rounded-xl text-xs font-bold font-mono border cursor-pointer transition-all ${
                            devTargetChoice === val 
                            ? 'bg-amber-500 text-white border-amber-600 shadow-md' 
                            : 'bg-white text-slate-600 border-slate-300 hover:bg-amber-100'
                          }`}
                        >
                          Rp {val.toLocaleString('id-ID')}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm mt-2">
                    <div className="bg-white p-3 rounded-xl border border-slate-200">
                      <span className="text-slate-500 block text-xs font-bold">Total Sudah Masuk</span>
                      <span className="font-mono font-bold text-emerald-600">Rp {currentDevPaid.toLocaleString('id-ID')}</span>
                    </div>
                    <div className="bg-white p-3 rounded-xl border border-slate-200">
                      <span className="text-slate-500 block text-xs font-bold">Sisa Target</span>
                      <span className="font-mono font-bold text-rose-600">Rp {devSisa.toLocaleString('id-ID')}</span>
                    </div>
                  </div>

                  {/* History Cicilan */}
                  {student.developmentHistory && student.developmentHistory.length > 0 && (
                    <div className="bg-white rounded-xl border border-slate-200 p-3 mt-2">
                      <span className="text-xs font-bold text-slate-600 block mb-2">Riwayat Cicilan:</span>
                      <div className="space-y-1.5 max-h-24 overflow-y-auto pr-2">
                        {student.developmentHistory.map((h, i) => (
                          <div key={i} className="flex justify-between items-center text-[11px] bg-slate-50 p-2 rounded-lg border border-slate-100">
                            <span className="text-slate-500">{h.date}</span>
                            <span className="font-mono font-bold text-emerald-700">+ Rp {h.amount.toLocaleString('id-ID')}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {devSisa > 0 && (
                    <div className="flex flex-col sm:flex-row items-end gap-3 mt-2 border-t border-amber-200 pt-3">
                      <div className="flex-1 w-full space-y-1">
                        <label className="text-xs font-bold text-amber-900">Input Nominal Cicilan Baru</label>
                        <div className="relative">
                          <span className="absolute left-3 top-2 text-slate-400 font-bold">Rp</span>
                          <input 
                            type="number"
                            value={devPayAmount}
                            onChange={(e) => setDevPayAmount(Number(e.target.value))}
                            className="w-full bg-white border border-amber-300 focus:border-amber-500 rounded-xl py-2 pl-9 pr-4 text-sm font-bold font-mono focus:outline-none"
                            placeholder="Contoh: 500000"
                          />
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={handleSaveDev}
                        className="bg-amber-600 hover:bg-amber-700 text-white font-bold py-2 px-6 rounded-xl text-sm transition-all shadow-sm w-full sm:w-auto cursor-pointer flex items-center justify-center gap-1"
                      >
                        <Save className="w-4 h-4" />
                        <span>Catat Cicilan</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

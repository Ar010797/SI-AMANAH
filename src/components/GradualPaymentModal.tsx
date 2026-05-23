/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  X, 
  Coins, 
  Calendar, 
  Save, 
  Sparkles, 
  CheckCircle, 
  AlertCircle, 
  TrendingUp,
  Sliders,
  HelpCircle,
  RefreshCw
} from 'lucide-react';
import { Student, SchoolProfile } from '../types';

interface GradualPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: Student | null;
  schoolProfile: SchoolProfile;
  onSaveGradualPayment: (
    studentId: string, 
    updatedFields: { 
      customSppFee?: number; 
      monthlyPayments: Record<string, number>; 
      paymentHistory: string[];
      sppStatus: 'Lunas' | 'Menunggak';
      outstandingMonths: number;
    },
    paymentAmountLog: number,
    paymentMonthLog: string
  ) => void;
  showToast: (msg: string, type: 'success' | 'info' | 'error') => void;
}

const BILLING_MONTHS = [
  'Januari 2026',
  'Februari 2026',
  'Maret 2026',
  'April 2026',
  'Mei 2026'
];

export default function GradualPaymentModal({
  isOpen,
  onClose,
  student,
  schoolProfile,
  onSaveGradualPayment,
  showToast
}: GradualPaymentModalProps) {
  
  if (!isOpen || !student) return null;

  const standardFee = schoolProfile.sppFee;
  const [customSppFee, setCustomSppFee] = useState<number>(student.customSppFee || 0);
  const effectiveFee = customSppFee > 0 ? customSppFee : standardFee;

  // Local copy of monthly payments to manipulate
  const [monthlyPayments, setMonthlyPayments] = useState<Record<string, number>>({});
  
  // Specific month entry state
  const [specificMonth, setSpecificMonth] = useState<string>('Mei 2026');
  const [specificAmount, setSpecificAmount] = useState<number>(effectiveFee);

  // Auto-allocation lump sum state
  const [lumpSumAmount, setLumpSumAmount] = useState<number>(effectiveFee);

  // Load student's existing monthly payments and custom fee on open
  useEffect(() => {
    if (student) {
      const studentEffectiveFee = student.customSppFee || standardFee;
      setCustomSppFee(student.customSppFee || 0);
      
      const initialPayments: Record<string, number> = { ...(student.monthlyPayments || {}) };
      
      if (student.sppStatus === 'Lunas') {
        // Assume all billing months are fully paid
        BILLING_MONTHS.forEach(m => {
          if (initialPayments[m] === undefined) {
            initialPayments[m] = studentEffectiveFee;
          }
        });
      } else {
        // Menunggak: Reconstruct based on existing history or outstanding months counts
        BILLING_MONTHS.forEach(m => {
          if (student.paymentHistory.includes(m)) {
            if (initialPayments[m] === undefined || initialPayments[m] === 0) {
              initialPayments[m] = studentEffectiveFee;
            }
          } else {
            if (initialPayments[m] === undefined) {
              initialPayments[m] = 0;
            }
          }
        });
        
        // If they have no detailed record objects yet, assume the last N months equal to outstandingMonths are unpaid (Rp 0)
        const hasNoPriorRecords = Object.keys(student.monthlyPayments || {}).length === 0;
        if (hasNoPriorRecords) {
          const unpaidCount = student.outstandingMonths;
          BILLING_MONTHS.forEach(m => {
            initialPayments[m] = studentEffectiveFee;
          });
          for (let i = 0; i < unpaidCount; i++) {
            const index = BILLING_MONTHS.length - 1 - i;
            if (index >= 0) {
              initialPayments[BILLING_MONTHS[index]] = 0;
            }
          }
        }
      }
      
      setMonthlyPayments(initialPayments);
      setSpecificAmount(studentEffectiveFee);
      setLumpSumAmount(studentEffectiveFee);
    }
  }, [student, standardFee]);

  // Handle custom fee rate update
  const handleUpdateCustomSppFee = (val: number) => {
    const parsed = Math.max(0, val);
    setCustomSppFee(parsed);
    // Auto-save the custom fee adjustment instantly to keep state in sync
    recalculateStatusAndSave(monthlyPayments, parsed, 0, 'Ubah Tarif SPP');
  };

  // Re-calculate the general outstanding months & status based on payments
  const recalculateStatusAndSave = (
    currentPayments: Record<string, number>, 
    newRate: number,
    logAmount: number,
    logMonth: string
  ) => {
    const rate = newRate > 0 ? newRate : standardFee;
    
    // Identify fully paid months
    const completedMonths: string[] = [];
    BILLING_MONTHS.forEach(m => {
      const paid = currentPayments[m] || 0;
      if (paid >= rate) {
        completedMonths.push(m);
      }
    });

    // Check months that are unpaid (less than rate)
    let outstandingCount = 0;
    BILLING_MONTHS.forEach(m => {
      const paid = currentPayments[m] || 0;
      if (paid < rate) {
        outstandingCount++;
      }
    });

    const finalStatus = outstandingCount === 0 ? 'Lunas' : 'Menunggak';

    onSaveGradualPayment(
      student.id,
      {
        customSppFee: newRate > 0 ? newRate : undefined,
        monthlyPayments: currentPayments,
        paymentHistory: completedMonths,
        sppStatus: finalStatus,
        outstandingMonths: outstandingCount
      },
      logAmount,
      logMonth
    );
  };

  // Specific single month manual payment handler
  const handlePaySpecificMonth = (e: React.FormEvent) => {
    e.preventDefault();
    if (specificAmount <= 0) {
      showToast('Masukkan jumlah pembayaran yang valid di atas Rp 0!', 'error');
      return;
    }

    const previousAmount = monthlyPayments[specificMonth] || 0;
    const currentPaidSum = previousAmount + specificAmount;
    
    const updatedPayments = {
      ...monthlyPayments,
      [specificMonth]: currentPaidSum
    };

    setMonthlyPayments(updatedPayments);
    
    const newlyMet = currentPaidSum >= effectiveFee && previousAmount < effectiveFee;
    
    recalculateStatusAndSave(updatedPayments, customSppFee, specificAmount, specificMonth);
    
    if (newlyMet) {
      showToast(`Alhamdulillah! Pembayaran Rp ${specificAmount.toLocaleString('id-ID')} berhasil. SPP ${specificMonth} kini LUNAS!`, 'success');
    } else {
      showToast(`Pencatatan Berhasil! Masuk Rp ${specificAmount.toLocaleString('id-ID')} untuk ${specificMonth}.`, 'info');
    }

    setSpecificAmount(effectiveFee);
  };

  // Lump Sum auto allocation logic! Fulfills oldest unpaid month first.
  const handleLumpSumAllocation = (e: React.FormEvent) => {
    e.preventDefault();
    if (lumpSumAmount <= 0) {
      showToast('Masukkan nominal lump sum yang valid!', 'error');
      return;
    }

    let remainingFunds = lumpSumAmount;
    const updatedPayments = { ...monthlyPayments };
    const newlyCompletedMonths: string[] = [];

    // Chronologically distribute starting from the oldest billing month
    for (const m of BILLING_MONTHS) {
      if (remainingFunds <= 0) break;

      const alreadyPaid = updatedPayments[m] || 0;
      if (alreadyPaid < effectiveFee) {
        const neededToComplete = effectiveFee - alreadyPaid;
        if (remainingFunds >= neededToComplete) {
          updatedPayments[m] = effectiveFee;
          remainingFunds -= neededToComplete;
          newlyCompletedMonths.push(m);
        } else {
          updatedPayments[m] = alreadyPaid + remainingFunds;
          remainingFunds = 0;
        }
      }
    }

    if (remainingFunds > 0) {
      showToast(`Seluruh tagihan sudah lunas! Sisa uang Rp ${remainingFunds.toLocaleString('id-ID')} dikembalikan atau disimpan sebagai kas lebih.`, 'info');
    }

    setMonthlyPayments(updatedPayments);
    recalculateStatusAndSave(updatedPayments, customSppFee, lumpSumAmount, 'Rapel Otomatis');

    if (newlyCompletedMonths.length > 0) {
      showToast(`Alhamdulillah! Berhasil mangalokasikan Rp ${lumpSumAmount.toLocaleString('id-ID')}. Bulan yang sukses LUNAS: ${newlyCompletedMonths.join(', ')}!`, 'success');
    } else {
      showToast(`Pencatatan berhasil! Dana Rp ${lumpSumAmount.toLocaleString('id-ID')} dialokasikan ke sisa tunggakan secara bertahap.`, 'info');
    }

    setLumpSumAmount(effectiveFee);
  };

  return (
    <div className="fixed inset-0 bg-[#022c22]/70 backdrop-blur-sm shadow-2xl flex items-center justify-center p-4 z-50 overflow-y-auto animate-[fadeIn_0.2s_ease]">
      
      {/* Background logo subtle watermark */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0 overflow-hidden">
        {schoolProfile.watermarkImage ? (
          <img
            src={schoolProfile.watermarkImage}
            alt="Watermark"
            className="h-1/2 object-contain opacity-5 select-none"
            referrerPolicy="no-referrer"
          />
        ) : (
          <span className="text-white/5 font-black text-6xl md:text-8xl tracking-[0.2em] select-none text-center">
            {schoolProfile.watermarkText || schoolProfile.name}
          </span>
        )}
      </div>

      <div className="relative bg-white border border-slate-200 w-full max-w-5xl rounded-3xl overflow-hidden shadow-2xl z-10 my-8">
        
        {/* Modal Header banner */}
        <div className="bg-gradient-to-r from-emerald-800 to-teal-700 p-6 text-white flex items-center justify-between">
          <div className="space-y-1">
            <div className="inline-flex items-center space-x-1 bg-emerald-900/60 px-2.5 py-0.5 rounded-full text-[10px] font-bold text-amber-300">
              <Coins className="w-3.5 h-3.5" />
              <span>Pencatatan SPP Bertahap (Instalment Engine)</span>
            </div>
            <h3 className="text-lg md:text-xl font-black tracking-tight mt-1">
              {student.name} <span className="font-mono text-xs text-emerald-200">({student.id})</span>
            </h3>
            <p className="text-xs text-emerald-100/80">
              Kelas: {student.grade} • Wali Murid: {student.parentName}
            </p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-white/10 rounded-full transition-colors text-white cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Modal Body Container with customized grids */}
        <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-100 max-h-[75vh] overflow-y-auto">
          
          {/* LEFT PANEL: Customize Student Fee Rates & Active Status Tracker (7 cols) */}
          <div className="lg:col-span-7 p-6 space-y-6">
            
            {/* Custom SPP Fee Setter ("tidak sama sppnya") */}
            <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-slate-700 flex items-center space-x-1.5 uppercase">
                  <Sliders className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Kustomisasi Tarif SPP Siswa Ini</span>
                </span>
                <span className="text-[10px] text-slate-400 font-bold">SPP Bervariasi</span>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Ubah nominal tarif khusus jika murid ini mendapatkan potongan, bantuan, beasiswa, atau ketetapan khusus yang berbeda dari standar sekolah umum.
              </p>

              <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-1">
                <div className="relative flex-1">
                  <span className="absolute left-3 top-2 px-1 text-slate-400 font-mono text-xs font-extrabold border-r border-slate-200 pr-2">Rp</span>
                  <input
                    type="number"
                    value={customSppFee === 0 ? '' : customSppFee}
                    onChange={(e) => handleUpdateCustomSppFee(parseInt(e.target.value) || 0)}
                    placeholder={`Mengikuti Standar: Rp ${standardFee.toLocaleString('id-ID')}`}
                    className="w-full pl-12 pr-4 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div className="text-right shrink-0">
                  <p className="text-[10px] font-bold text-slate-400">Tarif Aktif Saat Ini:</p>
                  <p className="text-xs font-black text-emerald-800 font-mono">
                    Rp {effectiveFee.toLocaleString('id-ID')} <span className="text-[10px] text-slate-400 font-bold">/ Bulan</span>
                  </p>
                </div>
              </div>
            </div>

            {/* Step-by-Step Monthly Payment List Ledger */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-black text-slate-700 uppercase tracking-wider flex items-center space-x-1">
                  <Calendar className="w-4 h-4 text-emerald-600" />
                  <span>Rincian Pembayaran Per Bulan Anggaran</span>
                </h4>
                <div className="text-[10px] bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded font-black font-mono">
                  {student.outstandingMonths === 0 ? 'STATUS: LUNAS SEMUA' : `${student.outstandingMonths} BULAN TUNGGAKAN`}
                </div>
              </div>

              {/* Grid of billing months status */}
              <div className="space-y-2.5">
                {BILLING_MONTHS.map(month => {
                  const paid = monthlyPayments[month] || 0;
                  const isPaidFull = paid >= effectiveFee;
                  const percent = Math.min(100, Math.round((paid / effectiveFee) * 100));
                  const isPartiallyPaid = paid > 0 && paid < effectiveFee;

                  return (
                    <div 
                      key={month} 
                      className={`p-3.5 rounded-xl border transition-all flex flex-col justify-between gap-3 ${
                        isPaidFull 
                          ? 'bg-emerald-50/75 border-emerald-250 text-emerald-950' 
                          : isPartiallyPaid 
                            ? 'bg-amber-50/70 border-amber-250 text-amber-950'
                            : 'bg-slate-50/40 border-slate-100 text-slate-800'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        {/* Month Info Label */}
                        <div className="space-y-0.5">
                          <span className="text-xs font-extrabold block">{month}</span>
                          <div className="flex items-center space-x-1.5">
                            {isPaidFull ? (
                              <span className="text-[8px] bg-emerald-600 text-white font-extrabold px-1.5 py-0.5 rounded uppercase flex items-center space-x-0.5">
                                <CheckCircle className="w-2.5 h-2.5 text-white" />
                                <span>LUNAS</span>
                              </span>
                            ) : isPartiallyPaid ? (
                              <span className="text-[8px] bg-amber-500 text-white font-extrabold px-1.5 py-0.5 rounded uppercase flex items-center space-x-0.5">
                                <AlertCircle className="w-2.5 h-2.5 text-white" />
                                <span>DICICIL ({percent}%)</span>
                              </span>
                            ) : (
                              <span className="text-[8px] bg-slate-300 text-slate-700 font-extrabold px-1.5 py-0.5 rounded uppercase">
                                BELUM BAYAR
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Interactive Manual Recording Inputs & Action buttons */}
                        <div className="flex flex-wrap items-center gap-2">
                          {/* Direct Manual Input Field */}
                          <div className="relative">
                            <span className="absolute left-2 top-1.5 text-[10px] font-mono text-slate-400 font-black">Rp</span>
                            <input
                              type="number"
                              value={paid || 0}
                              onChange={(e) => {
                                const val = Math.max(0, parseInt(e.target.value) || 0);
                                const updatedPayments = {
                                  ...monthlyPayments,
                                  [month]: val
                                };
                                setMonthlyPayments(updatedPayments);
                                recalculateStatusAndSave(updatedPayments, customSppFee, val, month);
                              }}
                              className="text-xs font-mono font-bold pl-7 pr-2 py-1 bg-white border border-slate-200 rounded-lg w-28 text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-right font-mono"
                            />
                          </div>

                          {/* Fast SET LUNAS trigger */}
                          {!isPaidFull && (
                            <button
                              type="button"
                              onClick={() => {
                                const updatedPayments = {
                                  ...monthlyPayments,
                                  [month]: effectiveFee
                                };
                                setMonthlyPayments(updatedPayments);
                                recalculateStatusAndSave(updatedPayments, customSppFee, effectiveFee, month);
                                showToast(`SPP ${month} berhasil diset LUNAS (Rp ${effectiveFee.toLocaleString('id-ID')})!`, 'success');
                              }}
                              className="px-2 py-1.5 text-[9px] bg-emerald-600 hover:bg-emerald-700 font-black text-white rounded-lg uppercase cursor-pointer transition-all flex items-center space-x-0.5"
                            >
                              <CheckCircle className="w-2.5 h-2.5" />
                              <span>Set Lunas</span>
                            </button>
                          )}

                          {/* Fast RESET trigger */}
                          {paid > 0 && (
                            <button
                              type="button"
                              onClick={() => {
                                const updatedPayments = {
                                  ...monthlyPayments,
                                  [month]: 0
                                };
                                setMonthlyPayments(updatedPayments);
                                recalculateStatusAndSave(updatedPayments, customSppFee, 0, month);
                                showToast(`Pembayaran SPP ${month} dikosongkan (Rp 0).`, 'info');
                              }}
                              className="px-2 py-1.5 text-[9px] bg-rose-50 hover:bg-rose-150 text-rose-700 border border-rose-200 font-bold rounded-lg uppercase cursor-pointer transition-all flex items-center space-x-0.5"
                            >
                              <RefreshCw className="w-2.5 h-2.5 text-rose-600" />
                              <span>Kosong</span>
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Micro Progress Bar of Payment */}
                      <div className="w-full bg-slate-200/80 h-1.5 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all duration-300 ${isPaidFull ? 'bg-emerald-600' : isPartiallyPaid ? 'bg-amber-500' : 'bg-slate-300'}`}
                          style={{ width: `${percent}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>

          {/* RIGHT PANEL: Input Forms for Gradual manual execution (5 cols) */}
          <div className="lg:col-span-5 p-6 bg-slate-50/40 space-y-6">
            
            <div className="space-y-4">
              <h4 className="text-xs font-black text-slate-700 uppercase tracking-widest pb-2 border-b border-slate-100 flex items-center space-x-1.5">
                <TrendingUp className="w-4 h-4 text-emerald-600" />
                <span>OPSI INPUT PEMBAYARAN MANUAL</span>
              </h4>

              {/* METHOD 1: specific single month grad payment */}
              <form onSubmit={handlePaySpecificMonth} className="bg-white p-4 rounded-2xl border border-slate-200/60 shadow-xs space-y-3">
                <div className="flex items-center space-x-1.5 text-xs font-bold text-slate-700 uppercase">
                  <Calendar className="w-4 h-4 text-emerald-600" />
                  <span>Opsi A: Bayar Spesifik Per Bulan</span>
                </div>
                <p className="text-[10px] text-slate-500 leading-relaxed">
                  Gunakan jika murid mengangsur pembayaran SPP untuk satu bulan anggaran tertentu secara bertahap.
                </p>

                <div className="space-y-2 pt-1">
                  {/* Select target month */}
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 block mb-1">Pilih Bulan Target</label>
                    <select
                      value={specificMonth}
                      onChange={(e) => {
                        setSpecificMonth(e.target.value);
                        const paid = monthlyPayments[e.target.value] || 0;
                        const remainder = Math.max(0, effectiveFee - paid);
                        setSpecificAmount(remainder > 0 ? remainder : effectiveFee);
                      }}
                      className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 rounded-lg focus:outline-none"
                    >
                      {BILLING_MONTHS.map(m => (
                        <option key={m} value={m}>{m}</option>
                      ))}
                    </select>
                  </div>

                  {/* Input cash amount */}
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 block mb-1">Jumlah Uang Masuk (Rp)</label>
                    <div className="relative">
                      <span className="absolute left-2.5 top-1.5 text-[11px] font-mono text-slate-400 font-bold">Rp</span>
                      <input
                        type="number"
                        required
                        value={specificAmount === 0 ? '' : specificAmount}
                        onChange={(e) => setSpecificAmount(Math.max(0, parseInt(e.target.value) || 0))}
                        placeholder="Contoh: 100000"
                        className="w-full pl-8 pr-12 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono font-bold text-slate-800"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const paid = monthlyPayments[specificMonth] || 0;
                          const remaining = Math.max(0, effectiveFee - paid);
                          setSpecificAmount(remaining > 0 ? remaining : effectiveFee);
                        }}
                        className="absolute right-2 top-1.5 text-[9px] bg-emerald-50 hover:bg-emerald-100 text-[#064e3b] px-1.5 py-0.5 rounded font-black cursor-pointer uppercase"
                        title="Set sisa tagihan bulan ini"
                      >
                        Sisa
                      </button>
                    </div>
                  </div>

                  {/* Add record button */}
                  <button
                    type="submit"
                    className="w-full py-2 bg-[#059669] hover:bg-emerald-600 text-white rounded-xl text-xs font-extrabold tracking-wide transition-all shadow-sm flex items-center justify-center space-x-1.5 cursor-pointer mt-1"
                  >
                    <Save className="w-4 h-4 text-amber-300" />
                    <span>Catat Pembayaran Spesifik</span>
                  </button>
                </div>
              </form>

              {/* METHOD 2: Lump sum auto allocation (rapel otomatis & tunggakan lama lunas) */}
              <form onSubmit={handleLumpSumAllocation} className="bg-white p-4 rounded-2xl border border-slate-200/60 shadow-xs space-y-3">
                <div className="flex items-center space-x-1.5 text-xs font-bold text-slate-700 uppercase">
                  <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" />
                  <span>Opsi B: Alokasi Rapel Otomatis</span>
                </div>
                <p className="text-[10px] text-slate-500 leading-relaxed">
                  Sangat praktis! Input jumlah uang bayar besar di akhir, dan sistem akan mengalokasikannya secara berurutan untuk melunasi bulan-bulan tertua yang belum terlunasi.
                </p>

                <div className="space-y-2 pt-1">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 block mb-1">Total Nominal Rapel (Rp)</label>
                    <div className="relative">
                      <span className="absolute left-2.5 top-1.5 text-[11px] font-mono text-slate-400 font-bold">Rp</span>
                      <input
                        type="number"
                        required
                        value={lumpSumAmount === 0 ? '' : lumpSumAmount}
                        onChange={(e) => setLumpSumAmount(Math.max(0, parseInt(e.target.value) || 0))}
                        placeholder="Contoh: 500000"
                        className="w-full pl-8 pr-4 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono font-bold text-slate-800"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2 bg-gradient-to-r from-emerald-800 to-teal-700 hover:from-emerald-900 hover:to-teal-800 text-white rounded-xl text-xs font-black tracking-wide transition-all shadow-md flex items-center justify-center space-x-1.5 cursor-pointer mt-1"
                  >
                    <Coins className="w-4 h-4 text-amber-300" />
                    <span>Sebarkan Dana Otomatis &gt;&gt;</span>
                  </button>
                </div>
              </form>

            </div>

            {/* Quick tips about standard minimum spp auto verify */}
            <div className="bg-emerald-50/70 border border-emerald-200 p-4 rounded-2xl text-[10px] leading-relaxed text-[#064e3b] space-y-1.5">
              <span className="font-extrabold uppercase tracking-wide flex items-center space-x-1">
                <HelpCircle className="w-3.5 h-3.5 shrink-0" />
                <span>Verifikasi Lunas Otomatis</span>
              </span>
              <p>
                Sistem secara otomatis mengubah kolektabilitas status murid ke <strong>Lunas</strong> apabila semua bulan aktif sudah terpenuhi penuh. Setiap kali total cicilan bulan mencukupi kuota minimal SPP {student.name}, status bulan tersebut langsung terverifikasi hijau lunas secara instan.
              </p>
            </div>

          </div>

        </div>

        {/* Modal Footer actions */}
        <div className="bg-slate-50 px-6 py-4 border-t border-slate-100 flex items-center justify-between">
          <span className="text-[10px] text-slate-400 font-bold">
            SI-AMANAH Miftahussalam Digital Payment Engine
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold rounded-xl transition-colors cursor-pointer"
          >
            Selesai & Tutup
          </button>
        </div>

      </div>
    </div>
  );
}

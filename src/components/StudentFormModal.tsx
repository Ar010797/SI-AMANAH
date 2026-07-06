/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { X, Sparkles, AlertTriangle } from 'lucide-react';
import { Student, SchoolProfile } from '../types';
import { GRADES } from '../data/mockData';

interface StudentFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (student: Student) => void;
  editingStudent: Student | null;
  schoolProfile: SchoolProfile;
}

export default function StudentFormModal({
  isOpen,
  onClose,
  onSave,
  editingStudent,
  schoolProfile
}: StudentFormModalProps) {
  const [id, setId] = useState('');
  const [name, setName] = useState('');
  const [grade, setGrade] = useState('Kelas 1');
  const [gender, setGender] = useState<'Laki-laki' | 'Perempuan'>('Laki-laki');
  const [parentName, setParentName] = useState('');
  const [parentPhone, setParentPhone] = useState('0812');
  const [sppStatus, setSppStatus] = useState<'Lunas' | 'Menunggak'>('Lunas');
  const [outstandingMonths, setOutstandingMonths] = useState(0);
  const [paymentHistory, setPaymentHistory] = useState<string[]>([]);
  const [customSppFee, setCustomSppFee] = useState<number>(0);
  const [okpPaid, setOkpPaid] = useState<number>(0);
  const [devPaid, setDevPaid] = useState<number>(0);

  // Sync edit values
  useEffect(() => {
    if (editingStudent) {
      setId(editingStudent.id);
      setName(editingStudent.name);
      setGrade(editingStudent.grade);
      setGender(editingStudent.gender);
      setParentName(editingStudent.parentName);
      setParentPhone(editingStudent.parentPhone);
      setSppStatus(editingStudent.sppStatus);
      setOutstandingMonths(editingStudent.outstandingMonths);
      setCustomSppFee(editingStudent.customSppFee || 0);
      setOkpPaid(editingStudent.okpPaid || 0);
      setDevPaid(editingStudent.developmentPaid || 0);
      setPaymentHistory(editingStudent.paymentHistory || []);
    } else {
      // Clear inputs for new student
      setId(Math.floor(1000 + Math.random() * 8999).toString()); // random NIS
      setName('');
      setGrade('Kelas 1');
      setGender('Laki-laki');
      setParentName('');
      setParentPhone('08');
      setSppStatus('Lunas');
      setOutstandingMonths(0);
      setCustomSppFee(0);
      setOkpPaid(0);
      setDevPaid(0);
      setPaymentHistory([]);
    }
  }, [editingStudent, isOpen]);

  // Handle SPP Status change helper
  const handleStatusChange = (val: 'Lunas' | 'Menunggak') => {
    setSppStatus(val);
    if (val === 'Lunas') {
      setOutstandingMonths(0);
    } else if (outstandingMonths === 0) {
      setOutstandingMonths(1);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    
    onSave({
      id,
      name,
      grade,
      gender,
      parentName,
      parentPhone,
      sppStatus,
      outstandingMonths: sppStatus === 'Lunas' ? 0 : outstandingMonths,
      customSppFee: customSppFee > 0 ? customSppFee : undefined,
      okpPaid,
      developmentPaid: devPaid,
      paymentHistory
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-[#022c22]/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      
      {/* Absolute Centered Watermark with 10% Opacity */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0 overflow-hidden">
        {schoolProfile.watermarkImage ? (
          <img
            src={schoolProfile.watermarkImage}
            alt="Watermark"
            className="h-1/2 object-contain opacity-5 select-none"
            referrerPolicy="no-referrer"
          />
        ) : (
          <span className="text-white/10 font-black text-6xl md:text-8xl tracking-[0.2em] select-none text-center uppercase">
            {schoolProfile.watermarkText || schoolProfile.name}
          </span>
        )}
      </div>

      <div className="relative bg-white border border-emerald-600/20 w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl z-10 animate-[bounce_0.25s_ease-out_1]">
        
        {/* Header decoration */}
        <div className="bg-[#064e3b] text-white p-5 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-5 h-5 text-amber-400" />
            <h3 className="font-extrabold text-sm md:text-base tracking-wide">
              {editingStudent ? 'Sunting Berkas Akademik' : 'Pencatatan Siswa Baru'}
            </h3>
          </div>
          <button 
            type="button"
            onClick={onClose}
            className="text-emerald-100 hover:text-white hover:bg-emerald-990 p-1.5 rounded-lg transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form elements */}
        <form onSubmit={handleFormSubmit} className="p-6 space-y-4">
          
          <div className="grid grid-cols-2 gap-4">
            {/* NIS input */}
            <div>
              <label className="block text-slate-500 font-bold text-[11px] uppercase tracking-wider mb-1">
                NIS (Nomor Induk Siswa)
              </label>
              <input
                type="text"
                required
                disabled={!!editingStudent}
                value={id}
                onChange={(e) => setId(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 disabled:bg-slate-100 disabled:text-slate-400 focus:border-emerald-500 rounded-xl py-2 px-3 text-xs md:text-sm focus:outline-none"
                placeholder="cth. 1025"
              />
            </div>

            {/* Nama Siswa */}
            <div>
              <label className="block text-slate-500 font-bold text-[11px] uppercase tracking-wider mb-1">
                Nama Lengkap Siswa
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-500 rounded-xl py-2 px-3 text-xs md:text-sm focus:outline-none"
                placeholder="cth. Fatimah"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Grade Select */}
            <div>
              <label className="block text-slate-500 font-bold text-[11px] uppercase tracking-wider mb-1">
                Tingkat Kelas
              </label>
              <select
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                className="w-full bg-slate-55 border border-slate-200 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 cursor-pointer"
              >
                {GRADES.map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </div>

            {/* Gender Select */}
            <div>
              <label className="block text-slate-500 font-bold text-[11px] uppercase tracking-wider mb-1">
                Jenis Kelamin
              </label>
              <div className="flex space-x-2">
                <button
                  type="button"
                  onClick={() => setGender('Laki-laki')}
                  className={`flex-1 py-1 px-2 text-xs font-bold rounded-lg ${
                    gender === 'Laki-laki' 
                      ? 'bg-[#064e3b] text-white' 
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  Laki-laki
                </button>
                <button
                  type="button"
                  onClick={() => setGender('Perempuan')}
                  className={`flex-1 py-1 px-2 text-xs font-bold rounded-lg ${
                    gender === 'Perempuan' 
                      ? 'bg-[#064e40] text-white' 
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  Perempuan
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Parental Name */}
            <div>
              <label className="block text-slate-500 font-bold text-[11px] uppercase tracking-wider mb-1">
                Nama Orang Tua / Wali
              </label>
              <input
                type="text"
                required
                value={parentName}
                onChange={(e) => setParentName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-500 rounded-xl py-2 px-3 text-xs md:text-sm focus:outline-none"
                placeholder="cth. H. Syarif"
              />
            </div>

            {/* Parent Phone */}
            <div>
              <label className="block text-slate-500 font-bold text-[11px] uppercase tracking-wider mb-1">
                No WhatsApp Wali (cth. 08...)
              </label>
              <input
                type="text"
                required
                value={parentPhone}
                onChange={(e) => setParentPhone(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-500 rounded-xl py-2 px-3 text-xs md:text-sm focus:outline-none"
                placeholder="cth. 08123456789"
              />
            </div>
          </div>

          
          {/* Edit SPP Terbayar (Riwayat) */}
          <div className="border-t border-slate-100 pt-3">
            <label className="block text-slate-500 font-bold text-[11px] uppercase tracking-wider mb-1.5">
              Bulan SPP yang Sudah Lunas
            </label>
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
              {['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'].map(m => {
                const isPaid = paymentHistory.some(ph => ph.includes(m));
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      if (isPaid) {
                        setPaymentHistory(prev => prev.filter(ph => !ph.includes(m)));
                      } else {
                        setPaymentHistory(prev => [...prev, m]);
                      }
                    }}
                    className={`py-1.5 px-2 rounded-lg font-bold text-[10px] transition-all ${
                      isPaid ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                    }`}
                  >
                    {m}
                  </button>
                )
              })}
            </div>
            <p className="text-[10px] text-slate-400 mt-1.5 leading-normal">
              Klik bulan untuk menambah/menghapus tagihan SPP yang sudah lunas (memperbaiki kesalahan input).
            </p>
          </div>

          {/* Edit OKP & Pengembangan Manual */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-500 font-bold text-[11px] uppercase tracking-wider mb-1">
                Koreksi OKP Terbayar (Rp)
              </label>
              <input
                type="number"
                value={okpPaid === 0 ? '' : okpPaid}
                onChange={(e) => setOkpPaid(Math.max(0, parseInt(e.target.value) || 0))}
                className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-500 rounded-xl py-2 px-3 text-xs md:text-sm focus:outline-none"
                placeholder="cth. 500000"
              />
            </div>
            <div>
              <label className="block text-slate-500 font-bold text-[11px] uppercase tracking-wider mb-1">
                Koreksi Uang Dev (Rp)
              </label>
              <input
                type="number"
                value={devPaid === 0 ? '' : devPaid}
                onChange={(e) => setDevPaid(Math.max(0, parseInt(e.target.value) || 0))}
                className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-500 rounded-xl py-2 px-3 text-xs md:text-sm focus:outline-none"
                placeholder="cth. 1000000"
              />
            </div>
          </div>
          
          {/* Tarif SPP Kustom Siswa Ini (Opsional) */}
          <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80 animate-[fadeIn_0.2s_ease-out]">
            <label className="block text-slate-600 font-black text-[10px] uppercase tracking-widest mb-1">
              Tarif SPP Kustom Siswa Ini (Opsional)
            </label>
            <p className="text-[10px] text-slate-400 mb-2 leading-normal">
              Biarkan Rp 0 atau kosong untuk mengikuti nominal standard minimum sekolah: <strong>Rp {schoolProfile.sppFee.toLocaleString('id-ID')}</strong>.
            </p>
            <div className="relative">
              <span className="absolute left-3.5 top-2.5 text-slate-400 font-mono text-xs font-bold">Rp</span>
              <input
                type="number"
                value={customSppFee === 0 ? '' : customSppFee}
                onChange={(e) => setCustomSppFee(Math.max(0, parseInt(e.target.value) || 0))}
                className="w-full pl-10 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold font-mono focus:outline-none focus:ring-1 focus:ring-emerald-555"
                placeholder="cth. 200000"
              />
            </div>
          </div>

          {/* SPP Kepatuhan Status */}
          <div className="border-t border-slate-100 pt-3">
            <label className="block text-slate-500 font-bold text-[11px] uppercase tracking-wider mb-1.5">
              Status Kepatuhan Pembayaran SPP (Periode Berjalan)
            </label>
            <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl border border-slate-200">
              <button
                type="button"
                onClick={() => handleStatusChange('Lunas')}
                className={`py-2 px-3 rounded-lg font-bold text-xs tracking-wide transition-all ${
                  sppStatus === 'Lunas'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-200'
                }`}
              >
                Lunas
              </button>
              <button
                type="button"
                onClick={() => handleStatusChange('Menunggak')}
                className={`py-2 px-3 rounded-lg font-bold text-xs tracking-wide transition-all ${
                  sppStatus === 'Menunggak'
                    ? 'bg-rose-500 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-200'
                }`}
              >
                Menunggak
              </button>
            </div>
          </div>

          {/* Menunggak Detail */}
          {sppStatus === 'Menunggak' && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl space-y-2 animate-[fadeIn_0.2s_ease-out]">
              <div className="flex items-center space-x-1.5 text-xs text-rose-800 font-bold">
                <AlertTriangle className="w-3.5 h-3.5 text-rose-500" />
                <span>Rincian Tunggakan SPP Bulan</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-xs text-slate-600">Durasi Tunggakan:</span>
                <input
                  type="number"
                  min="1"
                  max="12"
                  value={outstandingMonths}
                  onChange={(e) => setOutstandingMonths(parseInt(e.target.value) || 1)}
                  className="w-20 bg-white border border-rose-300 px-2 py-1 rounded text-xs font-mono font-bold focus:outline-none"
                />
                <span className="text-xs text-slate-500 font-bold">Bulan (Rp {schoolProfile.sppFee.toLocaleString('id-ID')} / bulan)</span>
              </div>
              <p className="text-[10px] text-slate-500 leading-relaxed pt-1 font-semibold">
                *Catatan: Harap hubungi orang tua murid segera untuk koordinasi administrasi yang bersahabat.
              </p>
            </div>
          )}

          {/* Buttons CTA */}
          <div className="pt-4 flex items-center justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl cursor-pointer"
            >
              Kembali
            </button>
            <button
              type="submit"
              id="btn_save_student"
              className="py-2.5 px-5 bg-gradient-to-r from-emerald-700 to-emerald-600 hover:from-emerald-600 hover:to-emerald-500 text-white font-bold text-xs rounded-xl shadow-lg transition-all cursor-pointer border border-emerald-500/20"
            >
              Simpan Data Siswa
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}

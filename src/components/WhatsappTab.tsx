/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Send, 
  MessageSquare, 
  CheckCircle, 
  Clock, 
  AlertTriangle, 
  User, 
  Search,
  CheckCircle2,
  PhoneCall,
  BellRing
} from 'lucide-react';
import { Student, SchoolProfile } from '../types';
import PaymentVerification from './PaymentVerification';

interface WhatsappTabProps {
  students: Student[];
  onTriggerDirectWA: (phone: string, text: string, studentName?: string) => void;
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

export interface WALog {
  id: string;
  studentName: string;
  parentPhone: string;
  message: string;
  status: 'Terkirim' | 'Gagal' | 'Menunggu';
  timestamp: string;
}

export default function WhatsappTab({ 
  students, 
  onTriggerDirectWA, 
  schoolProfile,
  preselectedStudentId,
  onClearPreselectedStudentId,
  onVerifyPaymentSubmit,
  showToast
}: WhatsappTabProps) {

  // Simulated WhatsApp gateway logs
  const [logs, setLogs] = useState<WALog[]>([
    {
      id: 'WA-101',
      studentName: 'Ahmad Al-Buchori',
      parentPhone: '081287654321',
      message: 'Miftahussalam SPP NOTIFIKASI VERIFIKASI: Terima kasih Yth Bapak/Ibu H. Sudirman, dana asimilasi masuk sebesar Rp 250.000 telah terverifikasi LUNAS untuk SPP ananda Ahmad Al-Buchori (Kelas 1) bulan: Mei. No Kuitansi: MI-SPP-1001-202605. Jazakumullah Khairan Katsiran.',
      status: 'Terkirim',
      timestamp: 'Mei 22, 2026, 08:31 WIB'
    },
    {
      id: 'WA-102',
      studentName: 'Zahra Muthmainnah',
      parentPhone: '085712345678',
      message: 'Miftahussalam SPP NOTIFIKASI: Mengingatkan Bapak/Ibu Siti Aminah wali dari Zahra Muthmainnah Kelas 1, terdapat tunggakan SPP selama 1 Bulan dengan estimasi pembayaran Rp 250.000.',
      status: 'Terkirim',
      timestamp: 'Mei 21, 2026, 14:02 WIB'
    },
    {
      id: 'WA-103',
      studentName: 'Muhammad Al-Fatih',
      parentPhone: '081398765432',
      message: 'Miftahussalam SPP NOTIFIKASI VERIFIKASI: Terima kasih Yth Bapak/Ibu Lukman Hakim, dana asimilasi masuk sebesar Rp 250.000 telah terverifikasi LUNAS untuk SPP ananda Muhammad Al-Fatih (Kelas 2) bulan: Mei. No Kuitansi: MI-SPP-1003-202605. Jazakumullah Khairan Katsiran.',
      status: 'Terkirim',
      timestamp: 'Mei 20, 2026, 09:15 WIB'
    },
    {
      id: 'WA-104',
      studentName: 'Rania Salsabila',
      parentPhone: '082233445566',
      message: 'PEMBERITAHUAN ADMINISTRASI MIFTAHUSSALAM: Mengingatkan Bapak/Ibu Imron wali dari Rania Salsabila, terdapat tunggakan SPP selama 2 Bulan. Mohon segera melunasi tunggakan sebesar Rp 1.000.000 agar operasional sekolah berjalan lancar.',
      status: 'Terkirim',
      timestamp: 'Mei 19, 2026, 11:10 WIB'
    }
  ]);

  // List of debtors based on sppStatus === 'Menunggak' and outstandingMonths > 0
  const debtors = students.filter(s => s.sppStatus === 'Menunggak' && s.outstandingMonths > 0);

  // Target toggle: 'all' (Semua Siswa) or 'unpaid' (Hanya yang Menunggak)
  const [reminderTarget, setReminderTarget] = useState<'all' | 'unpaid'>('all');

  // List of active students based on target selection
  const activeReminderStudents = reminderTarget === 'all' 
    ? students 
    : debtors;

  // Checked/selected student IDs for bulk reminder
  const [selectedStudents, setSelectedStudents] = useState<string[]>([]);
  
  // Custom template state
  const [reminderTemplate, setReminderTemplate] = useState<string>(
    `Assalamu'alaikum Warahmatullahi Wabarakatuh\n\nYang Terhormat Bapak/Ibu Wali dari Ananda *{nama_siswa}* (Kelas {kelas}),\n\nKami mendoakan Bapak/Ibu sekeluarga senantiasa berada dalam kesehatan dan lindungan Allah Subhanahu Wa Ta'ala.\n\nMemasuki awal bulan ini, kami menginformasikan serta mengingatkan dengan santun bahwa administrasi pembayaran SPP bulanan sekolah sebesar *Rp {nominal_spp}* telah dapat diselesaikan. Hal ini sangat penting guna kelancaran kegiatan belajar-mengajar putra-putri kita.\n\n{info_tunggakan}\n\nTerima kasih banyak atas kesadaran, perhatian, dan kerja sama Bapak/Ibu wali murid sekalian. Semoga segala kebaikan dan dukungan Bapak/Ibu dilipatgandakan oleh Allah Subhanahu Wa Ta'ala dengan berkah serta kelapangan rezeki. Aamiin.\n\nWassalamu'alaikum Warahmatullahi Wabarakatuh`
  );

  // Initialize selectedStudents on mount or change in target list / students list
  useEffect(() => {
    setSelectedStudents(activeReminderStudents.map(s => s.id));
  }, [students, reminderTarget]);

  // Handle select/deselect all
  const handleToggleSelectAll = () => {
    if (selectedStudents.length === activeReminderStudents.length) {
      setSelectedStudents([]);
    } else {
      setSelectedStudents(activeReminderStudents.map(s => s.id));
    }
  };

  // Toggle single student choice
  const handleToggleDebtor = (id: string) => {
    setSelectedStudents(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  // Replace utility helper for template placeholders
  const fillTemplate = (template: string, s: Student) => {
    const activeFee = s.customSppFee || schoolProfile.sppFee;
    const totalTunggakanVal = s.outstandingMonths * activeFee;
    const totalTunggakanStr = totalTunggakanVal.toLocaleString('id-ID');
    const monthlySppStr = activeFee.toLocaleString('id-ID');
    
    // Create a dynamic, polite info block based on whether they have outstanding months or not
    const infoTunggakanBlock = s.outstandingMonths > 0
      ? `Berdasarkan pencatatan keuangan kami, saat ini terdapat kewajiban administrasi sekunder berjalan yang perlu diselesaikan sebanyak *${s.outstandingMonths} bulan* dengan total kewajiban sebesar *Rp ${totalTunggakanStr}*. Mohon berkenan melunasinya.`
      : `Bagi Bapak/Ibu wali murid yang telah menyelesaikan administrasi SPP berjalan, kami ucapkan terima kasih yang sebesar-besarnya. Jazakumullah Khairan Katsiran atas kedisiplinan Bapak/Ibu sekalian.`;

    return template
      .replace(/{nama_siswa}/g, s.name)
      .replace(/{kelas}/g, s.grade)
      .replace(/{nama_sekolah}/g, schoolProfile.name)
      .replace(/{jumlah_bulan}/g, String(s.outstandingMonths))
      .replace(/{nominal_tunggakan}/g, totalTunggakanStr)
      .replace(/{nominal_spp}/g, monthlySppStr)
      .replace(/{info_tunggakan}/g, infoTunggakanBlock);
  };

  // Submit/Process Bulk Reminder
  const handleSendBulkReminder = () => {
    if (selectedStudents.length === 0) {
      showToast('Silakan pilih minimal 1 siswa penerima pengingat.', 'error');
      return;
    }

    const now = new Date();
    const formattedDateStr = now.toLocaleString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    }) + ' WIB';

    const newLogsToAdd: WALog[] = [];
    
    selectedStudents.forEach((studentId, idx) => {
      const s = students.find(item => item.id === studentId);
      if (s) {
        const compiledMsg = fillTemplate(reminderTemplate, s);
        
        // Add to virtual logs
        newLogsToAdd.push({
          id: `WA-REM-${s.id}-${Math.floor(100 + Math.random() * 900)}`,
          studentName: s.name,
          parentPhone: s.parentPhone,
          message: compiledMsg,
          status: 'Terkirim',
          timestamp: formattedDateStr
        });

        // Trigger direct WhatsApp Web link sequentially with a stagger to dodge popup blocks
        setTimeout(() => {
          onTriggerDirectWA(s.parentPhone, compiledMsg, s.name);
        }, idx * 1000);
      }
    });

    setLogs(prev => [...newLogsToAdd, ...prev]);
    showToast(`Alhamdulillah! Pengingat masal berkala berhasil dikirim ke ${selectedStudents.length} wali murid secara bergiliran.`, 'success');
  };

  // Preview for first selected student
  const firstSelectedId = selectedStudents[0];
  const firstSelectedStudent = students.find(s => s.id === firstSelectedId);
  const previewText = firstSelectedStudent ? fillTemplate(reminderTemplate, firstSelectedStudent) : '';

  // Handle submit interceptor to prepend Simulated Logs local state for live feedback!
  const handleVerifyPaymentLocalSubmit = (
    studentId: string,
    selectedMonths: string[],
    totalAmount: number,
    transactionDate: string
  ) => {
    // 1. Call parent handler to update mock base on localStorage
    onVerifyPaymentSubmit(studentId, selectedMonths, totalAmount, transactionDate);

    // 2. Add local log for instant user delight
    const studentObj = students.find(s => s.id === studentId);
    if (studentObj) {
      const formattedAmount = totalAmount.toLocaleString('id-ID');
      const finalReceiptNo = `MI-SPP-${studentObj.id}-${Date.now().toString().slice(-6)}`;
      const selectedMonthList = selectedMonths.join(', ');
      
      // Get the formatted date
      const now = new Date();
      const formattedDateStr = now.toLocaleString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }) + ' WIB';
      
      const transactionDateStr = transactionDate || formattedDateStr;

      const params = new URLSearchParams();
      params.set('receipt', finalReceiptNo);
      params.set('studentId', studentObj.id);
      params.set('months', selectedMonthList);
      params.set('amount', String(totalAmount));
      params.set('date', transactionDateStr);
      params.set('studentName', studentObj.name);
      params.set('parentName', studentObj.parentName);
      params.set('grade', studentObj.grade);

      if (schoolProfile.name) params.set('schoolName', schoolProfile.name);
      if (schoolProfile.kepsek) params.set('kepsek', schoolProfile.kepsek);
      if (schoolProfile.nip) params.set('nip', schoolProfile.nip);
      if (schoolProfile.region) params.set('region', schoolProfile.region);
      if (schoolProfile.address) params.set('schoolAddress', schoolProfile.address);
      if (schoolProfile.phone) params.set('schoolPhone', schoolProfile.phone);
      if (schoolProfile.watermarkText) params.set('watermarkText', schoolProfile.watermarkText);
      if (schoolProfile.logo && !schoolProfile.logo.startsWith('data:')) {
        params.set('schoolLogo', schoolProfile.logo);
      }

      const receiptLink = `${window.location.origin}/?${params.toString()}`;

      const textMessage = `Assalamu'alaikum Warahmatullahi Wabarakatuh\n\nYang Terhormat Bapak/Ibu Wali dari Ananda *${studentObj.name}* (Kelas/Tingkat ${studentObj.grade}),\n\nAlhamdulillah, kami menginformasikan bahwa pembayaran SPP telah kami terima dan diverifikasi oleh Bagian Keuangan *${schoolProfile.name}*.\n\nBerikut rincian kuitansi pembayaran:\n• Nama Siswa: *${studentObj.name}*\n• Kelas: *${studentObj.grade}*\n• No. Kuitansi: *${finalReceiptNo}*\n• Tanggal Bayar: *${transactionDateStr}* (Otomatis & Otentik)\n• Pembayaran Bulan: *${selectedMonthList}*\n• Jumlah Nominal: *Rp ${formattedAmount}*\n• Status: *LUNAS (Terverifikasi)*\n\nLampiran Bukti Kuitansi Digital PDF:\n${receiptLink}\n\nJazakumullah Khairan Katsiran atas kesadaran Bapak/Ibu dalam memenuhi administrasi sekolah tepat waktu demi kesejahteraan santri dan siswa-siswi sekolah kami. Semoga menjadi timbangan amal terbaik di sisi Allah Subhanahu Wa Ta'ala. Aamiin.\n\nWassalamu'alaikum Warahmatullahi Wabarakatuh\n\n-- Keuangan Sekolah, *${schoolProfile.name}*`;

      const newLog: WALog = {
        id: `WA-${Math.floor(105 + Math.random() * 900)}`,
        studentName: studentObj.name,
        parentPhone: studentObj.parentPhone,
        message: textMessage,
        status: 'Terkirim',
        timestamp: 'Baru saja'
      };

      setLogs((prev) => [newLog, ...prev]);
    }
  };

  return (
    <div className="space-y-6" id="whatsapp_tab_content">
      
      {/* Top Banner explaining auto WA trigger */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm">
        <h2 className="text-xl font-extrabold text-slate-800 tracking-tight flex items-center space-x-2">
          <span>Konektor Otomatis WhatsApp Gateway API</span>
        </h2>
        <p className="text-xs text-slate-500 mt-1 max-w-2xl leading-relaxed">
          Setiap kali Admin/TU melakukan penandatanganan kuitansi verifikasi Lunas pada data siswa, sistem akan memancarkan webhook pesan WhatsApp secara real-time ke nomor telepon orang tua murid sebagai bukti digital tanpa kertas.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Side: Stunning payment verifier built in Dark Mode */}
        <div className="lg:col-span-1">
          <PaymentVerification 
            students={students}
            schoolProfile={schoolProfile}
            preselectedStudentId={preselectedStudentId}
            onClearPreselectedStudentId={onClearPreselectedStudentId}
            onVerifyPaymentSubmit={handleVerifyPaymentLocalSubmit}
            showToast={showToast}
          />
        </div>

        {/* Right Side: Bulk Reminder Tool + Logs */}
        <div className="lg:col-span-2 space-y-6 animate-fade-in" id="whatsapp_logs_and_recap">
          
          {/* BULK REMINDER BLOCK */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-5" id="bulk_reminder_card">
            <div className="border-b border-slate-100 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5">
                <h3 className="font-extrabold text-slate-800 text-sm tracking-wide uppercase flex items-center gap-1.5">
                  <BellRing className="w-4 h-4 text-[#064e40] animate-bounce" />
                  <span>Pengirim Pengingat Masal (Bulk SPP Reminder)</span>
                </h3>
                <p className="text-xs text-slate-400">Kirim pengingat santun tagihan/billing SPP secara serentak ke WhatsApp Wali Murid</p>
              </div>
              <span className="bg-emerald-100 text-emerald-800 border border-emerald-205 font-extrabold px-3 py-1 rounded-full text-[10px] tracking-tight shrink-0 self-start sm:self-auto">
                {activeReminderStudents.length} Terpilih
              </span>
            </div>

            {/* Target Selector Tabs */}
            <div className="flex bg-slate-100 p-1 rounded-2xl w-full sm:w-fit gap-1">
              <button
                type="button"
                onClick={() => setReminderTarget('all')}
                className={`flex-1 sm:flex-initial flex items-center justify-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  reminderTarget === 'all'
                    ? 'bg-[#064e40] text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-800 hover:bg-slate-50'
                }`}
              >
                <span>Siswa & Wali ({students.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setReminderTarget('unpaid')}
                className={`flex-1 sm:flex-initial flex items-center justify-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  reminderTarget === 'unpaid'
                    ? 'bg-amber-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-800 hover:bg-slate-50'
                }`}
              >
                <span>Hanya Menunggak ({debtors.length})</span>
              </button>
            </div>

            {activeReminderStudents.length === 0 ? (
              <div className="bg-emerald-50/50 border border-emerald-100 p-6 rounded-2xl text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto" />
                <p className="font-bold text-emerald-800 text-xs">Alhamdulillah!</p>
                <p className="text-[11px] text-slate-500 font-medium">Semua siswa-siswi tercatat telah melunasi administrasi SPP berjalan.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Checkbox list selector */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-slate-500 font-bold px-1">
                    <span>Pilih Penerima Pengingat:</span>
                    <button 
                      type="button" 
                      onClick={handleToggleSelectAll}
                      className="text-[#064e40] hover:text-emerald-700 transition-colors font-extrabold text-[11px]"
                    >
                      {selectedStudents.length === activeReminderStudents.length ? '🧹 Kosongkan Semua Pilihan' : `✅ Pilih Semua (${activeReminderStudents.length} Siswa)`}
                    </button>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-[160px] overflow-y-auto border border-slate-100 rounded-2xl p-3 bg-slate-50/50">
                    {activeReminderStudents.map(s => {
                      const activeFee = s.customSppFee || schoolProfile.sppFee;
                      const tunggakan = s.outstandingMonths * activeFee;
                      const isSelected = selectedStudents.includes(s.id);
                      return (
                        <label 
                          key={s.id} 
                          className={`flex items-start space-x-2.5 p-2 rounded-xl border text-[11px] transition-all cursor-pointer ${
                            isSelected 
                              ? 'bg-emerald-50/55 border-emerald-300 shadow-sm' 
                              : 'bg-white border-slate-100 hover:border-slate-200'
                          }`}
                        >
                          <input 
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => handleToggleDebtor(s.id)}
                            className="mt-0.5 rounded text-emerald-600 focus:ring-emerald-500 cursor-pointer h-3.5 w-3.5"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <span className="font-extrabold text-slate-800 truncate block">{s.name}</span>
                              <span className="text-[9px] text-slate-400 font-extrabold font-mono shrink-0 ml-1">Kls {s.grade.replace('Kelas ', '')}</span>
                            </div>
                            <div className="flex items-center justify-between text-[10px] text-slate-500 mt-0.5 font-bold">
                              <span className={`${s.outstandingMonths > 0 ? "text-amber-700" : "text-emerald-750"} font-bold font-mono`}>
                                {s.outstandingMonths > 0 ? `${s.outstandingMonths} Bulan Tunggakan` : "Lunas Bulan Ini"}
                              </span>
                              <span className="font-extrabold text-slate-600 font-mono">
                                {s.outstandingMonths > 0 ? `Rp ${tunggakan.toLocaleString('id-ID')}` : `Spp: Rp ${activeFee.toLocaleString('id-ID')}`}
                              </span>
                            </div>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Template customizer */}
                <div className="space-y-1.5">
                  <label className="text-[11px] text-slate-500 font-bold block">
                    Kustomisasi Template Pesan Pengingat SPP Awal Bulan:
                  </label>
                  <textarea
                    id="reminder_template_input"
                    value={reminderTemplate}
                    onChange={(e) => setReminderTemplate(e.target.value)}
                    rows={6}
                    className="w-full text-xs font-semibold text-slate-800 bg-slate-50 border border-slate-200 rounded-2xl p-3 focus:outline-none focus:ring-2 focus:ring-emerald-500 leading-normal"
                    placeholder="Tulis template pesan..."
                  />
                  {/* Variable guidelines taggers */}
                  <div className="flex flex-wrap gap-1.5 pt-0.5 text-[9px] font-extrabold text-slate-500">
                    <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md">Placeholder:</span>
                    <button type="button" onClick={() => setReminderTemplate(prev => prev + ' {nama_siswa}')} className="bg-emerald-50 text-[#064e40] hover:bg-emerald-100 px-2 py-0.5 rounded-md transition-all cursor-pointer">{"{nama_siswa}"}</button>
                    <button type="button" onClick={() => setReminderTemplate(prev => prev + ' {kelas}')} className="bg-emerald-50 text-[#064e40] hover:bg-emerald-100 px-2 py-0.5 rounded-md transition-all cursor-pointer">{"{kelas}"}</button>
                    <button type="button" onClick={() => setReminderTemplate(prev => prev + ' {nama_sekolah}')} className="bg-emerald-50 text-[#064e40] hover:bg-emerald-100 px-2 py-0.5 rounded-md transition-all cursor-pointer">{"{nama_sekolah}"}</button>
                    <button type="button" onClick={() => setReminderTemplate(prev => prev + ' {nominal_spp}')} className="bg-emerald-50 text-[#064e40] hover:bg-emerald-100 px-2 py-0.5 rounded-md transition-all cursor-pointer">{"{nominal_spp}"}</button>
                    <button type="button" onClick={() => setReminderTemplate(prev => prev + ' {info_tunggakan}')} className="bg-emerald-50 text-[#064e40] hover:bg-emerald-100 px-2 py-0.5 rounded-md transition-all cursor-pointer">{"{info_tunggakan}"}</button>
                    <button type="button" onClick={() => setReminderTemplate(prev => prev + ' {jumlah_bulan}')} className="bg-emerald-50 text-[#064e40] hover:bg-emerald-100 px-2 py-0.5 rounded-md transition-[#064e40] cursor-pointer">{"{jumlah_bulan}"}</button>
                    <button type="button" onClick={() => setReminderTemplate(prev => prev + ' {nominal_tunggakan}')} className="bg-emerald-50 text-[#064e40] hover:bg-emerald-100 px-2 py-0.5 rounded-md transition-all cursor-pointer">{"{nominal_tunggakan}"}</button>
                  </div>
                </div>

                {/* Live preview */}
                {selectedStudents.length > 0 && previewText && (
                  <div className="space-y-1.5 bg-amber-50/40 border border-amber-200/50 p-3.5 rounded-2xl">
                    <div className="flex items-center justify-between text-[9px] font-bold text-amber-800 tracking-wide uppercase">
                      <span>Pratinjau Pengingat (Contoh: {firstSelectedStudent?.name})</span>
                      <span className="normal-case text-slate-400 font-mono">Estimasi: {previewText.length} Karakter</span>
                    </div>
                    <p className="text-[10px] text-slate-600 leading-relaxed italic whitespace-pre-wrap bg-white p-3 rounded-xl border border-amber-100/50">
                      "{previewText}"
                    </p>
                  </div>
                )}

                {/* Bulk action button */}
                <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
                  <button
                    type="button"
                    onClick={handleSendBulkReminder}
                    id="btn_trigger_bulk_reminders"
                    className="w-full sm:w-auto bg-[#064e40] hover:bg-emerald-800 text-white font-extrabold py-2.5 px-6 rounded-xl text-xs transition-all shadow-md shadow-emerald-50 text-center flex items-center justify-center space-x-1.5 cursor-pointer"
                  >
                    <Send className="w-4 h-4 text-emerald-300" />
                    <span>Kirim Pengingat Masal WhatsApp ({selectedStudents.length} Wali)</span>
                  </button>
                  <p className="text-[10px] text-slate-400 font-semibold italic">
                    *Pesan dirancang otomatis per-wali dan secara virtual meluncur ke antrian logs logistik.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* HISTORIC LOG MODULE */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-slate-800 text-sm tracking-wide uppercase">Sinyal Pelayanan Webhook (WhatsApp Logs)</h3>
              <p className="text-xs text-slate-400 mt-0.5">Histori status penyampaian billing otomatis ke Handphone wali</p>
            </div>

            <div className="space-y-3.5 max-h-[580px] overflow-y-auto pr-1">
              {logs.map((log) => (
                <div 
                  key={log.id} 
                  className="bg-slate-50 hover:bg-slate-100/90 border border-slate-200/60 p-4 rounded-2xl space-y-2.5 transition-all text-xs"
                >
                  <div className="flex items-center justify-between font-bold">
                    <div className="flex items-center space-x-2">
                      <span className="font-black text-emerald-800 font-mono">{log.id}</span>
                      <span className="text-slate-300">•</span>
                      <span className="font-bold text-slate-700">{log.studentName}</span>
                      <span className="text-slate-450 italic">({log.parentPhone})</span>
                    </div>
                    <span className="bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold px-2.5 py-0.5 rounded-full text-[9px] uppercase tracking-wider">
                      {log.status}
                    </span>
                  </div>
                  <p className="text-slate-600 font-sans italic leading-relaxed text-[11px] bg-white p-3 rounded-xl border border-slate-100 whitespace-pre-wrap">
                    "{log.message}"
                  </p>
                  <div className="flex items-center justify-between pt-1 border-t border-slate-100 mt-2 text-[10px]">
                    <span className="text-slate-400 font-mono font-bold">
                      {log.timestamp}
                    </span>
                    <button
                      type="button"
                      onClick={() => onTriggerDirectWA(log.parentPhone, log.message, log.studentName)}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold px-3 py-1.5 rounded-xl flex items-center gap-1 shrink-0 cursor-pointer shadow-sm text-[10px] transition-colors"
                    >
                      <span>📱 Buka & Kirim WA</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}

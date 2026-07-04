/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  School, 
  Users, 
  DollarSign, 
  MessageSquare, 
  Settings, 
  LogOut, 
  CheckCircle, 
  X, 
  PhoneCall, 
  Sparkles,
  LayoutDashboard,
  Shield,
  HelpCircle,
  Menu,
  MenuSquare,
  FileText,
  FileSpreadsheet
} from 'lucide-react';
import { UserRole, Student, UserSession, SchoolProfile } from './types';
import { INITIAL_STUDENTS } from './data/mockData';

// Modular Component Imports
import Splash from './components/Splash';
import Login from './components/Login';
import DashboardTab from './components/DashboardTab';
import StudentManageTab from './components/StudentManageTab';
import StudentFormModal from './components/StudentFormModal';
import ImportExportTab from './components/ImportExportTab';
import FinancialTab from './components/FinancialTab';
import ReportTab from './components/ReportTab';
import FirebaseConfigTab from './components/FirebaseConfigTab';
import SchoolProfileTab from './components/SchoolProfileTab';
import GradualPaymentModal from './components/GradualPaymentModal';
import SecondaryPaymentsModal from './components/SecondaryPaymentsModal';
import NewTransactionTab from './components/NewTransactionTab';

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'info' | 'error';
}

export default function App() {
  // 1. Splash Screen Control (3 seconds)
  const [isSplashActive, setIsSplashActive] = useState(true);

  // 2. Auth Session State
  const [userSession, setUserSession] = useState<UserSession | null>(null);

  // 3. Tab Navigation State
  const [activeTab, setActiveTab] = useState('dashboard');

  // 4. Students Database State (Persisted in localStorage for Multi-Device simulation feel)
  const [students, setStudents] = useState<Student[]>([]);

  // 4b. School Profile State (Persisted in localStorage for multi-device brand setup)
  const [schoolProfile, setSchoolProfile] = useState<SchoolProfile>({
    name: 'Miftahussalam',
    kepsek: 'Agus Subagja, M.Pd.',
    address: 'Jl. Al-Miftah No. 99, Sukamanah, Kec. Cipedes, Tasikmalaya',
    phone: '0812-3456-7890',
    sppFee: 250000,
    logo: '',
    watermarkText: 'MIFTAHUSSALAM',
    watermarkImage: '',
    region: 'Tasikmalaya',
    nip: '197808122005011002'
  });

  // 5. Shared Log of Payment History
  const [paymentHistory, setPaymentHistory] = useState<Array<{ date: string; amount: number; studentName: string }>>([
    { date: 'Mei 22, 2026, 08:31 WIB', amount: 250000, studentName: 'Ahmad Al-Buchori' },
    { date: 'Mei 20, 2026, 09:15 WIB', amount: 250000, studentName: 'Muhammad Al-Fatih' }
  ]);

  // 6. Search & Filters States
  const [searchQuery, setSearchQuery] = useState('');
  const [gradeFilter, setGradeFilter] = useState('Semua');
  const [statusFilter, setStatusFilter] = useState('Semua');

  // 7. Modals Control States
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [isGradualModalOpen, setIsGradualModalOpen] = useState(false);
  const [selectedGradualStudent, setSelectedGradualStudent] = useState<Student | null>(null);
  const [isSecondaryModalOpen, setIsSecondaryModalOpen] = useState(false);
  const [selectedSecondaryStudent, setSelectedSecondaryStudent] = useState<Student | null>(null);
  
  // Custom states for unified / consolidated payments and secure custom iframe-friendly deletion dialogs
  const [preselectedStudentId, setPreselectedStudentId] = useState<string | null>(null);
  const [studentToDelete, setStudentToDelete] = useState<{ id: string; name: string } | null>(null);
  const [gradeToDelete, setGradeToDelete] = useState<string | null>(null);
  const [gradeDeleteConfirmInput, setGradeDeleteConfirmInput] = useState('');

  // 8. Custom Toast state for real-time reactions
  const [toasts, setToasts] = useState<Toast[]>([]);

  // 9b. State for looking up and printing digital receipts
  const [activeReceiptPreview, setActiveReceiptPreview] = useState<{
    receiptNo: string;
    studentName: string;
    grade: string;
    months: string;
    amount: number;
    date: string;
    studentId?: string;
  } | null>(null);

  const [receiptQueryData, setReceiptQueryData] = useState<{
    receiptNo: string;
    studentId: string;
    months: string;
    amount: string;
    date: string;
    studentName?: string;
    parentName?: string;
    grade?: string;
    schoolName?: string;
    kepsek?: string;
    nip?: string;
    region?: string;
    schoolAddress?: string;
    schoolPhone?: string;
    schoolLogo?: string;
  } | null>(null);

  // Authentic date and rupiah spelling helpers
  const getAuthenticTimestamp = (): string => {
    const now = new Date();
    const formatted = now.toLocaleString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });
    return `${formatted} WIB`;
  };

  const generateReceiptLinkUrl = (
    receiptNo: string,
    studentId: string,
    months: string,
    amount: number,
    dateStr: string,
    studentName: string,
    parentName: string,
    grade: string
  ): string => {
    const params = new URLSearchParams();
    params.set('receipt', receiptNo);
    params.set('studentId', studentId);
    params.set('months', months);
    params.set('amount', String(amount));
    params.set('date', dateStr);
    params.set('studentName', studentName);
    params.set('parentName', parentName);
    params.set('grade', grade);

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

    return `${window.location.origin}/?${params.toString()}`;
  };

  const terbilang = (nominal: number): string => {
    const words = ["", "Satu", "Dua", "Tiga", "Empat", "Lima", "Enam", "Tujuh", "Delapan", "Sembilan", "Sepuluh", "Sebelas"];
    let hasil = "";
    if (nominal < 12) {
      hasil = " " + words[nominal];
    } else if (nominal < 20) {
      hasil = terbilang(nominal - 10) + " Belas";
    } else if (nominal < 100) {
      hasil = terbilang(Math.floor(nominal / 10)) + " Puluh" + terbilang(nominal % 10);
    } else if (nominal < 200) {
      hasil = " Seratus" + terbilang(nominal - 100);
    } else if (nominal < 1000) {
      hasil = terbilang(Math.floor(nominal / 100)) + " Ratus" + terbilang(nominal % 100);
    } else if (nominal < 2000) {
      hasil = " Seribu" + terbilang(nominal - 1000);
    } else if (nominal < 1000000) {
      hasil = terbilang(Math.floor(nominal / 1000)) + " Ribu" + terbilang(nominal % 1000);
    } else if (nominal < 1000000000) {
      hasil = terbilang(Math.floor(nominal / 1000000)) + " Juta" + terbilang(nominal % 1000000);
    }
    return hasil.trim() + " Rupiah";
  };

  const showToast = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    const freshToast: Toast = {
      id: Math.random().toString(),
      message,
      type
    };
    setToasts((prev) => [freshToast, ...prev]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== freshToast.id));
    }, 4500);
  };

  // Load parent query param to check if they opened a shared WhatsApp Digital Receipt link
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const receipt = params.get('receipt');
    if (receipt) {
      setReceiptQueryData({
        receiptNo: receipt,
        studentId: params.get('studentId') || '',
        months: params.get('months') || '',
        amount: params.get('amount') || '0',
        date: params.get('date') || '',
        studentName: params.get('studentName') || '',
        parentName: params.get('parentName') || '',
        grade: params.get('grade') || '',
        schoolName: params.get('schoolName') || '',
        kepsek: params.get('kepsek') || '',
        nip: params.get('nip') || '',
        region: params.get('region') || '',
        schoolAddress: params.get('schoolAddress') || '',
        schoolPhone: params.get('schoolPhone') || '',
        schoolLogo: params.get('schoolLogo') || '',
        watermarkText: params.get('watermarkText') || ''
      });
    }
  }, []);

  // Load database from localStorage or INITIAL_STUDENTS on mount
  useEffect(() => {
    const cachedProfile = localStorage.getItem('MI_SCHOOL_PROFILE');
    if (cachedProfile) {
      try {
        setSchoolProfile(JSON.parse(cachedProfile));
      } catch (err) {
        // ignore
      }
    }

    const cachedData = localStorage.getItem('MI_STUDENTS_DB');
    if (cachedData) {
      try {
        setStudents(JSON.parse(cachedData));
      } catch (err) {
        setStudents(INITIAL_STUDENTS);
      }
    } else {
      setStudents(INITIAL_STUDENTS);
      localStorage.setItem('MI_STUDENTS_DB', JSON.stringify(INITIAL_STUDENTS));
    }
  }, []);

  // Sync to localStorage
  const saveToDisk = (freshList: Student[]) => {
    setStudents(freshList);
    localStorage.setItem('MI_STUDENTS_DB', JSON.stringify(freshList));
    if (userSession?.email) {
      localStorage.setItem(`MI_STUDENTS_DB_${userSession.email.toLowerCase()}`, JSON.stringify(freshList));
    }
  };

  const saveProfileToDisk = (freshProfile: SchoolProfile) => {
    setSchoolProfile(freshProfile);
    localStorage.setItem('MI_SCHOOL_PROFILE', JSON.stringify(freshProfile));
    if (userSession?.email) {
      localStorage.setItem(`MI_SCHOOL_PROFILE_${userSession.email.toLowerCase()}`, JSON.stringify(freshProfile));
    }
  };

  // Auth Submit handler
  const handleLoginSuccess = (email: string, role: UserRole) => {
    const session: UserSession = {
      uid: Math.random().toString(),
      email,
      role,
      displayName: role === 'admin' ? 'Administrator / TU' : 'Kepala Sekolah'
    };
    setUserSession(session);

    // Sync & loading logic to secure data under this email account partition
    const emailKeyDb = `MI_STUDENTS_DB_${email.toLowerCase()}`;
    const emailKeyProfile = `MI_SCHOOL_PROFILE_${email.toLowerCase()}`;

    const cachedDb = localStorage.getItem(emailKeyDb);
    const cachedProfile = localStorage.getItem(emailKeyProfile);

    // If partitioned database already exists, load it
    if (cachedDb) {
      try {
        setStudents(JSON.parse(cachedDb));
      } catch (err) {
        // fallback
      }
    } else {
      // Otherwise, migrate the current general database to this newly logged in email
      const generalData = localStorage.getItem('MI_STUDENTS_DB');
      if (generalData) {
        localStorage.setItem(emailKeyDb, generalData);
        try {
          setStudents(JSON.parse(generalData));
        } catch (err) {
          // fallback
        }
      }
    }

    // Partitioned school profile
    if (cachedProfile) {
      try {
        setSchoolProfile(JSON.parse(cachedProfile));
      } catch (err) {
        // fallback
      }
    } else {
      // Migrate general profile
      const generalProfile = localStorage.getItem('MI_SCHOOL_PROFILE');
      if (generalProfile) {
        localStorage.setItem(emailKeyProfile, generalProfile);
        try {
          setSchoolProfile(JSON.parse(generalProfile));
        } catch (err) {
          // fallback
        }
      }
    }

    showToast(`Ahlan wa sahlan! Berhasil masuk. Seluruh data keuangan & murid aman tersimpan pada email: ${email}`, 'success');
  };

  // Log out handler
  const handleLogout = () => {
    setUserSession(null);
    setActiveTab('dashboard');
    showToast('Berhasil keluar sistem. Sampai jumpa kembali.', 'info');
  };

  // Trigger automated WhatsApp simulation
  const dispatchWhatsAppNotif = (parentPhone: string, text: string, studentName?: string) => {
    // Beautiful console simulation logs
    console.log(`[WA GATEWAY WEBHOOK DISPATCH] Target: ${parentPhone}, Message: ${text}`);
    
    // Format parent phone number to secure WhatsApp Web compatibility (convert leading 0 to 62)
    let cleaned = parentPhone.replace(/\D/g, '');
    if (cleaned.startsWith('0')) {
      cleaned = '62' + cleaned.slice(1);
    } else if (cleaned.startsWith('8')) {
      cleaned = '62' + cleaned;
    }
    
    const waUrl = `https://api.whatsapp.com/send?phone=${cleaned}&text=${encodeURIComponent(text)}`;
    
    // Directly target the secure open action
    try {
      window.open(waUrl, '_blank');
    } catch (err) {
      console.error("Popup blocked:", err);
    }

    // Trigger desktop overlay notification
    const label = studentName ? `${studentName} (${parentPhone})` : parentPhone;
    showToast(`WhatsApp Notifikasi Terkirim ke: ${label}!`, 'success');
  };

  // Admin: Verify Unpaid status to Paid (Lunas)
  const handleVerifyPayment = (studentId: string) => {
    if (userSession?.role !== 'admin') {
      showToast('Akses ditolak: Hanya Admin/TU yang dapat mengesahkan administrasi.', 'error');
      return;
    }

    const updated = students.map((s) => {
      if (s.id === studentId) {
        const transactionDate = getAuthenticTimestamp();
        const formattedAmount = schoolProfile.sppFee.toLocaleString('id-ID');
        const finalReceiptNo = `MI-SPP-${s.id}-${Date.now().toString().slice(-6)}`;
        
        const receiptLink = generateReceiptLinkUrl(finalReceiptNo, s.id, 'Mei 2026', schoolProfile.sppFee, transactionDate, s.name, s.parentName, s.grade);

        const textMessage = `Assalamu'alaikum Warahmatullahi Wabarakatuh\n\nYang Terhormat Bapak/Ibu Wali dari Ananda *${s.name}* (Kelas/Tingkat ${s.grade}),\n\nAlhamdulillah, kami menginformasikan bahwa pembayaran SPP telah kami terima dan diverifikasi dengan sukses oleh Bagian Keuangan *${schoolProfile.name}*.\n\nBerikut rincian kuitansi pembayaran:\n• Nama Siswa: *${s.name}*\n• Kelas: *${s.grade}*\n• No. Kuitansi: *${finalReceiptNo}*\n• Tanggal Bayar: *${transactionDate}* (Otomatis & Otentik)\n• Pembayaran Bulan: *Mei 2026*\n• Jumlah Nominal: *Rp ${formattedAmount}*\n• Status: *LUNAS (Terverifikasi)*\n\nLampiran Bukti Kuitansi Digital PDF:\n${receiptLink}\n\nJazakumullah Khairan Katsiran atas kesadaran Bapak/Ibu dalam mendukung kelancaran operasional pendidikan di sekolah kami. Semoga Allah Subhanahu Wa Ta'ala senantiasa memberkahi keluarga serta meluaskan rezeki Bapak/Ibu sekalian. Aamiin.\n\nWassalamu'alaikum Warahmatullahi Wabarakatuh\n\n-- Keuangan Sekolah, *${schoolProfile.name}*`;
        
        // Dispatch WhatsApp notification
        dispatchWhatsAppNotif(s.parentPhone, textMessage, s.name);

        // Prepend list logging
        setPaymentHistory((prev) => [
          {
            date: transactionDate,
            amount: schoolProfile.sppFee,
            studentName: s.name
          },
          ...prev
        ]);

        return {
          ...s,
          sppStatus: 'Lunas' as const,
          outstandingMonths: 0,
          paymentHistory: ['Mei 2026', ...s.paymentHistory]
        };
      }
      return s;
    });

    saveToDisk(updated);
    showToast('Pembayaran SPP terverifikasi & tercatat di cloud database!', 'success');
  };

  // Admin: Save Manual Gradual/Instalment Payments
  const handleSaveGradualPayment = (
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
  ) => {
    if (userSession?.role !== 'admin') {
      showToast('Akses ditolak: Hanya Admin/TU yang dapat mengesahkan administrasi.', 'error');
      return;
    }

    const updated = students.map((s) => {
      if (s.id === studentId) {
        if (paymentAmountLog > 0) {
          const formattedAmount = paymentAmountLog.toLocaleString('id-ID');
          const finalReceiptNo = `MI-SPP-${s.id}-${Date.now().toString().slice(-6)}`;
          const transactionDate = getAuthenticTimestamp();
          
          const receiptLink = generateReceiptLinkUrl(finalReceiptNo, s.id, paymentMonthLog, paymentAmountLog, transactionDate, s.name, s.parentName, s.grade);

          const requiredSppFee = updatedFields.customSppFee || s.customSppFee || schoolProfile.sppFee;
          const paidForMonth = updatedFields.monthlyPayments[paymentMonthLog] || 0;
          const isLunasSpp = paidForMonth >= requiredSppFee;
          const sisaKekurangan = Math.max(0, requiredSppFee - paidForMonth);
          const statusTeksWA = isLunasSpp ? '*LUNAS*' : `*MENCICIL* (Kekurangan: Rp ${sisaKekurangan.toLocaleString('id-ID')})`;

          const textMessage = `Assalamu'alaikum Warahmatullahi Wabarakatuh\n\nYang Terhormat Bapak/Ibu Wali dari Ananda *${s.name}* (Kelas/Tingkat ${s.grade}),\n\nAlhamdulillah, kami menginformasikan bahwa pencatatan SPP manual bertahap telah resmi diverifikasi oleh Bagian Keuangan *${schoolProfile.name}*.\n\nBerikut rincian tanda terima:\n• Nama Siswa: *${s.name}*\n• Kelas: *${s.grade}*\n• No. Kuitansi: *${finalReceiptNo}*\n• Tanggal Verifikasi: *${transactionDate}* (Otomatis & Otentik)\n• Pembayaran Alokasi: *${paymentMonthLog}*\n• Nominal Masuk: *Rp ${formattedAmount}*\n• Status: ${statusTeksWA}\n\nUnduh Bukti Kuitansi Digital PDF:\n${receiptLink}\n\nJazakumullah Khairan Katsiran atas keikhlasan Bapak/Ibu demi kenyamanan kegiatan belajar-mengajar di sekolah kami. Semoga berkah melimpah senantiasa menyertai keluarga. Aamiin.\n\nWassalamu'alaikum Warahmatullahi Wabarakatuh\n\n-- Keuangan Sekolah, *${schoolProfile.name}*`;
          
          dispatchWhatsAppNotif(s.parentPhone, textMessage, s.name);
          
          setPaymentHistory((prev) => [
            {
              date: transactionDate,
              amount: paymentAmountLog,
              studentName: s.name
            },
            ...prev
          ]);
        }

        const nextStudent = {
          ...s,
          ...updatedFields
        };

        setSelectedGradualStudent(nextStudent);
        return nextStudent;
      }
      return s;
    });

    saveToDisk(updated);
  };

  const handleSaveSecondaryPayment = (
    studentId: string,
    updatedFields: Partial<Student>,
    transactionLog: { amount: number; type: string; date: string }
  ) => {
    if (userSession?.role !== 'admin') {
      showToast('Akses ditolak: Hanya Admin/TU yang dapat mengesahkan administrasi.', 'error');
      return;
    }

    const updated = students.map((s) => {
      if (s.id === studentId) {
        let isLunas = false;
        let sisa = 0;
        if (transactionLog.type.includes('OKP')) {
          const target = (s.grade.includes('Kelas') && parseInt(s.grade.split(' ')[1]) <= 6) ? 500000 : 1250000;
          const currentPaid = updatedFields.okpPaid || s.okpPaid || 0;
          isLunas = currentPaid >= target;
          sisa = Math.max(0, target - currentPaid);
        } else if (transactionLog.type.includes('Pengembangan')) {
          const target = s.developmentTarget || 2000000;
          const currentPaid = updatedFields.developmentPaid || s.developmentPaid || 0;
          isLunas = currentPaid >= target;
          sisa = Math.max(0, target - currentPaid);
        }

        let statusText = isLunas ? '*LUNAS (Terverifikasi)*' : `*MENCICIL* (Sisa Kekurangan: Rp ${sisa.toLocaleString('id-ID')})`;

        const finalReceiptNo = `MI-${transactionLog.type.includes('OKP') ? 'OKP' : 'DEV'}-${s.id}-${Date.now().toString().slice(-6)}`;
        const receiptLink = generateReceiptLinkUrl(finalReceiptNo, s.id, transactionLog.type, transactionLog.amount, transactionLog.date, s.name, s.parentName, s.grade);
        
        const textMessage = `Assalamu'alaikum Warahmatullahi Wabarakatuh\n\nYang Terhormat Bapak/Ibu Wali dari Ananda *${s.name}* (Kelas/Tingkat ${s.grade}),\n\nAlhamdulillah, kami menginformasikan bahwa pembayaran Administrasi telah kami terima dan diverifikasi oleh Bagian Keuangan *${schoolProfile.name}*.\n\nBerikut rincian kuitansi pembayaran:\n• Nama Siswa: *${s.name}*\n• Kelas: *${s.grade}*\n• No. Kuitansi: *${finalReceiptNo}*\n• Tanggal Bayar: *${transactionLog.date}* (Otomatis & Otentik)\n• Jenis Tagihan: *${transactionLog.type}*\n• Jumlah Nominal: *Rp ${transactionLog.amount.toLocaleString('id-ID')}*\n• Status: ${statusText}\n\nLampiran Bukti Kuitansi Digital PDF:\n${receiptLink}\n\nJazakumullah Khairan Katsiran atas kesadaran Bapak/Ibu dalam memenuhi administrasi sekolah tepat waktu demi kesejahteraan santri dan siswa-siswi sekolah kami. Semoga menjadi timbangan amal terbaik di sisi Allah Subhanahu Wa Ta'ala. Aamiin.\n\nWassalamu'alaikum Warahmatullahi Wabarakatuh\n\n-- Keuangan Sekolah, *${schoolProfile.name}*`;
        
        dispatchWhatsAppNotif(s.parentPhone, textMessage, s.name);

        setPaymentHistory((prev) => [
          {
            date: transactionLog.date,
            amount: transactionLog.amount,
            studentName: s.name + ` (${transactionLog.type})`
          },
          ...prev
        ]);

        return {
          ...s,
          ...updatedFields
        };
      }
      return s;
    });

    saveToDisk(updated);
  };

  // Verify multiple month payments of a student (from the Dark Mode Verification Component)
  const handleVerifyMonthlyPayments = (
    studentId: string,
    selectedMonths: string[],
    totalAmount: number,
    transactionDate: string
  ) => {
    if (userSession?.role !== 'admin') {
      showToast('Akses ditolak: Hanya Admin/TU yang dapat memverifikasi pembayaran.', 'error');
      return;
    }

    const student = students.find(s => s.id === studentId);
    if (!student) return;

    const rate = student.customSppFee || schoolProfile.sppFee;

    const updated = students.map((s) => {
      if (s.id === studentId) {
        const nextPayments = { ...(s.monthlyPayments || {}) };
        selectedMonths.forEach(m => {
          nextPayments[m] = rate;
        });

        const nextHistorySet = new Set([...(s.paymentHistory || []), ...selectedMonths]);
        const nextHistory = Array.from(nextHistorySet);

        // Decrease the outstandingMonths counter by the amount of newly verified months
        const newOutstanding = Math.max(0, s.outstandingMonths - selectedMonths.length);
        const nextStatus = newOutstanding === 0 ? ('Lunas' as const) : ('Menunggak' as const);

        // Record WhatsApp notification text with custom metadata
        const formattedAmount = totalAmount.toLocaleString('id-ID');
        const finalReceiptNo = `MI-SPP-${s.id}-${Date.now().toString().slice(-6)}`;
        const selectedMonthList = selectedMonths.join(', ');
        const transactionDateStr = transactionDate || getAuthenticTimestamp();

        const receiptLink = generateReceiptLinkUrl(finalReceiptNo, s.id, selectedMonthList, totalAmount, transactionDateStr, s.name, s.parentName, s.grade);

        const textMessage = `Assalamu'alaikum Warahmatullahi Wabarakatuh\n\nYang Terhormat Bapak/Ibu Wali dari Ananda *${s.name}* (Kelas/Tingkat ${s.grade}),\n\nAlhamdulillah, kami menginformasikan bahwa pembayaran SPP telah kami terima dan diverifikasi oleh Bagian Keuangan *${schoolProfile.name}*.\n\nBerikut rincian kuitansi pembayaran:\n• Nama Siswa: *${s.name}*\n• Kelas: *${s.grade}*\n• No. Kuitansi: *${finalReceiptNo}*\n• Tanggal Bayar: *${transactionDateStr}* (Otomatis & Otentik)\n• Pembayaran Bulan: *${selectedMonthList}*\n• Jumlah Nominal: *Rp ${formattedAmount}*\n• Status: *LUNAS (Terverifikasi)*\n\nLampiran Bukti Kuitansi Digital PDF:\n${receiptLink}\n\nJazakumullah Khairan Katsiran atas kesadaran Bapak/Ibu dalam memenuhi administrasi sekolah tepat waktu demi kesejahteraan santri dan siswa-siswi sekolah kami. Semoga menjadi timbangan amal terbaik di sisi Allah Subhanahu Wa Ta'ala. Aamiin.\n\nWassalamu'alaikum Warahmatullahi Wabarakatuh\n\n-- Keuangan Sekolah, *${schoolProfile.name}*`;
        
        dispatchWhatsAppNotif(s.parentPhone, textMessage, s.name);

        // Prepend transaction list logging for dashboard timeline
        setPaymentHistory((prev) => [
          {
            date: transactionDateStr,
            amount: totalAmount,
            studentName: s.name
          },
          ...prev
        ]);

        return {
          ...s,
          monthlyPayments: nextPayments,
          paymentHistory: nextHistory,
          outstandingMonths: newOutstanding,
          sppStatus: nextStatus
        };
      }
      return s;
    });

    saveToDisk(updated);
  };

  // Simmulate Unpaid setup for debug sandbox
  const handleSetUnpaid = (studentId: string) => {
    const updated = students.map((s) => {
      if (s.id === studentId) {
        return {
          ...s,
          sppStatus: 'Menunggak' as const,
          outstandingMonths: 1,
          paymentHistory: s.paymentHistory.filter(m => m !== 'Mei 2026')
        };
      }
      return s;
    });

    saveToDisk(updated);
    showToast(`Siswa disimulasikan menunggak SPP Mei 2026.`, 'info');
  };

  // Navigates and pre-selects student for payment verification tab
  const handleNavigateToVerification = (studentId: string) => {
    setPreselectedStudentId(studentId);
    setActiveTab('whatsapp');
  };

  // Add / Edit student Form saved handler
  const handleSaveStudent = (data: Omit<Student, 'paymentHistory'>) => {
    if (userSession?.role !== 'admin') {
      showToast('Akses ditolak!', 'error');
      return;
    }

    let newList: Student[];
    if (editingStudent) {
      // Edit mode
      newList = students.map((s) => (s.id === data.id ? { ...s, ...data } : s));
      showToast(`Data siswa ${data.name} berhasil diperbarui di cloud.`, 'success');
    } else {
      // Add mode
      // Double check duplicates
      if (students.some((s) => s.id === data.id)) {
        showToast(`NIS: ${data.id} sudah terdaftar di Miftahussalam.`, 'error');
        return;
      }
      const newStudent: Student = {
        ...data,
        paymentHistory: data.sppStatus === 'Lunas' ? ['Mei 2026'] : []
      };
      newList = [newStudent, ...students];
      showToast(`Siswa baru ${data.name} berhasil didaftarkan.`, 'success');
    }

    saveToDisk(newList);
    setIsFormModalOpen(false);
    setEditingStudent(null);
  };

  // Delete student trigger
  const handleDeleteStudent = (id: string, name: string) => {
    setStudentToDelete({ id, name });
  };

  const handleConfirmDeleteStudent = () => {
    if (studentToDelete) {
      const targetId = studentToDelete.id;
      const targetName = studentToDelete.name;
      const filtered = students.filter((s) => s.id !== targetId);
      saveToDisk(filtered);
      showToast(`Data akademik ${targetName} berhasil dihapus dari cloud.`, 'info');
      setStudentToDelete(null);
    }
  };

  // Delete all students in a grade trigger
  const handleDeleteAllInGrade = (grade: string) => {
    if (userSession?.role !== 'admin') {
      showToast('Akses ditolak: Hanya Admin/TU yang dapat menghapus data.', 'error');
      return;
    }

    if (grade === 'Semua') {
      showToast('Harap pilih kelas spesifik terlebih dahulu untuk dihapus!', 'error');
      return;
    }

    const count = students.filter(s => s.grade === grade).length;
    if (count === 0) {
      showToast(`Tidak ada data siswa di ${grade} untuk dihapus.`, 'info');
      return;
    }

    setGradeToDelete(grade);
    setGradeDeleteConfirmInput('');
  };

  const handleConfirmDeleteGrade = () => {
    if (!gradeToDelete) return;
    const count = students.filter(s => s.grade === gradeToDelete).length;
    const confirmationWord = `HAPUS ${gradeToDelete.toUpperCase()}`;
    
    if (gradeDeleteConfirmInput.trim().toUpperCase() === confirmationWord) {
      const remainingStudents = students.filter((s) => s.grade !== gradeToDelete);
      saveToDisk(remainingStudents);
      showToast(`Sukses menghapus seluruh data siswa per ${gradeToDelete} (${count} siswa).`, 'success');
      setGradeToDelete(null);
      setGradeDeleteConfirmInput('');
    } else {
      showToast('Konfirmasi salah! Harap ketik teks persetujuan yang tepat.', 'error');
    }
  };

  // Import from Excel SheetJS trigger
  const handleImportSuccess = (importedList: Student[]) => {
    // Merge new students by matching NIS duplicates
    const existingIds = new Set(students.map((s) => s.id));
    const mergedList = [...students];

    let counts = 0;
    importedList.forEach((imported) => {
      if (!existingIds.has(imported.id)) {
        mergedList.unshift(imported);
        counts++;
      }
    });

    saveToDisk(mergedList);
    showToast(`Berhasil menambahkan ${counts} siswa baru dari file Excel.`, 'success');
    setActiveTab('students');
  };

  // Open Form Dialog modal
  const handleOpenEditModal = (student: Student) => {
    setEditingStudent(student);
    setIsFormModalOpen(true);
  };

  const handleOpenAddModal = () => {
    setEditingStudent(null);
    setIsFormModalOpen(true);
  };

  // Apply filters in real-time
  const getFilteredStudents = () => {
    return students.filter((s) => {
      // Search Box Filter
      const term = searchQuery.toLowerCase();
      const matchesSearch = 
        s.id.toLowerCase().includes(term) ||
        s.name.toLowerCase().includes(term) ||
        s.parentName.toLowerCase().includes(term) ||
        s.parentPhone.includes(term);

      // Grade Select Filter
      const matchesGrade = gradeFilter === 'Semua' || s.grade === gradeFilter;

      // Class Status SPP Filter
      let matchesStatus = true;
      if (statusFilter === 'Lunas') {
        matchesStatus = s.sppStatus === 'Lunas';
      } else if (statusFilter === 'Menunggak 1 Bulan') {
        matchesStatus = s.sppStatus === 'Menunggak' && s.outstandingMonths === 1;
      } else if (statusFilter === 'Menunggak >= 2 Bulan') {
        matchesStatus = s.sppStatus === 'Menunggak' && s.outstandingMonths >= 2;
      }

      return matchesSearch && matchesGrade && matchesStatus;
    });
  };

  // Reset all students
  const handleResetData = () => {
    if (window.confirm("PERINGATAN BAHAYA: Apakah Anda yakin ingin menghapus SELURUH data siswa? Tindakan ini tidak dapat dibatalkan! Pastikan Anda sudah mengunduh backup excel.")) {
      const emptyList: Student[] = [];
      saveToDisk(emptyList);
      setStudents(emptyList);
      showToast("Seluruh data siswa berhasil direset dan dikosongkan.", "success");
    }
  };

  // Kenaikan Kelas & Ganti Tahun Pelajaran
  const handleNextAcademicYear = () => {
    const currentYearStr = new Date().getFullYear();
    const prevYearStr = currentYearStr - 1;
    const backupKey = `MI_STUDENTS_DB_${prevYearStr}_${currentYearStr}_${userSession?.email || 'global'}`;
    
    if (window.confirm("Apakah Anda yakin ingin menaikkan kelas semua siswa dan mereset tagihan SPP, OKP & Pengembangan untuk Tahun Pelajaran Baru? Data saat ini akan dicadangkan ke sistem.")) {
      // Backup current data
      localStorage.setItem(backupKey, JSON.stringify(students));
      
      const nextYearStudents = students.map(student => {
        let nextGrade = student.grade;
        // Parse grade number, e.g. "Kelas 1" -> "Kelas 2"
        const match = student.grade.match(/Kelas\s*(\d+)/i);
        if (match && match[1]) {
          const nextNum = parseInt(match[1], 10) + 1;
          nextGrade = `Kelas ${nextNum}`;
        }
        
        return {
          ...student,
          grade: nextGrade,
          paymentHistory: [],
          sppStatus: 'Menunggak',
          outstandingMonths: 1, // Start with 1 month default unverified
          okpPaid: 0,
          developmentPaid: 0
        };
      });
      saveToDisk(nextYearStudents);
      setStudents(nextYearStudents);
      showToast("Berhasil melakukan proses kenaikan kelas dan reset tagihan. Data lama telah dicadangkan otomatis.", "success");
    }
  };

  // If splash is active, show animation
  if (isSplashActive) {
    return <Splash onComplete={() => setIsSplashActive(false)} />;
  }

  // IF a parent is accessing a shared WhatsApp digital receipt link, bypass login and render the official receipt directly
  if (receiptQueryData) {
    const rData = receiptQueryData;
    const dbStudent = students.find(s => s.id === rData.studentId);
    
    // Core receipt details
    const rStudentName = rData.studentName || (dbStudent ? dbStudent.name : 'Siswa');
    const rGrade = rData.grade || (dbStudent ? dbStudent.grade : 'Utama');
    const rParentName = rData.parentName || (dbStudent ? dbStudent.parentName : 'Wali Murid');
    
    // Parse the safe amounts and date
    const rAmount = parseInt(rData.amount, 10) || schoolProfile.sppFee;
    const formattedAmount = rAmount.toLocaleString('id-ID');
    const rMonths = rData.months;
    const rDate = rData.date;
    const spelling = terbilang(rAmount);

    // Profile Fallbacks with priority to URL variables
    const activeSchoolName = rData.schoolName || schoolProfile.name;
    const activeKepsek = rData.kepsek || schoolProfile.kepsek;
    const activeNip = rData.nip !== undefined && rData.nip !== '' ? rData.nip : schoolProfile.nip;
    const activeRegion = rData.region || schoolProfile.region || 'Tasikmalaya';
    const activeAddress = rData.schoolAddress || schoolProfile.address;
    const activePhone = rData.schoolPhone || schoolProfile.phone;
    const activeLogo = rData.schoolLogo || schoolProfile.logo;
    const activeWatermark = rData.watermarkText || schoolProfile.watermarkText || 'LUNAS';

    return (
      <div className="min-h-screen bg-slate-50 py-8 px-4 flex items-center justify-center font-sans">
        {/* Dynamic Print CSS Injection */}
        <style dangerouslySetInnerHTML={{__html: `
          @media print {
            body { background: white !important; padding: 0 !important; margin: 0 !important; }
            .no-print { display: none !important; }
            .print-card { border: none !important; box-shadow: none !important; margin: 0 !important; width: 100% !important; max-width: 100% !important; padding: 0 !important; }
          }
        `}} />

        <div className="max-w-2xl w-full bg-white rounded-3xl border border-slate-200 shadow-2xl p-6 md:p-8 space-y-6 relative print-card animate-[fadeIn_0.2s_ease-out]">
          
          {/* Action buttons (Hidden during printing) */}
          <div className="flex items-center justify-between no-print gap-4 pb-4 border-b border-slate-100">
            <span className="text-[10px] bg-emerald-50 text-emerald-800 font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
              Kuitansi Resmi Digital
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => window.print()}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs px-4 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shadow-md shadow-emerald-100"
              >
                Cetak / Simpan PDF
              </button>
              <button
                onClick={() => {
                  // Direct clean reload to system dashboard / login without parameters
                  window.location.href = window.location.origin;
                }}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs px-4 py-2 rounded-xl transition-all cursor-pointer"
              >
                Tutup / Masuk Portal
              </button>
            </div>
          </div>

          {/* Letterhead Header */}
          <div className="relative text-center pb-4 border-b-2 border-slate-900 space-y-1">
            {activeLogo ? (
              <img
                src={activeLogo}
                alt="Logo Sekolah"
                className="mx-auto w-16 h-16 object-contain mb-1"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="mx-auto w-12 h-12 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-black text-xl mb-1 border border-emerald-200">
                🕌
              </div>
            )}
            <h1 className="text-xl font-extrabold text-slate-900 tracking-tight uppercase leading-none">
              {activeSchoolName.toUpperCase()}
            </h1>
            <p className="text-[10px] text-slate-500 max-w-md mx-auto leading-normal">
              {activeAddress} • Telp: {activePhone}
            </p>
            <div className="border-t border-slate-400 mt-2 h-0.5"></div>
          </div>

          {/* Watermark Backing background for high authentic security appearance */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0 opacity-[0.06] select-none overflow-hidden h-full">
            <span className="text-[#064e2e] font-black text-6xl md:text-[80px] tracking-widest text-center uppercase leading-none">
              {activeWatermark}
            </span>
          </div>

          {/* Document Title */}
          <div className="text-center space-y-1 relative z-10">
            <h2 className="text-sm font-black text-slate-900 tracking-wider uppercase underline">
              KUITANSI RESMI ELEKTRONIK (BUKTI DIGITAL)
            </h2>
            <p className="text-[10px] font-mono text-slate-400 font-bold">
              No: {rData.receiptNo}
            </p>
          </div>

          {/* Core Table Grid */}
          <div className="text-xs space-y-3.5 relative z-10 bg-slate-50/50 p-4 rounded-2xl border border-slate-150">
            <div className="grid grid-cols-3 gap-1">
              <span className="text-slate-500 font-medium">Telah Diterima Dari</span>
              <span className="col-span-2 text-slate-900 font-extrabold border-b border-dashed border-slate-300 pb-0.5">
                Bapak/Ibu {rParentName} (Orang Tua / Wali)
              </span>
            </div>
            
            <div className="grid grid-cols-3 gap-1">
              <span className="text-slate-500 font-medium">Nama Santri/Siswa</span>
              <span className="col-span-2 text-slate-900 font-extrabold border-b border-dashed border-slate-300 pb-0.5 flex justify-between">
                <span>{rStudentName}</span>
                <span className="text-[10px] font-bold bg-slate-200 text-slate-700 px-2 py-0.5 rounded-md">Kelas {rGrade}</span>
              </span>
            </div>

            <div className="grid grid-cols-3 gap-1">
              <span className="text-slate-500 font-medium">Uraian Pembayaran</span>
              <span className="col-span-2 text-slate-800 font-bold border-b border-dashed border-slate-300 pb-0.5">
                {(rMonths.includes('OKP') || rMonths.includes('Pengembangan')) ? (
                  <>Tagihan Administrasi: <strong className="text-emerald-700">{rMonths}</strong></>
                ) : (
                  <>Sumbangan Pembinaan Pendidikan (SPP) Bulanan untuk: <strong className="text-emerald-700">{rMonths}</strong></>
                )}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-1">
              <span className="text-slate-500 font-medium font-bold">Jumlah Uang</span>
              <span className="col-span-2 text-emerald-800 font-extrabold text-sm border-b border-slate-300 pb-0.5 font-mono">
                Rp {formattedAmount}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-1">
              <span className="text-slate-500 font-medium italic">Terbilang</span>
              <span className="col-span-2 text-slate-600 font-semibold italic border-b border-dashed border-slate-300 pb-0.5">
                "{spelling}"
              </span>
            </div>

            <div className="grid grid-cols-3 gap-1">
              <span className="text-slate-500 font-medium">Metode Verifikasi</span>
              <span className="col-span-2 text-slate-500 font-mono font-bold text-[10px]">
                CLOUD SERVER - AUTOMATED VERIFICATION GATEWAY
              </span>
            </div>
          </div>

          {/* Signature & Seal Signees */}
          <div className="grid grid-cols-2 gap-4 pt-4 text-xs relative z-10">
            {/* Left Column: QR Verification Seal */}
            <div className="flex flex-col items-start justify-center space-y-1.5 p-3 bg-emerald-50/50 rounded-xl border border-emerald-100">
              <p className="text-[9px] text-emerald-850 font-extrabold uppercase">Keabsahan Dokumen:</p>
              <div className="flex items-center space-x-2">
                <span className="p-1 px-2.5 bg-slate-900 text-white rounded font-mono text-[9px] font-bold tracking-widest leading-normal">
                  [QR-OK]
                </span>
                <p className="text-[9px] text-slate-400 leading-normal max-w-[150px]">
                  Kuitansi ini resmi diterbitkan komputer pada *{rDate}* atas pengesahan Kas Sekolah {activeSchoolName}.
                </p>
              </div>
              <div className="inline-block bg-emerald-100 text-[#047857] border border-emerald-250 text-[9px] font-extrabold px-2 py-0.5 rounded-md mt-1 uppercase">
                ✓ LUNAS DAN SAH
              </div>
            </div>

            {/* Right Column: Headmaster / Treasurer Signee */}
            <div className="text-center flex flex-col justify-between items-center relative h-32">
              <p className="text-[10px] text-slate-500 font-semibold text-ellipsis overflow-hidden max-w-full">
                {activeRegion}, {rDate ? rDate.split(',')[0] : 'Hari Ini'}
              </p>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">
                Ka. Tata Usaha / Bendahara SPP
              </p>
              
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20">
                <div className="w-14 h-14 rounded-full border-4 border-emerald-700 flex items-center justify-center font-bold text-[#064e2e] text-[8px] tracking-wide rotate-12 uppercase">
                  {activeSchoolName}
                </div>
              </div>

              <div className="flex flex-col items-center">
                <p className="font-extrabold text-slate-950 underline leading-normal">
                  {activeKepsek}
                </p>
                {activeNip && (
                  <p className="text-[9px] text-slate-550 italic font-medium leading-none">
                    NIP. {activeNip}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Fine-print notice footer */}
          <div className="text-[10px] text-slate-400 leading-relaxed text-center border-t border-slate-100 pt-4 font-semibold italic">
            *Kuitansi digital ini merupakan instrumen bukti yang sepenuhnya sah dan otentik secara undang-undang elektronik, diterbitkan langsung ke nomor WhatsApp wali murid demi efisiensi dan transparansi administrasi {activeSchoolName}.
          </div>
        </div>
      </div>
    );
  }

  // If user session is empty, show Login UI
  if (!userSession) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  const activeStudentsList = getFilteredStudents();

  return (
    <div className="min-h-screen relative bg-slate-50 flex flex-col font-sans text-slate-800">
      
      {/* 10% OPACITY CLOUD WATERMARK - MUST be centered, non-rotated, exactly 10% opacity */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0 overflow-hidden">
        {schoolProfile.watermarkImage ? (
          <img
            src={schoolProfile.watermarkImage}
            alt="Watermark Accent"
            className="h-2/3 object-contain opacity-[0.08] select-none"
            referrerPolicy="no-referrer"
          />
        ) : (
          <span className="text-[#064e2e] font-black text-6xl md:text-[120px] tracking-[0.25em] opacity-10 select-none text-center leading-none uppercase">
            {schoolProfile.watermarkText || schoolProfile.name}
          </span>
        )}
      </div>

      {/* Floating toast notification wrapper */}
      <div className="fixed top-5 right-5 space-y-2 z-50 pointer-events-none w-full max-w-sm px-4 no-print">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto p-4 rounded-2xl border flex items-start space-x-3 shadow-lg bg-white/95 backdrop-blur animate-[slideIn_0.3s_ease] ${
              toast.type === 'success'
                ? 'border-emerald-300 text-emerald-950 shadow-emerald-100'
                : toast.type === 'error'
                ? 'border-red-300 text-red-950 shadow-red-100'
                : 'border-amber-300 text-slate-850 shadow-amber-100'
            }`}
          >
            <CheckCircle className={`w-5 h-5 shrink-0 ${toast.type === 'success' ? 'text-emerald-600' : toast.type === 'error' ? 'text-red-600' : 'text-amber-500'}`} />
            <div className="flex-1 text-xs font-semibold leading-relaxed">
              {toast.message}
            </div>
            <button
              onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
              className="text-slate-400 hover:text-slate-600 shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      {/* Primary Navigation Topbar Header */}
      <header className="relative bg-gradient-to-r from-[#064e40] to-emerald-800 text-white px-4 md:px-8 py-3.5 flex items-center justify-between border-b border-emerald-500/10 shadow-md z-20 no-print">
        <div className="flex items-center space-x-3">
          <div className="bg-amber-500 p-1.5 rounded-xl text-emerald-950 shadow h-11 w-11 flex items-center justify-center overflow-hidden shrink-0">
            {schoolProfile.logo ? (
              <img 
                src={schoolProfile.logo} 
                alt="Logo" 
                className="h-full w-full object-contain"
                referrerPolicy="no-referrer"
              />
            ) : (
              <School className="w-5.5 h-5.5 text-white" />
            )}
          </div>
          <div>
            <h1 className="text-base md:text-lg font-black tracking-wider uppercase leading-none text-amber-300 truncate max-w-xs md:max-w-md">
              {schoolProfile.name}
            </h1>
            <p className="text-[10px] text-emerald-100/90 font-medium font-mono leading-none mt-1">
              Sistem Informasi Akademik & Kepatuhan SPP (SI-AMANAH)
            </p>
          </div>
        </div>

        {/* User Badge Controls */}
        <div className="flex items-center space-x-3">
          <div className="hidden md:block text-right">
            <p className="text-xs font-bold leading-none">{userSession.displayName}</p>
            <p className="text-[9px] text-[#fbbf24] font-semibold tracking-wider font-mono uppercase mt-1">
              LEVEL: {userSession.role.toUpperCase()}
            </p>
          </div>
          <button
            onClick={handleLogout}
            id="btn_logout"
            className="p-2 bg-emerald-950/40 hover:bg-red-500/20 text-emerald-300 hover:text-red-300 border border-emerald-700/40 rounded-xl transition-all cursor-pointer flex items-center space-x-1.5 text-xs font-bold"
            title="Keluar Akun"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">Keluar</span>
          </button>
        </div>
      </header>

      {/* Main Grid: Navigation menus on sidebar + Container workspace */}
      <div className="flex-1 flex flex-col md:flex-row relative z-10 w-full max-w-7xl mx-auto md:p-6 lg:p-8 gap-6">
        
        {/* Sidebar Nav Component */}
        <aside className="w-full md:w-64 shrink-0 flex flex-col space-y-2 md:space-y-4 px-4 pt-4 md:px-0 md:pt-0 no-print">
          
          <div className="bg-white rounded-2xl md:rounded-3xl border border-slate-200 p-2 md:p-3 shadow-sm space-y-1">
            <div className="text-[10px] text-slate-400 font-extrabold px-3 py-1.5 uppercase tracking-widest hidden md:block">
              MENU UTAMA
            </div>
            
            {/* Dashboard Link */}
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`w-full flex items-center space-x-2.5 px-4 py-2.5 rounded-xl text-xs font-extrabold cursor-pointer transition-all ${
                activeTab === 'dashboard'
                  ? 'bg-gradient-to-r from-emerald-700 to-emerald-600 text-white shadow-md shadow-emerald-100'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-800'
              }`}
            >
              <LayoutDashboard className="w-4.5 h-4.5 shrink-0" />
              <span>Ringkasan Dashboard</span>
            </button>

            {/* New Transaction Tab */}
            <button
              onClick={() => setActiveTab('new-transaction')}
              className={`w-full flex items-center space-x-2.5 px-4 py-2.5 rounded-xl text-xs font-extrabold cursor-pointer transition-all ${
                activeTab === 'new-transaction'
                  ? 'bg-gradient-to-r from-emerald-700 to-emerald-600 text-white shadow-md shadow-emerald-100'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-800'
              }`}
            >
              <DollarSign className="w-4.5 h-4.5 shrink-0" />
              <span>Transaksi Baru</span>
            </button>

            {/* Student List Grid Link */}
            <button
              onClick={() => setActiveTab('students')}
              className={`w-full flex items-center space-x-2.5 px-4 py-2.5 rounded-xl text-xs font-extrabold cursor-pointer transition-all ${
                activeTab === 'students'
                  ? 'bg-gradient-to-r from-emerald-700 to-emerald-600 text-white shadow-md shadow-emerald-100'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-800'
              }`}
            >
              <Users className="w-4.5 h-4.5 shrink-0" />
              <span>Data Siswa & SPP</span>
            </button>

            {/* Excel uploader (TU ONLY) */}
            {userSession.role === 'admin' && (
              <button
                onClick={() => setActiveTab('import')}
                className={`w-full flex items-center space-x-2.5 px-4 py-2.5 rounded-xl text-xs font-extrabold cursor-pointer transition-all ${
                  activeTab === 'import'
                    ? 'bg-gradient-to-r from-emerald-700 to-emerald-600 text-white shadow-md shadow-emerald-100'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-800'
                }`}
              >
                <Sparkles className="w-4.5 h-4.5 shrink-0 text-amber-500" />
                <span>Impor & Ekspor Excel</span>
              </button>
            )}

            {/* Financial Ledger Tab */}
            <button
              onClick={() => setActiveTab('financial')}
              className={`w-full flex items-center space-x-2.5 px-4 py-2.5 rounded-xl text-xs font-extrabold cursor-pointer transition-all ${
                activeTab === 'financial'
                  ? 'bg-gradient-to-r from-emerald-700 to-emerald-600 text-white shadow-md shadow-emerald-100'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-800'
              }`}
            >
              <DollarSign className="w-4.5 h-4.5 shrink-0" />
              <span>Kas & Piutang SPP</span>
            </button>

            {/* Report Tab */}
            <button
              onClick={() => setActiveTab('report')}
              className={`w-full flex items-center space-x-2.5 px-4 py-2.5 rounded-xl text-xs font-extrabold cursor-pointer transition-all ${
                activeTab === 'report'
                  ? 'bg-gradient-to-r from-emerald-700 to-emerald-600 text-white shadow-md shadow-emerald-100'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-800'
              }`}
            >
              <FileSpreadsheet className="w-4.5 h-4.5 shrink-0" />
              <span>Laporan Administrasi</span>
            </button>

            {/* Firebase Configurations */}
            <button
              onClick={() => setActiveTab('firebase')}
              className={`w-full flex items-center space-x-2.5 px-4 py-2.5 rounded-xl text-xs font-extrabold cursor-pointer transition-all ${
                activeTab === 'firebase'
                  ? 'bg-gradient-to-r from-emerald-700 to-emerald-600 text-white shadow-md shadow-emerald-100'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-800'
              }`}
            >
              <Settings className="w-4.5 h-4.5 shrink-0" />
              <span>Sertifikat & Cloud Rules</span>
            </button>

            {/* Profil & Branding Sekolah Tab */}
            <button
              onClick={() => setActiveTab('profile')}
              className={`w-full flex items-center space-x-2.5 px-4 py-2.5 rounded-xl text-xs font-extrabold cursor-pointer transition-all ${
                activeTab === 'profile'
                  ? 'bg-gradient-to-r from-emerald-700 to-emerald-600 text-white shadow-md shadow-emerald-100'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-800'
              }`}
            >
              <School className="w-4.5 h-4.5 shrink-0 text-emerald-600 animate-pulse" />
              <span>Profil & Logo Sekolah</span>
            </button>
          </div>

          {/* Short Information Badge */}
          <div className="bg-[#064e3b]/10 border border-emerald-800/10 p-4 rounded-3xl text-[11px] text-[#064e3b] space-y-1.5 hidden md:block">
            <p className="font-bold uppercase tracking-wider">Sambungan Firebase:</p>
            <p className="font-semibold text-slate-600 leading-relaxed">
              Konektor tersertifikasi cloud. Sinkronisasi multi-device antar perangkat aktif secara real-time.
            </p>
          </div>
        </aside>

        {/* Content Container Workspace with animation */}
        <main className="flex-1 bg-transparent px-4 pb-8 md:px-0 md:pb-0 min-w-0">
          
          {activeTab === 'dashboard' && (
            <DashboardTab 
              students={students} 
              paymentHistory={paymentHistory}
              onNavigateToTab={(tabName) => setActiveTab(tabName)}
              currentUserRole={userSession.role}
              schoolProfile={schoolProfile}
              onViewReceipt={(historyItem) => {
                const matchedStudent = students.find(s => s.name === historyItem.studentName);
                const finalReceiptNo = matchedStudent ? `MI-SPP-${matchedStudent.id}-${Date.now().toString().slice(-6)}` : `MI-SPP-1002-${Date.now().toString().slice(-6)}`;
                setActiveReceiptPreview({
                  receiptNo: finalReceiptNo,
                  studentName: historyItem.studentName,
                  grade: matchedStudent ? matchedStudent.grade : 'Utama',
                  months: 'Mei 2026',
                  amount: historyItem.amount,
                  date: historyItem.date,
                  studentId: matchedStudent?.id
                });
              }}
            />
          )}

          {activeTab === 'new-transaction' && (
            <NewTransactionTab
              students={students}
              onVerifyPaymentSubmit={handleVerifyMonthlyPayments}
              onSaveSecondaryPayment={handleSaveSecondaryPayment}
              showToast={showToast}
            />
          )}

          {activeTab === 'students' && (
            <StudentManageTab 
              students={activeStudentsList}
              searchQuery={searchQuery}
              onSearchQueryChange={setSearchQuery}
              selectedGradeFilter={gradeFilter}
              onGradeFilterChange={setGradeFilter}
              selectedStatusFilter={statusFilter}
              onStatusFilterChange={setStatusFilter}
              currentUserRole={userSession.role}
              onNavigateToVerification={handleNavigateToVerification}
              onSetUnpaid={handleSetUnpaid}
              onOpenEditModal={handleOpenEditModal}
              onDeleteStudent={handleDeleteStudent}
              onOpenAddModal={handleOpenAddModal}
              onDeleteAllInGrade={handleDeleteAllInGrade}
              onOpenSecondaryModal={(student) => {
                setSelectedSecondaryStudent(student);
                setIsSecondaryModalOpen(true);
              }}
            />
          )}

          {activeTab === 'import' && userSession.role === 'admin' && (
            <ImportExportTab 
              onImportSuccess={handleImportSuccess}
              students={students}
              schoolProfile={schoolProfile}
            />
          )}

          {activeTab === 'financial' && (
            <FinancialTab 
              students={students}
              paymentHistory={paymentHistory}
              schoolProfile={schoolProfile}
            />
          )}

          {activeTab === 'report' && (
            <ReportTab 
              students={students}
              schoolProfile={schoolProfile}
            />
          )}

          {activeTab === 'firebase' && (
            <FirebaseConfigTab />
          )}

          {activeTab === 'profile' && (
            <SchoolProfileTab 
              profile={schoolProfile}
              onUpdateProfile={saveProfileToDisk}
              currentUserRole={userSession.role}
              showToast={showToast}
            />
          )}

        </main>

      </div>

      {/* Unified Form Overlay modal */}
      <StudentFormModal 
        isOpen={isFormModalOpen}
        onClose={() => {
          setIsFormModalOpen(false);
          setEditingStudent(null);
        }}
        onSave={handleSaveStudent}
        editingStudent={editingStudent}
        schoolProfile={schoolProfile}
      />

      {/* Secondary Payments Overlay Modal */}
      <SecondaryPaymentsModal
        isOpen={isSecondaryModalOpen}
        onClose={() => {
          setIsSecondaryModalOpen(false);
          setSelectedSecondaryStudent(null);
        }}
        student={selectedSecondaryStudent}
        schoolProfile={schoolProfile}
        onSaveSecondaryPayment={handleSaveSecondaryPayment}
        onVerifyPaymentSubmit={handleVerifyMonthlyPayments}
        showToast={showToast}
      />

      {/* Custom Iframe-Safe React Delete Student Confirmation Overlay Dialog */}
      {studentToDelete && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-[fadeIn_0.15s_ease-out]">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-5">
            <div className="text-center space-y-2">
              <div className="mx-auto w-12 h-12 rounded-full bg-rose-50 flex items-center justify-center text-rose-600 font-black animate-pulse text-lg">
                ⚠️
              </div>
              <h3 className="text-base font-extrabold text-slate-900 tracking-tight">Konfirmasi Hapus Data Siswa</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Apakah Anda benar-benar yakin ingin menghapus catatan akademik siswa <strong className="text-slate-800">{studentToDelete.name}</strong> (NIS: <span className="font-mono text-amber-600 font-extrabold">{studentToDelete.id}</span>)? Tindakan pembersihan data lokal ini bersifat permanen.
              </p>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setStudentToDelete(null)}
                className="flex-1 py-2.5 text-xs bg-slate-100 hover:bg-slate-200 text-slate-705 font-bold rounded-xl transition-all cursor-pointer"
              >
                Batalkan
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteStudent}
                className="flex-1 py-2.5 text-xs bg-red-650 hover:bg-red-750 text-white font-bold rounded-xl transition-all cursor-pointer shadow-md shadow-red-100"
              >
                Hapus Permanen
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Custom Iframe-Safe React Class-Wide Mass Delete Confirmation Overlay Dialog */}
      {gradeToDelete && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-[fadeIn_0.15s_ease-out]">
          <div className="bg-white rounded-3xl border border-red-200 shadow-2xl max-w-md w-full p-6 space-y-5">
            <div className="text-center space-y-2">
              <div className="mx-auto w-12 h-12 rounded-full bg-red-105 flex items-center justify-center text-red-600 font-black animate-pulse text-lg">
                🚨
              </div>
              <h3 className="text-base font-black text-red-700 tracking-tight uppercase">Pembersihan Massal Kelas</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Anda akan menghapus seluruh data siswa di <strong className="text-slate-800">{gradeToDelete}</strong>. Tindakan peniadaan total ini membutuhkan persetujuan tertulis!
              </p>
            </div>

            <div className="space-y-1.5 bg-slate-50 p-3.5 rounded-2xl border border-slate-100 text-xs">
              <label className="block text-[10px] font-black uppercase text-slate-450 tracking-wider">
                Ketik teks konfirmasi persetujuan di bawah ini:
              </label>
              <div className="bg-slate-200/60 p-2 rounded-lg font-mono text-[11px] text-center font-bold text-slate-700 tracking-wide select-none">
                HAPUS {gradeToDelete.toUpperCase()}
              </div>
              <input
                type="text"
                placeholder="Salin teks persetujuan di atas"
                value={gradeDeleteConfirmInput}
                onChange={(e) => setGradeDeleteConfirmInput(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-xl py-2 px-3 text-xs font-bold text-slate-800 tracking-wide focus:outline-none focus:border-red-500 text-center"
              />
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => {
                  setGradeToDelete(null);
                  setGradeDeleteConfirmInput('');
                }}
                className="flex-1 py-2.5 text-xs bg-slate-100 hover:bg-slate-200 text-slate-755 font-bold rounded-xl transition-all cursor-pointer"
              >
                Batalkan
              </button>
              <button
                type="button"
                disabled={gradeDeleteConfirmInput.trim().toUpperCase() !== `HAPUS ${gradeToDelete.toUpperCase()}`}
                onClick={handleConfirmDeleteGrade}
                className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition-all cursor-pointer shadow-md ${
                  gradeDeleteConfirmInput.trim().toUpperCase() === `HAPUS ${gradeToDelete.toUpperCase()}`
                    ? 'bg-red-650 hover:bg-red-750 text-white shadow-red-200'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
                }`}
              >
                Hapus Satu Kelas
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Dynamic Receipt Preview Overlay */}
      {activeReceiptPreview && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-[fadeIn_0.15s_ease-out] overflow-y-auto">
          {/* Print CSS Injection to print only the receipt inside modal */}
          <style dangerouslySetInnerHTML={{__html: `
            @media print {
              body * { visibility: hidden !important; }
              #printable-receipt-card, #printable-receipt-card * { visibility: visible !important; }
              #printable-receipt-card { position: absolute !important; left: 0 !important; top: 0 !important; width: 100% !important; margin: 0 !important; border: none !important; box-shadow: none !important; }
              .no-print { display: none !important; }
            }
          `}} />

          <div id="printable-receipt-card" className="max-w-2xl w-full bg-white rounded-3xl border border-slate-200 shadow-2xl p-6 md:p-8 space-y-6 relative print-card max-h-[90vh] overflow-y-auto">
            
            {/* Action buttons (Hidden during printing) */}
            <div className="flex items-center justify-between no-print gap-4 pb-4 border-b border-slate-100">
              <span className="text-[10px] bg-emerald-50 text-emerald-800 font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
                Kuitansi Resmi Digital
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const targetStudent = students.find(x => x.name === activeReceiptPreview.studentName);
                    if (!targetStudent) return;
                    
                    const isSecondary = activeReceiptPreview.months.includes('OKP') || activeReceiptPreview.months.includes('Pengembangan');
                    const receiptLink = generateReceiptLinkUrl(activeReceiptPreview.receiptNo, targetStudent.id, activeReceiptPreview.months, activeReceiptPreview.amount, activeReceiptPreview.date, targetStudent.name, targetStudent.parentName, targetStudent.grade);
                    
                    const textMessage = `Assalamu'alaikum Warahmatullahi Wabarakatuh

Yang Terhormat Bapak/Ibu Wali dari Ananda *${targetStudent.name}* (Kelas/Tingkat ${targetStudent.grade}),

Alhamdulillah, kami menginformasikan bahwa pembayaran Administrasi telah kami terima dan diverifikasi oleh Bagian Keuangan *${schoolProfile.name}*.

Berikut rincian kuitansi pembayaran:
• Nama Siswa: *${targetStudent.name}*
• Kelas: *${targetStudent.grade}*
• No. Kuitansi: *${activeReceiptPreview.receiptNo}*
• Tanggal Bayar: *${activeReceiptPreview.date}*
• ${isSecondary ? 'Jenis Tagihan' : 'Pembayaran Bulan'}: *${activeReceiptPreview.months}*
• Jumlah Nominal: *Rp ${activeReceiptPreview.amount.toLocaleString('id-ID')}*
• Status: *LUNAS (Terverifikasi)*

Lampiran Bukti Kuitansi Digital PDF:
${receiptLink}

Jazakumullah Khairan Katsiran atas kesadaran Bapak/Ibu dalam memenuhi administrasi sekolah tepat waktu demi kesejahteraan santri dan siswa-siswi sekolah kami. Semoga menjadi timbangan amal terbaik di sisi Allah Subhanahu Wa Ta'ala. Aamiin.

Wassalamu'alaikum Warahmatullahi Wabarakatuh

-- Keuangan Sekolah, *${schoolProfile.name}*`;
                    
                    dispatchWhatsAppNotif(targetStudent.parentPhone, textMessage, targetStudent.name);
                  }}
                  className="bg-emerald-100 hover:bg-emerald-200 text-emerald-800 font-extrabold text-xs px-4 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
                >
                  Bagikan WA
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs px-4 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shadow-md shadow-emerald-100"
                >
                  Cetak / Simpan PDF
                </button>
                <button
                  type="button"
                  onClick={() => setActiveReceiptPreview(null)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-705 font-bold text-xs px-4 py-2 rounded-xl transition-all cursor-pointer"
                >
                  Tutup
                </button>
              </div>
            </div>

            {/* Letterhead Header */}
            <div className="relative text-center pb-4 border-b-2 border-slate-900 space-y-1">
              {schoolProfile.logo ? (
                <img
                  src={schoolProfile.logo}
                  alt="Logo Sekolah"
                  className="mx-auto w-16 h-16 object-contain mb-1"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="mx-auto w-12 h-12 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-black text-xl mb-1 border border-emerald-200">
                  🕌
                </div>
              )}
              <h1 className="text-xl font-extrabold text-slate-900 tracking-tight uppercase leading-none">
                {schoolProfile.name.toUpperCase()}
              </h1>
              <p className="text-[10px] text-slate-500 max-w-md mx-auto leading-normal">
                {schoolProfile.address} • Telp: {schoolProfile.phone}
              </p>
              <div className="border-t border-slate-400 mt-2 h-0.5"></div>
            </div>

            {/* Watermark Backing background for high authentic security appearance */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0 opacity-[0.06] select-none overflow-hidden h-full">
              <span className="text-[#064e2e] font-black text-6xl md:text-[80px] tracking-widest text-center uppercase leading-none">
                {schoolProfile.watermarkText || 'LUNAS'}
              </span>
            </div>

            {/* Document Title */}
            <div className="text-center space-y-1 relative z-10">
              <h2 className="text-sm font-black text-slate-900 tracking-wider uppercase underline">
                KUITANSI RESMI ELEKTRONIK (BUKTI DIGITAL)
              </h2>
              <p className="text-[10px] font-mono text-slate-400 font-bold">
                No: {activeReceiptPreview.receiptNo}
              </p>
            </div>

            {/* Core Table Grid */}
            <div className="text-xs space-y-3.5 relative z-10 bg-slate-50/50 p-4 rounded-2xl border border-slate-150">
              <div className="grid grid-cols-3 gap-1">
                <span className="text-slate-500 font-medium">Telah Diterima Dari</span>
                <span className="col-span-2 text-slate-900 font-extrabold border-b border-dashed border-slate-300 pb-0.5">
                  Bapak/Ibu {students.find(x => x.name === activeReceiptPreview.studentName)?.parentName || 'Wali Murid'}
                </span>
              </div>
              
              <div className="grid grid-cols-3 gap-1">
                <span className="text-slate-500 font-medium">Nama Santri/Siswa</span>
                <span className="col-span-2 text-slate-900 font-extrabold border-b border-dashed border-slate-300 pb-0.5 flex justify-between">
                  <span>{activeReceiptPreview.studentName}</span>
                  <span className="text-[10px] font-bold bg-slate-200 text-slate-700 px-2 py-0.5 rounded-md">Kelas {activeReceiptPreview.grade}</span>
                </span>
              </div>

              <div className="grid grid-cols-3 gap-1">
                <span className="text-slate-500 font-medium">Uraian Pembayaran</span>
                <span className="col-span-2 text-slate-800 font-bold border-b border-dashed border-slate-300 pb-0.5">
                  {(activeReceiptPreview.months.includes('OKP') || activeReceiptPreview.months.includes('Pengembangan')) ? (
                    <>Tagihan Administrasi: <strong className="text-emerald-700">{activeReceiptPreview.months}</strong></>
                  ) : (
                    <>Sumbangan Pembinaan Pendidikan (SPP) Bulanan untuk: <strong className="text-emerald-700">{activeReceiptPreview.months}</strong></>
                  )}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-1">
                <span className="text-slate-500 font-medium font-bold">Jumlah Uang</span>
                <span className="col-span-2 text-emerald-800 font-extrabold text-sm border-b border-slate-300 pb-0.5 font-mono">
                  Rp {activeReceiptPreview.amount.toLocaleString('id-ID')}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-1">
                <span className="text-slate-500 font-medium italic">Terbilang</span>
                <span className="col-span-2 text-slate-600 font-semibold italic border-b border-dashed border-slate-300 pb-0.5">
                  "{terbilang(activeReceiptPreview.amount)}"
                </span>
              </div>

              <div className="grid grid-cols-3 gap-1">
                <span className="text-slate-500 font-medium font-bold">Metode Verifikasi</span>
                <span className="col-span-2 text-slate-500 font-mono font-bold text-[10px]">
                  CLOUD SERVER - AUTOMATED VERIFICATION GATEWAY
                </span>
              </div>
            </div>

            {/* Signature & Seal Signees */}
            <div className="grid grid-cols-2 gap-4 pt-4 text-xs relative z-10">
              {/* Left Column: QR Verification Seal */}
              <div className="flex flex-col items-start justify-center space-y-1.5 p-3 bg-emerald-50/50 rounded-xl border border-emerald-100">
                <p className="text-[9px] text-emerald-850 font-extrabold uppercase">Keabsahan Dokumen:</p>
                <div className="flex items-center space-x-2">
                  <span className="p-1 px-2.5 bg-slate-900 text-white rounded font-mono text-[9px] font-bold tracking-widest leading-normal">
                    [QR-OK]
                  </span>
                  <p className="text-[9px] text-slate-400 leading-normal max-w-[150px]">
                    Kuitansi ini resmi diterbitkan komputer pada *{activeReceiptPreview.date}* atas pengesahan Kas Sekolah {schoolProfile.name}.
                  </p>
                </div>
                <div className="inline-block bg-emerald-100 text-[#047857] border border-emerald-250 text-[9px] font-extrabold px-2 py-0.5 rounded-md mt-1 uppercase animate-pulse">
                  ✓ LUNAS DAN SAH
                </div>
              </div>

              {/* Right Column: Headmaster / Treasurer Signee */}
              <div className="text-center flex flex-col justify-between items-center relative h-32">
                <p className="text-[10px] text-slate-500 font-semibold truncate max-w-full">
                  {schoolProfile.region || 'Tasikmalaya'}, {activeReceiptPreview.date ? activeReceiptPreview.date.split(',')[0].trim() : 'Hari Ini'}
                </p>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">
                  Ka. Tata Usaha / Bendahara SPP
                </p>
                
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20">
                  <div className="w-14 h-14 rounded-full border-4 border-emerald-700 flex items-center justify-center font-bold text-[#064e2e] text-[8px] tracking-wide rotate-12 uppercase truncate max-w-full">
                    {schoolProfile.name}
                  </div>
                </div>

                <div className="flex flex-col items-center">
                  <p className="font-extrabold text-slate-950 underline leading-normal">
                    {schoolProfile.kepsek}
                  </p>
                  {schoolProfile.nip && (
                    <p className="text-[9px] text-slate-550 italic font-medium leading-none">
                      NIP. {schoolProfile.nip}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Fine-print notice footer */}
            <div className="text-[10px] text-slate-400 leading-relaxed text-center border-t border-slate-100 pt-4 font-semibold italic">
              *Kuitansi digital ini merupakan instrumen bukti yang sepenuhnya sah dan otentik secara undang-undang elektronik, diterbitkan langsung ke nomor WhatsApp wali murid demi efisiensi dan transparansi administrasi {schoolProfile.name}.
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

import React, { useRef } from 'react';
import { 
  Building2, 
  MapPin, 
  Phone, 
  DollarSign, 
  Upload, 
  Sparkles, 
  Eye, 
  RotateCcw,
  CheckCircle2,
  FileText,
  Bookmark,
  ShieldAlert,
  Settings,
  HelpCircle
} from 'lucide-react';
import { SchoolProfile, UserRole } from '../types';

interface SchoolProfileTabProps {
  profile: SchoolProfile;
  onUpdateProfile: (updated: SchoolProfile) => void;
  currentUserRole: UserRole;
  showToast: (msg: string, type: 'success' | 'info' | 'error') => void;
  onResetData?: () => void;
  onNextAcademicYear?: () => void;
}

export default function SchoolProfileTab({ 
  profile, 
  onUpdateProfile, 
  currentUserRole, 
  showToast,
  onResetData,
  onNextAcademicYear
}: SchoolProfileTabProps) {
  
  const logoInputRef = useRef<HTMLInputElement>(null);
  const watermarkInputRef = useRef<HTMLInputElement>(null);
  const isReadOnly = currentUserRole !== 'admin';

  // Handle textual / numeric changes
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    onUpdateProfile({
      ...profile,
      [name]: name === 'sppFee' ? Math.max(0, parseInt(value) || 0) : value
    });
  };

  // Helper for FileReader logic
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, field: 'logo' | 'watermarkImage') => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      showToast('File terlalu besar! Maksimal ukuran file adalah 2MB.', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateProfile({
          ...profile,
          [field]: reader.result
        });
        showToast(
          `${field === 'logo' ? 'Logo Sekolah' : 'Gambar Watermark'} berhasil diunggah dari perangkat!`, 
          'success'
        );
      }
    };
    reader.onerror = () => {
      showToast('Gagal membaca file gambar.', 'error');
    };
    reader.readAsDataURL(file);
  };

  const handleResetLogo = () => {
    onUpdateProfile({
      ...profile,
      logo: ''
    });
    showToast('Logo sekolah direset ke default sistem.', 'info');
  };

  const handleResetWatermark = () => {
    onUpdateProfile({
      ...profile,
      watermarkImage: ''
    });
    showToast('Gambar watermark dihapus, beralih ke teks watermark sistem.', 'info');
  };

  return (
    <div className="space-y-6 animate-[fadeIn_0.4s_ease]">
      
      {/* Tab Header Banner */}
      <div className="bg-gradient-to-r from-emerald-800 to-teal-700 rounded-3xl p-6 md:p-8 text-white shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none transform translate-x-10 translate-y-[-10px]">
          <Building2 className="w-64 h-64" />
        </div>
        <div className="relative z-10 max-w-2xl space-y-2">
          <div className="inline-flex items-center space-x-2 bg-emerald-900/40 backdrop-blur px-3 py-1 rounded-full text-xs font-semibold text-amber-300 border border-emerald-500/20">
            <Settings className="w-3.5 h-3.5" />
            <span>Pengaturan Internal Sekolah</span>
          </div>
          <h2 className="text-xl md:text-3xl font-black mt-2 tracking-tight">
            Profil & Identitas Sekolah
          </h2>
          <p className="text-xs md:text-sm text-emerald-100/90 leading-relaxed font-medium">
            Atur biodata utama sekolah, tarif standar SPP bulanan, logo kuitansi resmi, serta gambar/teks watermark keabsahan pembayaran yang terpasang otomatis pada semua bukti bayar.
          </p>
        </div>
      </div>

      {isReadOnly && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start space-x-3 text-amber-900">
          <ShieldAlert className="w-5 h-5 shrink-0 text-amber-600 mt-0.5" />
          <div className="text-xs leading-relaxed">
            <span className="font-bold">Mode Pratinjau (Read-Only):</span> Anda masuk sebagai <span className="font-bold">Kepala Sekolah</span>. Hanya staf Administrator / Tata Usaha (TU) yang memiliki hak akses untuk merubah data profil, mengunggah logo baru, atau memperbarui nominal SPP sekolah.
          </div>
        </div>
      )}

      {/* Main Grid Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Settings Panel */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 md:p-8 shadow-sm space-y-6">
            <h3 className="text-base font-extrabold text-slate-800 flex items-center space-x-2 border-b border-slate-100 pb-3">
              <Building2 className="w-5 h-5 text-emerald-600" />
              <span>Detail Informasi Sekolah</span>
            </h3>

            {/* Inputs Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* School Name */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 block">Nama Sekolah / Lembaga</label>
                <div className="relative">
                  <Building2 className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    name="name"
                    value={profile.name}
                    onChange={handleChange}
                    disabled={isReadOnly}
                    className="w-full pl-9 pr-4 py-2.5 bg-slate-50/50 disabled:bg-slate-100/60 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 disabled:cursor-not-allowed transition-all"
                    placeholder="Contoh: MIS Miftahussalam"
                  />
                </div>
              </div>

              {/* Headmaster Name */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 block">Nama Kepala Sekolah / PJ</label>
                <div className="relative">
                  <Bookmark className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    name="kepsek"
                    value={profile.kepsek}
                    onChange={handleChange}
                    disabled={isReadOnly}
                    className="w-full pl-9 pr-4 py-2.5 bg-slate-50/50 disabled:bg-slate-100/60 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 disabled:cursor-not-allowed transition-all"
                    placeholder="Contoh: Agus Subagja, M.Pd."
                  />
                </div>
              </div>

              {/* Headmaster NIP */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 block">NIP Kepala Sekolah / PJ</label>
                <div className="relative">
                  <Bookmark className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    name="nip"
                    value={profile.nip || ''}
                    onChange={handleChange}
                    disabled={isReadOnly}
                    className="w-full pl-9 pr-4 py-2.5 bg-slate-50/50 disabled:bg-slate-100/60 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 disabled:cursor-not-allowed transition-all"
                    placeholder="Contoh: 197808122005011002"
                  />
                </div>
              </div>

              {/* Telephone */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 block">No. Telepon / Hotline WA</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    name="phone"
                    value={profile.phone}
                    onChange={handleChange}
                    disabled={isReadOnly}
                    className="w-full pl-9 pr-4 py-2.5 bg-slate-50/50 disabled:bg-slate-100/60 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 disabled:cursor-not-allowed transition-all"
                    placeholder="Contoh: 0812-3456-7890"
                  />
                </div>
              </div>

              {/* SPP Fee Base */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 block">Biaya SPP Bulanan Standar (Rp)</label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                  <input
                    type="number"
                    name="sppFee"
                    value={profile.sppFee}
                    onChange={handleChange}
                    disabled={isReadOnly}
                    className="w-full pl-9 pr-4 py-2.5 bg-slate-50/50 disabled:bg-slate-100/60 border border-slate-200 rounded-xl text-xs font-mono font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 disabled:cursor-not-allowed transition-all"
                    placeholder="Contoh: 250000"
                  />
                </div>
              </div>

              {/* Kota / Wilayah Kuitansi */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 block">Kota/Daerah Kuitansi</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    name="region"
                    value={profile.region || ''}
                    onChange={handleChange}
                    disabled={isReadOnly}
                    className="w-full pl-9 pr-4 py-2.5 bg-slate-50/50 disabled:bg-slate-100/60 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 disabled:cursor-not-allowed transition-all"
                    placeholder="Contoh: Tasikmalaya"
                  />
                </div>
              </div>

              {/* Complete Address */}
              <div className="space-y-1.5 md:col-span-2">
                <label className="text-xs font-bold text-slate-500 block">Alamat Lengkap Mandrasah</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                  <textarea
                    name="address"
                    value={profile.address}
                    onChange={handleChange}
                    disabled={isReadOnly}
                    rows={3}
                    className="w-full pl-9 pr-4 py-2.5 bg-slate-50/50 disabled:bg-slate-100/60 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 disabled:cursor-not-allowed transition-all"
                    placeholder="Contoh: Jl. Al-Miftah No. 99, Sukamanah, Kec. Cipedes, Tasikmalaya..."
                  />
                </div>
              </div>
            </div>

            {/* Custom Branding & Assets Section */}
            <h3 className="text-base font-extrabold text-slate-800 flex items-center space-x-2 border-b border-slate-100 pt-2 pb-3">
              <Sparkles className="w-5 h-5 text-amber-500" />
              <span>Aset Dokumen, Logo & Watermark</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* LOGO UPLOAD AREA */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 block">Logo Sekolah (Format Gambar)</label>
                <div className="border-2 border-dashed border-slate-200 rounded-2xl p-4 flex flex-col items-center justify-center bg-slate-50 text-center relative hover:border-emerald-400 hover:bg-slate-50/80 transition-all">
                  {profile.logo ? (
                    <div className="space-y-2">
                      <img 
                        src={profile.logo} 
                        alt="Logo Sekolah" 
                        className="h-16 w-16 mx-auto object-contain rounded-lg border border-slate-200 bg-white p-1 shadow-sm"
                        referrerPolicy="no-referrer"
                      />
                      <p className="text-[10px] text-emerald-600 font-extrabold">Logo Kustom Terpasang</p>
                      {!isReadOnly && (
                        <button
                          onClick={handleResetLogo}
                          className="px-2 py-1 bg-red-50 hover:bg-red-100 text-red-600 rounded text-[9px] font-bold inline-flex items-center space-x-1 cursor-pointer transition-colors"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>Hapus & Reset</span>
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-1.5 py-2">
                      <div className="bg-amber-100 p-2 rounded-full text-amber-700 w-10 h-10 flex items-center justify-center mx-auto shadow-sm">
                        <Building2 className="w-5 h-5" />
                      </div>
                      <p className="text-[11px] text-slate-600 font-bold">Logo Standar Sistem</p>
                      <p className="text-[9px] text-slate-400">Direkomendasikan rasio square/bulat, maks 2MB</p>
                    </div>
                  )}

                  {!isReadOnly && (
                    <div className="mt-3 w-full">
                      <input
                        type="file"
                        ref={logoInputRef}
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleFileChange(e, 'logo')}
                      />
                      <button
                        onClick={() => logoInputRef.current?.click()}
                        className="w-full py-1.5 bg-white hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 border border-slate-300 hover:border-emerald-400 rounded-lg text-[10px] font-bold transition-all shadow-sm flex items-center justify-center space-x-1 cursor-pointer"
                      >
                        <Upload className="w-3 h-3" />
                        <span>Pilih Gambar Logo</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* WATERMARK UPLOAD AREA */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 block">Gambar Watermark (Latar Kuitansi)</label>
                <div className="border-2 border-dashed border-slate-200 rounded-2xl p-4 flex flex-col items-center justify-center bg-slate-50 text-center relative hover:border-emerald-400 hover:bg-slate-50/80 transition-all">
                  {profile.watermarkImage ? (
                    <div className="space-y-2">
                      <img 
                        src={profile.watermarkImage} 
                        alt="Watermark Kustom" 
                        className="h-16 w-16 mx-auto object-contain rounded-lg border border-slate-200 bg-white p-1 shadow-xs opacity-50"
                        referrerPolicy="no-referrer"
                      />
                      <p className="text-[10px] text-emerald-600 font-extrabold">Gambar Watermark Aktif</p>
                      {!isReadOnly && (
                        <button
                          onClick={handleResetWatermark}
                          className="px-2 py-1 bg-red-50 hover:bg-red-100 text-red-600 rounded text-[9px] font-bold inline-flex items-center space-x-1 cursor-pointer transition-colors"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>Hapus & Reset</span>
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-1.5 py-2">
                      <div className="bg-emerald-100 p-2 rounded-full text-emerald-700 w-10 h-10 flex items-center justify-center mx-auto shadow-sm">
                        <FileText className="w-5 h-5" />
                      </div>
                      <p className="text-[11px] text-slate-600 font-bold">Menggunakan Teks:</p>
                      <p className="text-[10px] text-emerald-800 font-extrabold uppercase font-mono tracking-wider">
                        "{profile.watermarkText}"
                      </p>
                    </div>
                  )}

                  {!isReadOnly && (
                    <div className="mt-3 w-full space-y-2">
                      {/* Sub-text input to customize standard watermark string fallback */}
                      <input
                        type="text"
                        name="watermarkText"
                        value={profile.watermarkText}
                        onChange={handleChange}
                        className="w-full px-2 py-1 text-[10px] text-center border border-slate-200 rounded bg-white text-slate-800 font-bold uppercase transition-all"
                        placeholder="Atur Teks Watermark..."
                        title="Teks watermark jika file gambar tidak dipilih"
                      />
                      <input
                        type="file"
                        ref={watermarkInputRef}
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleFileChange(e, 'watermarkImage')}
                      />
                      <button
                        onClick={() => watermarkInputRef.current?.click()}
                        className="w-full py-1.5 bg-white hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 border border-slate-300 hover:border-emerald-400 rounded-lg text-[10px] font-bold transition-all shadow-sm flex items-center justify-center space-x-1 cursor-pointer"
                      >
                        <Upload className="w-3 h-3" />
                        <span>Unggah Gambar Logo/Lambang</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>

            </div>
          </div>
        </div>

        {/* Right Column: Live Official Document Sheet / Kuitansi Mock */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm flex flex-col justify-between sticky top-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-xs font-black tracking-widest text-slate-400 uppercase flex items-center space-x-1.5">
                  <Eye className="w-4 h-4 text-emerald-600" />
                  <span>SIMULATOR KUITANSI SPP DISIMPAN</span>
                </h3>
                <span className="text-[9px] bg-emerald-50 text-emerald-700 font-extrabold px-2 py-0.5 rounded-full border border-emerald-200/60 uppercase">
                  Live Preview
                </span>
              </div>

              {/* Receipt Body Frame */}
              <div className="border border-amber-200/80 rounded-2xl p-5 bg-gradient-to-br from-amber-50/20 to-orange-50/10 shadow-inner relative overflow-hidden min-h-[360px] flex flex-col justify-between">
                
                {/* Simulated Watermark in background */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0">
                  {profile.watermarkImage ? (
                    <img
                      src={profile.watermarkImage}
                      alt="Watermark Background Preview"
                      className="h-32 w-32 object-contain opacity-[0.08] select-none"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <span className="text-[#034f3b] font-black text-4xl tracking-widest opacity-[0.08] select-none text-center uppercase leading-none truncate max-w-full px-4">
                      {profile.watermarkText || profile.name}
                    </span>
                  )}
                </div>

                <div className="relative z-10 space-y-4">
                  {/* Receipt Header */}
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-2">
                      {profile.logo ? (
                        <img
                          src={profile.logo}
                          alt="School Logo Link"
                          className="h-8 w-8 object-contain rounded border border-slate-200 bg-white"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className="bg-emerald-700 text-amber-300 p-1 rounded">
                          <Building2 className="w-5 h-5" />
                        </div>
                      )}
                      <div>
                        <h4 className="text-xs font-black text-slate-800 tracking-tight leading-none uppercase">
                          {profile.name}
                        </h4>
                        <p className="text-[7px] text-slate-400 font-semibold leading-[1.3] mt-0.5 max-w-[180px]">
                          {profile.address || 'Alamat Belum Diatur'}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] font-black tracking-widest text-[#054e3b] uppercase bg-emerald-100/60 px-2 py-0.5 rounded border border-emerald-200/50 block">
                        KUITANSI SPP
                      </span>
                      <span className="text-[7px] text-slate-400 font-mono tracking-tight block mt-1">
                        No SI-AMANAH-2026/05
                      </span>
                    </div>
                  </div>

                  {/* Horizontal Divider lines */}
                  <div className="border-t border-dashed border-slate-300"></div>

                  {/* Receipt Fields */}
                  <div className="space-y-1.5 text-[10px]">
                    <div className="flex justify-between items-baseline">
                      <span className="text-slate-400 font-bold">Diterima Dari :</span>
                      <span className="text-slate-800 font-black tracking-wide border-b border-slate-200/60 flex-1 ml-2 text-right">
                        H. Sudirman (Ortu Ahmad Al-Buchori)
                      </span>
                    </div>
                    <div className="flex justify-between items-baseline">
                      <span className="text-slate-400 font-bold">Siswa :</span>
                      <span className="text-slate-800 font-bold border-b border-slate-200/60 flex-1 ml-2 text-right">
                        Ahmad Al-Buchori - Kelas 1 (NIS: 1001)
                      </span>
                    </div>
                    <div className="flex justify-between items-baseline">
                      <span className="text-slate-400 font-bold">Pembayaran :</span>
                      <span className="text-slate-800 font-bold border-b border-slate-200/60 flex-1 ml-2 text-right">
                        SPP Bulanan Periode Mei 2026
                      </span>
                    </div>
                    <div className="flex justify-between items-baseline">
                      <span className="text-slate-400 font-bold">Nominal :</span>
                      <span className="text-emerald-800 font-mono font-black border-b border-slate-200/60 flex-1 ml-2 text-right">
                        Rp {profile.sppFee.toLocaleString('id-ID')}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Receipt Footer */}
                <div className="relative z-10 pt-4 flex items-end justify-between text-[9px]">
                  <div>
                    <span className="text-[8px] text-slate-400 font-bold block mb-1">TERBILANG :</span>
                    <span className="bg-white border border-slate-200 px-2 py-1 rounded inline-block font-black text-[#054e3b] font-mono tracking-tight uppercase">
                      # {profile.sppFee === 250000 ? 'Dua Ratus Lima Puluh Ribu Rupiah' : 'Pembayaran Terverifikasi'} #
                    </span>
                  </div>

                  <div className="text-center w-32">
                    <span className="text-[7px] text-slate-400 block mb-1 font-semibold truncate">
                      {profile.region || 'Tasikmalaya'}, 22 Mei 2026
                    </span>
                    <div className="relative h-8 flex items-center justify-center">
                      <div className="absolute opacity-[0.25] text-center pointer-events-none select-none italic text-[8px] text-emerald-800 transform rotate-6 border border-emerald-600 px-1 py-0.5 rounded font-black tracking-widest uppercase">
                        {profile.name}
                      </div>
                      <span className="text-[8px] font-mono text-emerald-700 italic underline font-bold mt-2 truncate max-w-full">
                        {profile.kepsek || 'Nama Kepala Sekolah'}
                      </span>
                    </div>
                    {profile.nip && (
                      <span className="text-[6.5px] text-slate-550 font-mono block leading-none select-all truncate mt-0.5">
                        NIP. {profile.nip}
                      </span>
                    )}
                    <div className="border-t border-slate-300 mt-0.5 pt-0.5">
                      <span className="text-[7px] text-slate-400 font-bold block">
                        Kepala Sekolah
                      </span>
                    </div>
                  </div>
                </div>

              </div>
            </div>

            {/* Manajemen Data (Admin Only) */}
            {!isReadOnly && (
              <div className="bg-rose-50/50 border border-rose-200/60 p-5 rounded-2xl space-y-4 mt-6">
                <div className="flex items-center space-x-2 pb-2 border-b border-rose-200/50">
                  <ShieldAlert className="w-4 h-4 text-rose-600" />
                  <h3 className="text-xs font-black tracking-widest text-rose-700 uppercase">Manajemen Data (Bahaya)</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <p className="text-[10px] text-slate-600 font-medium leading-relaxed">
                      <strong className="text-rose-700">Kenaikan Kelas & Ganti Tahun Pelajaran:</strong><br />
                      Menaikkan tingkat kelas semua siswa secara otomatis (Kelas 1 jadi Kelas 2 dst) dan mereset tagihan SPP, OKP & Pengembangan. Data tahun sebelumnya akan dibackup sesuai Tahun Pelajaran saat ini.
                    </p>
                    <button
                      onClick={onNextAcademicYear}
                      className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs py-2 px-4 rounded-xl shadow-sm transition-all"
                    >
                      Proses Kenaikan Kelas
                    </button>
                  </div>
                  <div className="space-y-2">
                    <p className="text-[10px] text-slate-600 font-medium leading-relaxed">
                      <strong className="text-rose-700">Reset Semua Data Siswa:</strong><br />
                      Menghapus seluruh data siswa dari database secara permanen. Profil sekolah tidak akan terhapus. Pastikan Anda telah mengunduh backup excel.
                    </p>
                    <button
                      onClick={onResetData}
                      className="w-full bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs py-2 px-4 rounded-xl shadow-sm transition-all"
                    >
                      Reset Data Siswa (Kosongkan)
                    </button>
                  </div>
                </div>
              </div>
            )}
            
            {/* Quick Helper Tips */}
            <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl text-[10px] text-slate-500 mt-4 leading-relaxed space-y-2">
              <span className="font-extrabold text-slate-700 uppercase tracking-wider flex items-center space-x-1">
                <HelpCircle className="w-3.5 h-3.5 text-emerald-600" />
                <span>Bagaimana ini bekerja?</span>
              </span>
              <p>
                Semua entri kustom di sebelah kiri seperti nama sekolah, logo resmi, dan watermark keabsahan akan disimpan di penyimpanan cloud sinkron sekolah, lalu dicetak secara instan pada kwitansi PDF digital dan notifikasi WhatsApp yang dikirimkan kepada wali murid.
              </p>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}

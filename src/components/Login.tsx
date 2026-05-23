/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { School, UserCheck, Lock, Mail, Users, Info } from 'lucide-react';
import { UserRole } from '../types';

interface LoginProps {
  onLoginSuccess: (email: string, role: UserRole) => void;
}

export default function Login({ onLoginSuccess }: LoginProps) {
  const [role, setRole] = useState<UserRole>('admin');
  const [email, setEmail] = useState('admin@miftahussalam.sch.id');
  const [password, setPassword] = useState('********');
  const [schoolProfile, setSchoolProfile] = useState({
    name: 'Miftahussalam',
    address: 'Jl. Al-Miftah No. 99, Sukamanah, Kec. Cipedes, Tasikmalaya',
    watermarkText: 'MIFTAHUSSALAM',
    logo: '',
    watermarkImage: ''
  });

  useEffect(() => {
    const cached = localStorage.getItem('MI_SCHOOL_PROFILE');
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        if (parsed.name) {
          setSchoolProfile(parsed);
        }
      } catch (err) {
        // ignore
      }
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLoginSuccess(email, role);
  };

  const handleRoleChange = (selectedRole: UserRole) => {
    setRole(selectedRole);
    if (selectedRole === 'admin') {
      setEmail('admin@miftahussalam.sch.id');
    } else {
      setEmail('kepemimpinan@miftahussalam.sch.id');
    }
  };

  return (
    <div 
      className="min-h-screen relative bg-[#022c22] flex items-center justify-center p-4 md:p-8 overflow-hidden select-none"
      id="login_container"
    >
      {/* 10% OPACITY BACKGROUND WATERMARK - Mandatory constraint */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0 overflow-hidden">
        {schoolProfile.watermarkImage ? (
          <img
            src={schoolProfile.watermarkImage}
            alt="Watermark"
            className="h-2/3 object-contain opacity-5 select-none"
            referrerPolicy="no-referrer"
          />
        ) : (
          <span className="text-emerald-950 font-black text-7xl md:text-9xl tracking-[0.25em] opacity-10 select-none text-center uppercase">
            {schoolProfile.watermarkText || schoolProfile.name}
          </span>
        )}
      </div>

      {/* Decorative Ornaments */}
      <div className="absolute -top-40 -left-40 w-[600px] h-[600px] bg-emerald-800/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute -bottom-40 -right-40 w-[600px] h-[600px] bg-amber-500/5 rounded-full blur-3xl pointer-events-none"></div>

      {/* Glassmorphic Box */}
      <div 
        className="relative w-full max-w-lg bg-emerald-950/40 backdrop-blur-xl border border-emerald-500/30 rounded-3xl p-6 md:p-10 shadow-2xl z-10"
        id="login_card"
      >
        {/* Kop Header */}
        <div className="text-center mb-8 border-b border-emerald-500/20 pb-5">
          <div className="inline-flex p-3 rounded-2xl bg-gradient-to-br from-emerald-600 to-amber-500 mb-3 shadow-lg h-16 w-16 items-center justify-center overflow-hidden">
            {schoolProfile.logo ? (
              <img 
                src={schoolProfile.logo} 
                alt="Logo" 
                className="h-full w-full object-contain"
                referrerPolicy="no-referrer"
              />
            ) : (
              <School className="w-10 h-10 text-white" />
            )}
          </div>
          <h2 className="text-3xl font-extrabold text-white tracking-wide">
            SI-AMANAH
          </h2>
          <p className="text-[#fbbf24] font-bold text-lg uppercase truncate max-w-sm mx-auto">
            {schoolProfile.name}
          </p>
          <p className="text-emerald-200 text-xs mt-1">
            Sistem Informasi Akademik & Manajemen Keuangan Sekolah
          </p>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Role selection tab */}
          <div>
            <label className="block text-amber-400 font-bold text-xs tracking-wider uppercase mb-2">
              Pilih Peran Masuk
            </label>
            <div className="grid grid-cols-2 gap-2 p-1 bg-emerald-950/65 rounded-xl border border-emerald-800">
              <button
                type="button"
                id="btn_role_admin"
                onClick={() => handleRoleChange('admin')}
                className={`py-2 px-3 rounded-lg font-bold text-xs md:text-sm tracking-wide transition-all cursor-pointer ${
                  role === 'admin'
                    ? 'bg-amber-500 text-white shadow-md'
                    : 'text-emerald-300 hover:bg-emerald-900/40'
                }`}
              >
                Admin / TU
              </button>
              <button
                type="button"
                id="btn_role_kepsek"
                onClick={() => handleRoleChange('kepsek')}
                className={`py-2 px-3 rounded-lg font-bold text-xs md:text-sm tracking-wide transition-all cursor-pointer ${
                  role === 'kepsek'
                    ? 'bg-amber-500 text-white shadow-md'
                    : 'text-emerald-300 hover:bg-emerald-900/40'
                }`}
              >
                Kepala Sekolah
              </button>
            </div>
          </div>

          {/* Email input */}
          <div>
            <label className="block text-white text-xs font-bold uppercase tracking-wider mb-1.5">
              Alamat Surat Elektronik (Email)
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-emerald-400" />
              <input
                type="email"
                required
                id="login_email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-emerald-950/80 border border-emerald-700/80 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-xl py-3 pl-11 pr-4 text-white text-sm focus:outline-none"
                placeholder="nama@miftahussalam.sch.id"
              />
            </div>
          </div>

          {/* Password input */}
          <div>
            <label className="block text-white text-xs font-bold uppercase tracking-wider mb-1.5">
              Kata Sandi (Password)
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-emerald-400" />
              <input
                type="password"
                required
                id="login_password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-emerald-950/80 border border-emerald-700/80 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-xl py-3 pl-11 pr-4 text-white text-sm focus:outline-none"
                placeholder="********"
              />
            </div>
          </div>

          {/* Alert information box */}
          <div className="bg-emerald-900/30 border border-emerald-700/40 p-3 rounded-xl flex items-start space-x-2.5 text-[11px] text-emerald-200">
            <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <strong>Mode Simulasi Real-Time:</strong> Menggunakan simulator real-time Firebase Authentication. Kredensial telah tersinkronisasi. Klik langsung tombol masuk.
            </div>
          </div>

          {/* Sign In CTA */}
          <button
            type="submit"
            id="btn_submit_sign"
            className="w-full bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 py-3.5 rounded-xl font-bold text-white shadow-lg shadow-emerald-950/50 hover:shadow-emerald-500/20 transition-all flex items-center justify-center space-x-2 border border-emerald-400/20 ring-1 ring-emerald-300/10 cursor-pointer text-sm tracking-widest uppercase mt-4"
          >
            <UserCheck className="w-4 h-4 text-amber-300" />
            <span>Masuk SI-AMANAH</span>
          </button>
        </form>

        {/* Address footer without Yayasan word */}
        <div className="mt-8 text-center border-t border-emerald-500/10 pt-4">
          <p className="text-[11px] text-amber-300 font-black tracking-wide uppercase truncate max-w-sm mx-auto">
            {schoolProfile.name}
          </p>
          <p className="text-[10px] text-emerald-300/60 mt-0.5 line-clamp-2 max-w-sm mx-auto leading-relaxed">
            {schoolProfile.address}
          </p>
        </div>
      </div>
    </div>
  );
}

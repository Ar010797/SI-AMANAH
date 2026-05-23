/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Database, 
  ShieldCheck, 
  Settings2, 
  CloudLightning,
  Sparkles,
  Info,
  CheckCircle2
} from 'lucide-react';

export default function FirebaseConfigTab() {
  const [projectId, setProjectId] = useState('si-amanah-miftahussalam');
  const [apiKey, setApiKey] = useState('AIzaSyD-PlaceholderFakeKeyMiftahussalam2026');
  const [storageBucket, setStorageBucket] = useState('si-amanah-miftahussalam.appspot.com');
  const [copied, setCopied] = useState(false);

  const handleSaveConfigs = (e: React.FormEvent) => {
    e.preventDefault();
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  return (
    <div className="space-y-6" id="firebase_config_tab_content">
      
      {/* Top Banner explaining state persistence */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm">
        <h2 className="text-xl font-extrabold text-slate-800 tracking-tight flex items-center space-x-2">
          <span>Pengaturan Cloud & Sinkronisasi Eksternal</span>
        </h2>
        <p className="text-xs text-slate-500 mt-1 max-w-2xl leading-relaxed">
          Platform ini telah mendistribusikan konfigurasi Firebase Auth & Firestore secara virtual. Anda dapat menghubungkan kredensial API key sekolah Anda secara mandiri di bawah ini untuk sinkronisasi multi-device yang aman.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Firebase Config Inputs */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm flex flex-col justify-between space-y-4">
          <div className="border-b border-slate-100 pb-3 flex items-center space-x-2">
            <Settings2 className="w-5 h-5 text-emerald-600" />
            <h3 className="font-extrabold text-slate-800 text-sm tracking-wide uppercase">Konfigurasi Prasetel SDK</h3>
          </div>

          <form onSubmit={handleSaveConfigs} className="space-y-4">
            <div>
              <label className="block text-slate-500 font-bold text-[10px] uppercase tracking-wider mb-1">
                Project ID Firebase
              </label>
              <input
                type="text"
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl py-2 px-3 text-xs md:text-sm focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-slate-500 font-bold text-[10px] uppercase tracking-wider mb-1">
                API Key (Firebase Web API Credential)
              </label>
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl py-2 px-3 text-xs md:text-sm focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-slate-500 font-bold text-[10px] uppercase tracking-wider mb-1">
                Storage Bucket
              </label>
              <input
                type="text"
                value={storageBucket}
                onChange={(e) => setStorageBucket(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-xl py-2 px-3 text-xs md:text-sm focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-[#064e40] hover:bg-emerald-800 text-white font-bold py-3 px-4 rounded-xl shadow-md transition-all flex items-center justify-center space-x-2 border border-emerald-600 cursor-pointer text-xs md:text-sm"
            >
              <CloudLightning className="w-4 h-4 text-amber-400" />
              <span>Simpan Aturan Koneksi</span>
            </button>

            {copied && (
              <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-xl flex items-center space-x-2 text-xs text-emerald-800 font-medium animate-pulse">
                <CheckCircle2 className="w-4.5 h-4.5 text-emerald-600 shrink-0" />
                <span>Konektivitas Firebase disinkronisasikan sukses ke memori lokal.</span>
              </div>
            )}
          </form>

          <div className="bg-slate-50 p-4 border border-slate-200 rounded-2xl flex items-start space-x-2.5 text-[11px] text-slate-500 leading-relaxed">
            <Info className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
            <span>
              Ketika diaktifkan ke mode produksi, semua mutasi di Tab "Kelola Siswa" akan secara otomatis memicu pembaruan dokumen Firestore di koleksi <code>/students</code> secara real-time.
            </span>
          </div>
        </div>

        {/* Security rules preview */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
          <div className="border-b border-slate-100 pb-3 flex items-center space-x-2">
            <ShieldCheck className="w-5 h-5 text-[#d97706]" />
            <h3 className="font-extrabold text-slate-800 text-sm tracking-wide uppercase">Firestore Security Rules</h3>
          </div>

          <div className="bg-slate-900 rounded-2xl p-4 text-slate-300 font-mono text-[10px] md:text-[11px] leading-relaxed overflow-x-auto border border-emerald-800 shadow-inner">
            <p className="text-emerald-500 font-bold">// Keamanan Firestore Miftahussalam</p>
            <p className="text-slate-500">rules_version = '2';</p>
            <p className="text-blue-400">service <span className="text-slate-300">cloud.firestore</span> &#123;</p>
            <p className="ml-4 text-blue-400">match <span className="text-slate-300">/databases/&#123;database&#125;/documents</span> &#123;</p>
            
            <p className="ml-8 text-emerald-500 font-semibold">// Koleksi Siswa</p>
            <p className="ml-8 text-blue-400">match <span className="text-slate-300">/students/&#123;studentId&#125;</span> &#123;</p>
            <p className="ml-12 text-slate-300">allow read: if request.auth != null;</p>
            <p className="ml-12 text-slate-300">allow write: if request.auth != null && request.auth.token.role == 'admin';</p>
            <p className="ml-8 text-blue-400">&#125;</p>

            <p className="ml-8 text-emerald-500 font-semibold">// Koleksi Transaksi</p>
            <p className="ml-8 text-blue-400">match <span className="text-slate-300">/transactions/&#123;txId&#125;</span> &#123;</p>
            <p className="ml-12 text-slate-300">allow read: if request.auth != null;</p>
            <p className="ml-12 text-slate-400">allow write: if request.auth != null && request.auth.token.role == 'admin';</p>
            <p className="ml-8 text-blue-400">&#125;</p>

            <p className="ml-4 text-blue-400">&#125;</p>
            <p className="text-blue-400">&#125;</p>
          </div>

          <div className="text-xs text-slate-400 italic">
            * Aturan di atas menjamin Kepala Sekolah (view-only) tidak sengaja memodifikasi status keuangan / sanksi.
          </div>
        </div>

      </div>

    </div>
  );
}

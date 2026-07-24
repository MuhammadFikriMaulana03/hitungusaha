'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';

export default function MasterDashboard() {
  const [isMounted, setIsMounted] = useState(false);
  const [stats, setStats] = useState({
    makananCount: 0,
    fashionCount: 0,
    elektronikCount: 0,
    konstruksiCount: 0,
  });

  useEffect(() => {
    setIsMounted(true);
    try {
      const mData = localStorage.getItem('hpp_makanan_data_v5');
      const fData = localStorage.getItem('hpp_fashion_data_v5');
      const eData = localStorage.getItem('hpp_elektronik_data_v5');
      const kData = localStorage.getItem('hpp_konstruksi_data_v1');

      const makananParsed = mData ? JSON.parse(mData) : null;
      const fashionParsed = fData ? JSON.parse(fData) : null;
      const elektronikParsed = eData ? JSON.parse(eData) : null;
      const konstruksiParsed = kData ? JSON.parse(kData) : null;

      setStats({
        makananCount: makananParsed?.daftarMenu?.length || 0,
        fashionCount: fashionParsed?.daftarMenu?.length || 0,
        elektronikCount: elektronikParsed?.daftarMenu?.length || 0,
        konstruksiCount: konstruksiParsed?.daftarProyek?.length || 0,
      });
    } catch (e) {
      console.error('Gagal membaca data dashboard:', e);
    }
  }, []);

  return (
    <div className="min-h-screen bg-slate-100/70 font-sans text-slate-800">
      <header className="bg-white border-b border-slate-200/80 sticky top-0 z-30 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 md:px-8 h-16 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-600 text-white font-black flex items-center justify-center text-sm shadow-sm">🧮</div>
            <div>
              <h1 className="font-extrabold text-slate-900 text-sm md:text-base tracking-tight flex items-center gap-2">
                Kalkulator Usaha & Konstruksi Pro <span className="bg-emerald-50 text-emerald-700 font-bold px-2 py-0.5 rounded-full text-xs border border-emerald-200">Dashboard Utama</span>
              </h1>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 md:px-8 py-8 md:py-12 space-y-8">
        <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-orange-950 text-white p-6 md:p-10 rounded-3xl shadow-xl relative overflow-hidden">
          <div className="absolute right-0 top-0 translate-x-8 -translate-y-8 w-64 h-64 bg-orange-500/10 rounded-full blur-3xl pointer-events-none"></div>
          <div className="relative z-10 max-w-2xl space-y-3">
            <span className="bg-orange-500/20 text-orange-300 font-bold px-3 py-1 rounded-full text-xs border border-orange-400/30 uppercase tracking-wider inline-block">Sistem Analisis Usaha & Konstruksi Terpadu</span>
            <h2 className="text-2xl md:text-3xl font-black tracking-tight">Pilih Sektor Kalkulator untuk Memulai</h2>
            <p className="text-slate-300 text-xs md:text-sm leading-relaxed">Kelola HPP kuliner, fashion, elektronik, hingga menghitung estimasi kebutuhan material bangunan dan renovasi rumah secara presisi.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <Link href="/makanan" className="bg-white p-6 rounded-3xl border border-slate-200/80 hover:border-blue-400 hover:shadow-xl transition-all group flex flex-col justify-between">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center text-xl font-bold border border-amber-100 group-hover:scale-110 transition-transform">🍲</div>
              <div>
                <h3 className="font-bold text-slate-900 text-base group-hover:text-blue-600 transition-colors">Kuliner & Makanan</h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">Hitung HPP makanan, food waste, komisi ojol, dan pajak resto.</p>
              </div>
            </div>
            <div className="pt-6 mt-6 border-t border-slate-100 flex items-center justify-between">
              <span className="bg-emerald-50 text-emerald-700 font-bold px-3 py-1 rounded-full text-xs border border-emerald-100">{isMounted ? stats.makananCount : 0} Menu</span>
              <span className="text-blue-600 font-bold text-xs group-hover:translate-x-1 transition-transform">Buka →</span>
            </div>
          </Link>

          <Link href="/fashion" className="bg-white p-6 rounded-3xl border border-slate-200/80 hover:border-blue-400 hover:shadow-xl transition-all group flex flex-col justify-between">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center text-xl font-bold border border-blue-100 group-hover:scale-110 transition-transform">👕</div>
              <div>
                <h3 className="font-bold text-slate-900 text-base group-hover:text-blue-600 transition-colors">Fashion & Pakaian</h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">Kalkulasi konveksi, kain meter/yard, sisa potong, dan marketplace.</p>
              </div>
            </div>
            <div className="pt-6 mt-6 border-t border-slate-100 flex items-center justify-between">
              <span className="bg-blue-50 text-blue-700 font-bold px-3 py-1 rounded-full text-xs border border-blue-100">{isMounted ? stats.fashionCount : 0} Produk</span>
              <span className="text-blue-600 font-bold text-xs group-hover:translate-x-1 transition-transform">Buka →</span>
            </div>
          </Link>

          <Link href="/elektronik" className="bg-white p-6 rounded-3xl border border-slate-200/80 hover:border-blue-400 hover:shadow-xl transition-all group flex flex-col justify-between">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-xl font-bold border border-emerald-100 group-hover:scale-110 transition-transform">💻</div>
              <div>
                <h3 className="font-bold text-slate-900 text-base group-hover:text-blue-600 transition-colors">Elektronik & Servis</h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">Hitung biaya sparepart, jasa servis, dan risiko komponen retur.</p>
              </div>
            </div>
            <div className="pt-6 mt-6 border-t border-slate-100 flex items-center justify-between">
              <span className="bg-emerald-50 text-emerald-700 font-bold px-3 py-1 rounded-full text-xs border border-emerald-100">{isMounted ? stats.elektronikCount : 0} Produk</span>
              <span className="text-blue-600 font-bold text-xs group-hover:translate-x-1 transition-transform">Buka →</span>
            </div>
          </Link>

          {/* MENU BARU: BANGUN & RENOVASI RUMAH */}
          <Link href="/bangun-rumah" className="bg-white p-6 rounded-3xl border border-slate-200/80 hover:border-orange-400 hover:shadow-xl transition-all group flex flex-col justify-between">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-orange-50 text-orange-600 flex items-center justify-center text-xl font-bold border border-orange-100 group-hover:scale-110 transition-transform">🏠</div>
              <div>
                <h3 className="font-bold text-slate-900 text-base group-hover:text-orange-600 transition-colors">Bangun & Renovasi Rumah</h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">Hitung semen, pasir, cor lantai, hebel, keramik, dan upah tukang.</p>
              </div>
            </div>
            <div className="pt-6 mt-6 border-t border-slate-100 flex items-center justify-between">
              <span className="bg-orange-50 text-orange-700 font-bold px-3 py-1 rounded-full text-xs border border-orange-100">{isMounted ? stats.konstruksiCount : 0} Proyek</span>
              <span className="text-orange-600 font-bold text-xs group-hover:translate-x-1 transition-transform">Buka →</span>
            </div>
          </Link>
        </div>
      </main>
    </div>
  );
}

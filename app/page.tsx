'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';

export default function MasterDashboard() {
  const [isMounted, setIsMounted] = useState(false);
  const [stats, setStats] = useState({
    makananCount: 0,
    fashionCount: 0,
    elektronikCount: 0,
  });

  useEffect(() => {
    setIsMounted(true);
    try {
      const mData = localStorage.getItem('hpp_makanan_data_v5');
      const fData = localStorage.getItem('hpp_fashion_data_v5');
      const eData = localStorage.getItem('hpp_elektronik_data_v5');

      const makananParsed = mData ? JSON.parse(mData) : null;
      const fashionParsed = fData ? JSON.parse(fData) : null;
      const elektronikParsed = eData ? JSON.parse(eData) : null;

      setStats({
        makananCount: makananParsed?.daftarMenu?.length || 0,
        fashionCount: fashionParsed?.daftarMenu?.length || 0,
        elektronikCount: elektronikParsed?.daftarMenu?.length || 0,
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
                Kalkulator Usaha Pro <span className="bg-emerald-50 text-emerald-700 font-bold px-2 py-0.5 rounded-full text-xs border border-emerald-200">Dashboard Utama</span>
              </h1>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 md:px-8 py-8 md:py-12 space-y-8">
        <div className="bg-gradient-to-r from-slate-900 to-blue-900 text-white p-6 md:p-10 rounded-3xl shadow-xl relative overflow-hidden">
          <div className="absolute right-0 top-0 translate-x-8 -translate-y-8 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>
          <div className="relative z-10 max-w-2xl space-y-3">
            <span className="bg-blue-500/20 text-blue-300 font-bold px-3 py-1 rounded-full text-xs border border-blue-400/30 uppercase tracking-wider inline-block">Sistem Perhitungan HPP Terpadu</span>
            <h2 className="text-2xl md:text-3xl font-black tracking-tight">Pilih Sektor Bisnis untuk Memulai Analisis</h2>
            <p className="text-slate-300 text-xs md:text-sm leading-relaxed">Kelola HPP, tentukan margin keuntungan optimal, simpan resep atau spesifikasi produk, dan hitung simulasi komisi marketplace/ojol secara akurat.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Link href="/makanan" className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200/80 hover:border-blue-400 hover:shadow-xl transition-all group flex flex-col justify-between">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center text-xl font-bold border border-amber-100 group-hover:scale-110 transition-transform">🍲</div>
              <div>
                <h3 className="font-bold text-slate-900 text-lg group-hover:text-blue-600 transition-colors">Kuliner & Makanan</h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">Hitung HPP makanan/minuman, master database bahan baku, food waste, komisi ojol, dan pajak resto.</p>
              </div>
            </div>
            <div className="pt-6 mt-6 border-t border-slate-100 flex items-center justify-between">
              <span className="bg-emerald-50 text-emerald-700 font-bold px-3 py-1 rounded-full text-xs border border-emerald-100">{isMounted ? stats.makananCount : 0} Menu Tersimpan</span>
              <span className="text-blue-600 font-bold text-sm group-hover:translate-x-1 transition-transform">Buka Kalkulator →</span>
            </div>
          </Link>

          <Link href="/fashion" className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200/80 hover:border-blue-400 hover:shadow-xl transition-all group flex flex-col justify-between">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center text-xl font-bold border border-blue-100 group-hover:scale-110 transition-transform">👕</div>
              <div>
                <h3 className="font-bold text-slate-900 text-lg group-hover:text-blue-600 transition-colors">Fashion & Pakaian</h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">Kalkulasi konveksi, kain meter/yard, aksesoris, sisa bahan potong, dan komisi marketplace.</p>
              </div>
            </div>
            <div className="pt-6 mt-6 border-t border-slate-100 flex items-center justify-between">
              <span className="bg-blue-50 text-blue-700 font-bold px-3 py-1 rounded-full text-xs border border-blue-100">{isMounted ? stats.fashionCount : 0} Produk Tersimpan</span>
              <span className="text-blue-600 font-bold text-sm group-hover:translate-x-1 transition-transform">Buka Kalkulator →</span>
            </div>
          </Link>

          <Link href="/elektronik" className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200/80 hover:border-blue-400 hover:shadow-xl transition-all group flex flex-col justify-between">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-xl font-bold border border-emerald-100 group-hover:scale-110 transition-transform">💻</div>
              <div>
                <h3 className="font-bold text-slate-900 text-lg group-hover:text-blue-600 transition-colors">Elektronik & Servis</h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">Hitung biaya sparepart, jasa servis, risiko komponen retur/cacat, dan efisiensi operasional toko.</p>
              </div>
            </div>
            <div className="pt-6 mt-6 border-t border-slate-100 flex items-center justify-between">
              <span className="bg-emerald-50 text-emerald-700 font-bold px-3 py-1 rounded-full text-xs border border-emerald-100">{isMounted ? stats.elektronikCount : 0} Produk Tersimpan</span>
              <span className="text-blue-600 font-bold text-sm group-hover:translate-x-1 transition-transform">Buka Kalkulator →</span>
            </div>
          </Link>
        </div>
      </main>
    </div>
  );
}

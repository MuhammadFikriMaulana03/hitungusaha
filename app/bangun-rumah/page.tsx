'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';

interface ProyekBangunanItem {
  id: number;
  namaProyek: string;
  jenisPekerjaan: string;
  luasArea: number;
  ketebalan?: number;
  totalBiayaMaterial: number;
  upahTukang: number;
  totalAnggaran: number;
  biayaPerMeter: number;
}

const getInitialData = () => {
  if (typeof window === 'undefined') return null;
  try {
    const savedData = localStorage.getItem('hpp_konstruksi_data_v1');
    if (savedData) return JSON.parse(savedData);
  } catch (e) {
    console.error('Gagal memuat data konstruksi:', e);
  }
  return null;
};

export default function KalkulatorKonstruksi() {
  const initial = getInitialData();

  const [jenisPekerjaan, setJenisPekerjaan] = useState<string>(initial?.jenisPekerjaan || 'peninggian_lantai');
  const [namaProyek, setNamaProyek] = useState<string>(initial?.namaProyek || '');

  // Dimensi Pekerjaan
  const [luasArea, setLuasArea] = useState<number>(initial?.luasArea || 15); // m2
  const [ketebalanCor, setKetebalanCor] = useState<number>(initial?.ketebalanCor || 10); // cm

  // Master Harga Bahan Bangunan
  const [hargaSemen, setHargaSemen] = useState<number>(initial?.hargaSemen || 65000);
  const [hargaPasir, setHargaPasir] = useState<number>(initial?.hargaPasir || 350000);
  const [hargaSplit, setHargaSplit] = useState<number>(initial?.hargaSplit || 380000);
  const [hargaHebel, setHargaHebel] = useState<number>(initial?.hargaHebel || 750000);
  const [hargaBesi, setHargaBesi] = useState<number>(initial?.hargaBesi || 85000);
  const [hargaKeramik, setHargaKeramik] = useState<number>(initial?.hargaKeramik || 75000);

  // Upah Tukang & Cadangan
  const [sistemUpah, setSistemUpah] = useState<string>(initial?.sistemUpah || 'borongan_m2');
  const [tarifTukang, setTarifTukang] = useState<number>(initial?.tarifTukang || 150000);
  const [jumlahHariTukang, setJumlahHariTukang] = useState<number>(initial?.jumlahHariTukang || 7);
  const [cadanganTakTerduga, setCadanganTakTerduga] = useState<number>(initial?.cadanganTakTerduga !== undefined ? initial.cadanganTakTerduga : 5); // %

  const [daftarProyek, setDaftarProyek] = useState<ProyekBangunanItem[]>(initial?.daftarProyek || []);
  const [mobileTab, setMobileTab] = useState<'input' | 'result' | 'saved'>('input');
  const [toast, setToast] = useState({ show: false, message: '' });

  const triggerToast = (message: string) => {
    setToast({ show: true, message });
    setTimeout(() => setToast({ show: false, message: '' }), 3000);
  };

  useEffect(() => {
    const dataToSave = {
      jenisPekerjaan,
      namaProyek,
      luasArea,
      ketebalanCor,
      hargaSemen,
      hargaPasir,
      hargaSplit,
      hargaHebel,
      hargaBesi,
      hargaKeramik,
      sistemUpah,
      tarifTukang,
      jumlahHariTukang,
      cadanganTakTerduga,
      daftarProyek,
    };
    localStorage.setItem('hpp_konstruksi_data_v1', JSON.stringify(dataToSave));
  }, [jenisPekerjaan, namaProyek, luasArea, ketebalanCor, hargaSemen, hargaPasir, hargaSplit, hargaHebel, hargaBesi, hargaKeramik, sistemUpah, tarifTukang, jumlahHariTukang, cadanganTakTerduga, daftarProyek]);

  const hasilHitung = useMemo(() => {
    let volumeTotal = 0;
    let rincianMaterial: { nama: string; qty: number; satuan: string; totalHarga: number }[] = [];

    if (jenisPekerjaan === 'peninggian_lantai' || jenisPekerjaan === 'pengecoran') {
      const volumeM3 = luasArea * (ketebalanCor / 100);
      volumeTotal = volumeM3;

      const jmlSemen = Math.ceil(volumeM3 * 7.5);
      const jmlPasir = Number((volumeM3 * 0.52).toFixed(2));
      const jmlSplit = Number((volumeM3 * 0.78).toFixed(2));
      const jmlBesi = Math.ceil(luasArea / 4);

      rincianMaterial = [
        { nama: 'Semen (Sak 50kg)', qty: jmlSemen, satuan: 'sak', totalHarga: jmlSemen * hargaSemen },
        { nama: 'Pasir Beton / Pasang', qty: jmlPasir, satuan: 'm³', totalHarga: jmlPasir * hargaPasir },
        { nama: 'Batu Split / Kerikil', qty: jmlSplit, satuan: 'm³', totalHarga: jmlSplit * hargaSplit },
        { nama: 'Besi / Wiremesh Penguat', qty: jmlBesi, satuan: 'lbr/btg', totalHarga: jmlBesi * hargaBesi },
      ];
    } else if (jenisPekerjaan === 'pasang_dinding') {
      const volumeM2 = luasArea;
      volumeTotal = volumeM2;

      const jmlHebel = Math.ceil(volumeM2 * 1.05);
      const jmlSemenMortar = Math.ceil(volumeM2 / 10);

      rincianMaterial = [
        { nama: 'Bata / Hebel (Blok)', qty: jmlHebel, satuan: 'm²', totalHarga: jmlHebel * (hargaHebel / 10) },
        { nama: 'Semen Pasang / Mortar', qty: jmlSemenMortar, satuan: 'sak', totalHarga: jmlSemenMortar * hargaSemen },
      ];
    } else if (jenisPekerjaan === 'pasang_keramik') {
      const volumeM2 = luasArea;
      volumeTotal = volumeM2;
      const jmlKeramik = Math.ceil(volumeM2 * 1.05);
      const jmlSemenGres = Math.ceil(volumeM2 / 5);

      rincianMaterial = [
        { nama: 'Keramik / Granit Lantai', qty: jmlKeramik, satuan: 'm²', totalHarga: jmlKeramik * hargaKeramik },
        { nama: 'Semen / Perekat Keramik', qty: jmlSemenGres, satuan: 'sak', totalHarga: jmlSemenGres * hargaSemen },
        { nama: 'Pasir Urug / Pasang', qty: Number((volumeM2 * 0.05).toFixed(2)), satuan: 'm³', totalHarga: volumeM2 * 0.05 * hargaPasir },
      ];
    }

    const totalBiayaMaterial = rincianMaterial.reduce((acc, item) => acc + item.totalHarga, 0);

    let totalUpahTukang = 0;
    if (sistemUpah === 'borongan_m2') {
      totalUpahTukang = luasArea * tarifTukang;
    } else {
      totalUpahTukang = jumlahHariTukang * tarifTukang;
    }

    const subtotal = totalBiayaMaterial + totalUpahTukang;
    const nilaiCadangan = subtotal * (cadanganTakTerduga / 100);
    const totalAnggaran = subtotal + nilaiCadangan;
    const biayaPerMeter = luasArea > 0 ? totalAnggaran / luasArea : 0;

    return {
      volumeTotal,
      rincianMaterial,
      totalBiayaMaterial,
      totalUpahTukang,
      nilaiCadangan,
      totalAnggaran,
      biayaPerMeter,
    };
  }, [jenisPekerjaan, luasArea, ketebalanCor, hargaSemen, hargaPasir, hargaSplit, hargaHebel, hargaBesi, hargaKeramik, sistemUpah, tarifTukang, jumlahHariTukang, cadanganTakTerduga]);

  const simpanProyek = () => {
    if (!namaProyek.trim()) {
      triggerToast('Masukkan nama proyek atau ruangan terlebih dahulu!');
      return;
    }

    const dataBaru: ProyekBangunanItem = {
      id: Date.now(),
      namaProyek,
      jenisPekerjaan,
      luasArea,
      ketebalan: jenisPekerjaan === 'peninggian_lantai' ? ketebalanCor : undefined,
      totalBiayaMaterial: hasilHitung.totalBiayaMaterial,
      upahTukang: hasilHitung.totalUpahTukang,
      totalAnggaran: hasilHitung.totalAnggaran,
      biayaPerMeter: hasilHitung.biayaPerMeter,
    };

    setDaftarProyek([dataBaru, ...daftarProyek]);
    setNamaProyek('');
    triggerToast('Rencana anggaran proyek berhasil disimpan!');
    setMobileTab('saved');
  };

  const hapusProyek = (id: number) => {
    setDaftarProyek(daftarProyek.filter((p) => p.id !== id));
    triggerToast('Proyek dihapus dari daftar.');
  };

  const formatRp = (angka: number) => {
    if (isNaN(angka)) return 'Rp 0';
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(angka);
  };

  return (
    <div className="min-h-screen bg-slate-100/70 font-sans text-slate-800 relative pb-28 lg:pb-12">
      <header className="bg-white border-b border-slate-200/80 sticky top-0 z-30 print:hidden shadow-xs">
        <div className="max-w-7xl mx-auto px-4 md:px-8 h-16 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <Link href="/" className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 font-bold text-sm transition-colors" title="Kembali ke Dashboard">
              ←
            </Link>
            <div>
              <h1 className="font-extrabold text-slate-900 text-sm md:text-base tracking-tight flex items-center gap-2">
                🏠 Kalkulator Material & Renovasi <span className="bg-orange-50 text-orange-700 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider border border-orange-200">Konstruksi Pro</span>
              </h1>
            </div>
          </div>
        </div>
      </header>

      {/* MOBILE TAB NAVIGATION */}
      <div className="lg:hidden bg-white border-b border-slate-200 sticky top-16 z-20 px-3 py-2 flex gap-2 shadow-xs">
        <button
          onClick={() => setMobileTab('input')}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${mobileTab === 'input' ? 'bg-orange-600 text-white shadow-md' : 'bg-slate-100 text-slate-600'}`}
        >
          <span>✏️</span> Input Ukuran
        </button>
        <button
          onClick={() => setMobileTab('result')}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${mobileTab === 'result' ? 'bg-orange-600 text-white shadow-md' : 'bg-slate-100 text-slate-600'}`}
        >
          <span>📊</span> RAB Material
        </button>
        <button
          onClick={() => setMobileTab('saved')}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${mobileTab === 'saved' ? 'bg-orange-600 text-white shadow-md' : 'bg-slate-100 text-slate-600'}`}
        >
          <span>📂</span> Proyek ({daftarProyek.length})
        </button>
      </div>

      {/* TOAST NOTIFICATION */}
      <div className={`fixed bottom-20 lg:bottom-6 right-4 lg:right-6 z-50 transition-all duration-300 transform ${toast.show ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0 pointer-events-none'}`}>
        <div className="bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-2xl border border-slate-700 flex items-center gap-3">
          <span className="w-2.5 h-2.5 rounded-full bg-orange-400 animate-pulse"></span>
          <p className="text-xs md:text-sm font-medium">{toast.message}</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-8 pt-6 md:pt-8 space-y-6 md:space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8">
          {/* KOLOM KIRI (INPUT UKURAN & HARGA MATERIAL) */}
          <div className={`lg:col-span-8 space-y-6 ${mobileTab !== 'input' ? 'hidden lg:block' : 'block'}`}>
            {/* PILIH JENIS PEKERJAAN */}
            <div className="bg-white p-5 md:p-7 rounded-2xl shadow-xs border border-slate-200/80">
              <h2 className="text-base md:text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                <span>🏗️</span> Pilih Jenis Pekerjaan / Renovasi
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { key: 'peninggian_lantai', label: 'Peninggian / Cor Lantai' },
                  { key: 'pasang_dinding', label: 'Pasang Dinding / Hebel' },
                  { key: 'pasang_keramik', label: 'Pasang Keramik Lantai' },
                ].map((item) => (
                  <button
                    key={item.key}
                    onClick={() => setJenisPekerjaan(item.key)}
                    className={`p-3.5 rounded-xl border text-xs font-bold text-left transition-all flex flex-col gap-1 ${
                      jenisPekerjaan === item.key ? 'bg-orange-50 border-orange-500 text-orange-900 shadow-xs' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span className="capitalize">{item.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* INPUT DIMENSI & VOLUME */}
            <div className="bg-white p-5 md:p-7 rounded-2xl shadow-xs border border-slate-200/80 space-y-4">
              <h2 className="text-base md:text-lg font-bold text-slate-900 mb-2 flex items-center gap-2">
                <span>📏</span> Ukuran & Dimensi Ruangan
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Luas Area Pengerjaan (m²)</label>
                  <input
                    type="number"
                    className="w-full p-3 border border-slate-300 rounded-xl text-sm bg-white outline-none font-semibold focus:border-orange-500"
                    value={luasArea || ''}
                    onChange={(e) => setLuasArea(Number(e.target.value))}
                    placeholder="Cth: 15 (untuk 3x5 meter)"
                  />
                  <span className="text-[10px] text-slate-400 mt-1 block">Hitung dari Panjang × Lebar ruangan.</span>
                </div>

                {jenisPekerjaan === 'peninggian_lantai' && (
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Ketebalan Cor / Peninggian (cm)</label>
                    <input
                      type="number"
                      className="w-full p-3 border border-slate-300 rounded-xl text-sm bg-white outline-none font-semibold focus:border-orange-500"
                      value={ketebalanCor || ''}
                      onChange={(e) => setKetebalanCor(Number(e.target.value))}
                      placeholder="Cth: 10 cm"
                    />
                    <span className="text-[10px] text-slate-400 mt-1 block">Tinggi kenaikan lantai yang diinginkan.</span>
                  </div>
                )}
              </div>
            </div>

            {/* HARGA MATERIAL SATUAN */}
            <div className="bg-white p-5 md:p-7 rounded-2xl shadow-xs border border-slate-200/80 space-y-4">
              <h2 className="text-base md:text-lg font-bold text-slate-900 mb-2 flex items-center gap-2">
                <span>💰</span> Sesuaikan Harga Toko Bangunan Terdekat
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">Harga Semen / Sak (50kg)</label>
                  <input type="number" className="w-full p-2.5 border border-slate-300 rounded-xl text-xs bg-white outline-none" value={hargaSemen} onChange={(e) => setHargaSemen(Number(e.target.value))} />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">Harga Pasir / m³ (Kubik)</label>
                  <input type="number" className="w-full p-2.5 border border-slate-300 rounded-xl text-xs bg-white outline-none" value={hargaPasir} onChange={(e) => setHargaPasir(Number(e.target.value))} />
                </div>
                {jenisPekerjaan === 'peninggian_lantai' && (
                  <div>
                    <label className="text-[11px] font-bold text-slate-600 block mb-1">Harga Split / Kerikil / m³</label>
                    <input type="number" className="w-full p-2.5 border border-slate-300 rounded-xl text-xs bg-white outline-none" value={hargaSplit} onChange={(e) => setHargaSplit(Number(e.target.value))} />
                  </div>
                )}
                {jenisPekerjaan === 'pasang_dinding' && (
                  <div>
                    <label className="text-[11px] font-bold text-slate-600 block mb-1">Harga Hebel / m² Pasang</label>
                    <input type="number" className="w-full p-2.5 border border-slate-300 rounded-xl text-xs bg-white outline-none" value={hargaHebel} onChange={(e) => setHargaHebel(Number(e.target.value))} />
                  </div>
                )}
                {jenisPekerjaan === 'pasang_keramik' && (
                  <div>
                    <label className="text-[11px] font-bold text-slate-600 block mb-1">Harga Keramik / m²</label>
                    <input type="number" className="w-full p-2.5 border border-slate-300 rounded-xl text-xs bg-white outline-none" value={hargaKeramik} onChange={(e) => setHargaKeramik(Number(e.target.value))} />
                  </div>
                )}
              </div>
            </div>

            {/* BIAYA UPAH TUKANG & CADANGAN */}
            <div className="bg-white p-5 md:p-7 rounded-2xl shadow-xs border border-slate-200/80 space-y-4">
              <h2 className="text-base md:text-lg font-bold text-slate-900 mb-2 flex items-center gap-2">
                <span>👷‍♂️</span> Estimasi Upah Tukang & Cadangan
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Sistem Pembayaran Upah</label>
                  <select className="w-full p-3 border border-slate-300 rounded-xl text-xs bg-white outline-none cursor-pointer" value={sistemUpah} onChange={(e) => setSistemUpah(e.target.value)}>
                    <option value="borongan_m2">Borongan per m² (Terima Beres)</option>
                    <option value="harian">Harian Tukang (Estimasi Waktu)</option>
                  </select>
                </div>

                {sistemUpah === 'borongan_m2' ? (
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Tarif Borongan per m² (Rp)</label>
                    <input type="number" className="w-full p-3 border border-slate-300 rounded-xl text-xs bg-white outline-none" value={tarifTukang} onChange={(e) => setTarifTukang(Number(e.target.value))} />
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">Upah per Hari (Rp)</label>
                      <input type="number" className="w-full p-3 border border-slate-300 rounded-xl text-xs bg-white outline-none" value={tarifTukang} onChange={(e) => setTarifTukang(Number(e.target.value))} />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">Estimasi Hari Kerja</label>
                      <input type="number" className="w-full p-3 border border-slate-300 rounded-xl text-xs bg-white outline-none" value={jumlahHariTukang} onChange={(e) => setJumlahHariTukang(Number(e.target.value))} />
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-2">
                <label className="text-xs font-bold text-slate-700 block mb-1">Cadangan Biaya Tak Terduga / Susut (%)</label>
                <input type="number" className="w-32 p-2.5 border border-slate-300 rounded-xl text-xs bg-white outline-none font-bold" value={cadanganTakTerduga} onChange={(e) => setCadanganTakTerduga(Number(e.target.value))} />
              </div>
            </div>
          </div>

          {/* KOLOM KANAN (HASIL & RAB LIVE CALCULATION) */}
          <div className={`lg:col-span-4 ${mobileTab !== 'result' ? 'hidden lg:block' : 'block'}`}>
            <div className="bg-slate-900 text-white p-6 md:p-7 rounded-3xl shadow-xl sticky top-20 border border-slate-800 space-y-5">
              <div className="flex justify-between items-center pb-3 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-orange-400 animate-pulse"></span>
                  <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-200">RAB Konstruksi</h2>
                </div>
                <span className="text-[11px] font-medium text-slate-400 bg-slate-800 px-2.5 py-1 rounded-lg">
                  {luasArea} m² {jenisPekerjaan.replace('_', ' ')}
                </span>
              </div>

              {/* RINCIAN MATERIAL */}
              <div className="bg-slate-800/60 p-4 rounded-2xl border border-slate-700 space-y-3">
                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block mb-1">Kebutuhan Material Pokok</span>

                {hasilHitung.rincianMaterial.map((mat, idx) => (
                  <div key={idx} className="flex justify-between items-center text-xs text-slate-300 pb-1.5 border-b border-slate-700/50">
                    <div>
                      <span className="font-semibold text-white block">{mat.nama}</span>
                      <span className="text-[10px] text-orange-400 font-bold">
                        {mat.qty} {mat.satuan}
                      </span>
                    </div>
                    <span className="font-bold text-white">{formatRp(mat.totalHarga)}</span>
                  </div>
                ))}

                <div className="pt-2 flex justify-between items-center text-xs font-bold text-slate-200">
                  <span>Subtotal Material</span>
                  <span className="text-orange-400">{formatRp(hasilHitung.totalBiayaMaterial)}</span>
                </div>
              </div>

              {/* BIAYA UPAH & CADANGAN */}
              <div className="bg-slate-800/60 p-4 rounded-2xl border border-slate-700 space-y-2.5 text-xs">
                <div className="flex justify-between items-center text-slate-300">
                  <span>Estimasi Upah Pekerja</span>
                  <strong className="text-white">{formatRp(hasilHitung.totalUpahTukang)}</strong>
                </div>
                <div className="flex justify-between items-center text-slate-300">
                  <span>Cadangan Tak Terduga ({cadanganTakTerduga}%)</span>
                  <strong className="text-white">{formatRp(hasilHitung.nilaiCadangan)}</strong>
                </div>
              </div>

              {/* TOTAL ANGGARAN UTAMA */}
              <div className="bg-gradient-to-br from-orange-600 to-amber-600 p-4 rounded-2xl shadow-md border border-orange-500/50 space-y-1">
                <div className="flex justify-between items-center text-orange-100 text-[11px] font-medium">
                  <span>Total Estimasi Biaya (RAB)</span>
                  <span className="bg-orange-900/60 px-2 py-0.5 rounded text-[10px] font-bold uppercase">Akurat</span>
                </div>
                <div className="text-3xl font-black text-white tracking-tight pt-0.5">{formatRp(hasilHitung.totalAnggaran)}</div>
                <div className="text-[11px] text-orange-100 font-medium pt-1 border-t border-orange-500/40 flex justify-between">
                  <span>Biaya per m²:</span>
                  <strong>{formatRp(hasilHitung.biayaPerMeter)} / m²</strong>
                </div>
              </div>

              {/* SIMPAN PROYEK */}
              <div className="space-y-2 pt-2 border-t border-slate-800">
                <label className="text-xs text-slate-300 font-bold block">Simpan Rencana Anggaran Proyek:</label>
                <input
                  type="text"
                  placeholder="Cth: Renovasi Lantai Dapur..."
                  className="w-full p-3 bg-slate-800 border border-slate-700 rounded-xl text-white text-xs outline-none focus:border-orange-500"
                  value={namaProyek}
                  onChange={(e) => setNamaProyek(e.target.value)}
                />
                <button onClick={simpanProyek} className="w-full py-3 bg-orange-600 hover:bg-orange-700 font-bold rounded-xl text-xs text-white transition-all shadow-md active:scale-95">
                  + Simpan Proyek Konstruksi
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* DAFTAR PROYEK TERSIMPAN */}
        <div className={`space-y-6 ${mobileTab !== 'saved' ? 'hidden lg:block' : 'block'}`}>
          {daftarProyek.length > 0 && (
            <div className="bg-white p-5 md:p-7 rounded-2xl shadow-xs border border-slate-200/80 space-y-6">
              <div className="flex justify-between items-center pb-3 border-b border-slate-100">
                <div>
                  <h2 className="text-base md:text-lg font-bold text-slate-900 tracking-tight">Arsip Proyek & Rencana Anggaran</h2>
                  <p className="text-xs text-slate-500">Daftar perhitungan anggaran bangunan yang pernah disimpan.</p>
                </div>
                <span className="bg-orange-50 text-orange-700 font-bold px-3 py-1 rounded-full text-xs border border-orange-100">{daftarProyek.length} Proyek</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {daftarProyek.map((p) => (
                  <div key={p.id} className="bg-slate-50/80 rounded-2xl border border-slate-200 p-4 flex flex-col justify-between shadow-2xs">
                    <div>
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-bold text-slate-900 text-base">{p.namaProyek}</h3>
                        <span className="text-[10px] font-bold text-orange-700 bg-orange-100 px-2.5 py-0.5 rounded-lg uppercase">{p.jenisPekerjaan.replace('_', ' ')}</span>
                      </div>
                      <div className="grid grid-cols-3 gap-2 my-3 bg-white p-2 rounded-xl border border-slate-200 text-center text-xs">
                        <div>
                          <span className="text-[9px] text-slate-400 block">Luas Area</span>
                          <strong className="text-slate-800">{p.luasArea} m²</strong>
                        </div>
                        <div className="border-x border-slate-100">
                          <span className="text-[9px] text-slate-400 block">Material</span>
                          <strong className="text-orange-600">{formatRp(p.totalBiayaMaterial)}</strong>
                        </div>
                        <div>
                          <span className="text-[9px] text-slate-400 block">Upah Tukang</span>
                          <strong className="text-slate-700">{formatRp(p.upahTukang)}</strong>
                        </div>
                      </div>
                      <div className="space-y-1 mb-3 text-xs bg-orange-50/50 p-2.5 rounded-xl border border-orange-100">
                        <div className="flex justify-between text-slate-900 font-bold">
                          <span>Total Anggaran RAB:</span>
                          <span className="text-orange-600">{formatRp(p.totalAnggaran)}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex justify-end pt-2 border-t border-slate-200">
                      <button onClick={() => hapusProyek(p.id)} className="py-1 px-3 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold rounded-xl transition-all">
                        Hapus Proyek
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

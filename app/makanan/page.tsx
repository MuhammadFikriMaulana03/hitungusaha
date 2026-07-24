'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';

interface MasterBahanItem {
  id: number;
  nama: string;
  hargaBeli: number;
  qtyBeli: number;
  satuan: string;
}

interface BahanItem {
  id: number;
  nama: string;
  hargaBeli: number;
  qtyBeli: number;
  qtyPakai: number;
  satuan: string;
}

interface OperasionalType {
  listrik: number;
  transportasi: number;
  kemasan: number;
}

interface BiayaTetapType {
  sewa: number;
  gaji: number;
  penyusutan: number;
}

interface MenuItem {
  id: number;
  nama: string;
  mode: string;
  bahan: BahanItem[];
  operasional: OperasionalType;
  biayaTetap: BiayaTetapType;
  cadanganRisiko: number;
  pajakResto: number;
  komisiOjol: number;
  targetPorsi: number;
  margin: number;
  hpp?: number;
  hargaJual?: number;
  profitBersih?: number;
  bepPorsi?: number;
  bepRupiah?: number;
  hargaJualOnline?: number;
}

// Fungsi helper aman untuk membaca localStorage saat awal render
const getInitialData = () => {
  if (typeof window === 'undefined') return null;
  try {
    const savedData = localStorage.getItem('hpp_makanan_data_v5');
    if (savedData) {
      return JSON.parse(savedData);
    }
  } catch (e) {
    console.error('Gagal memuat data tersimpan:', e);
  }
  return null;
};

export default function MakananHPPCalculator() {
  const initial = getInitialData();

  const [mode, setMode] = useState<string>(initial?.mode || 'mikro');
  const [masterBahan, setMasterBahan] = useState<MasterBahanItem[]>(
    initial?.masterBahan || [
      { id: 1, nama: 'Tepung Terigu Segitiga', hargaBeli: 12000, qtyBeli: 1000, satuan: 'gram' },
      { id: 2, nama: 'Gula Pasir', hargaBeli: 15000, qtyBeli: 1000, satuan: 'gram' },
      { id: 3, nama: 'Minyak Goreng', hargaBeli: 35000, qtyBeli: 2000, satuan: 'ml' },
      { id: 4, nama: 'Telur Ayam', hargaBeli: 28000, qtyBeli: 1000, satuan: 'gram' },
    ],
  );

  const [namaMasterBaru, setNamaMasterBaru] = useState('');
  const [hargaMasterBaru, setHargaMasterBaru] = useState<number | ''>('');
  const [qtyMasterBaru, setQtyMasterBaru] = useState<number | ''>('');
  const [satuanMasterBaru, setSatuanMasterBaru] = useState('gram');

  const [bahan, setBahan] = useState<BahanItem[]>(initial?.bahan || [{ id: 1, nama: '', hargaBeli: 0, qtyBeli: 0, qtyPakai: 0, satuan: 'gram' }]);

  const [operasional, setOperasional] = useState<OperasionalType>(initial?.operasional || { listrik: 0, transportasi: 0, kemasan: 0 });
  const [biayaTetap, setBiayaTetap] = useState<BiayaTetapType>(initial?.biayaTetap || { sewa: 0, gaji: 0, penyusutan: 0 });

  const [cadanganRisiko, setCadanganRisiko] = useState<number>(initial?.cadanganRisiko !== undefined ? initial.cadanganRisiko : 5);
  const [pajakResto, setPajakResto] = useState<number>(initial?.pajakResto !== undefined ? initial.pajakResto : 0);
  const [komisiOjol, setKomisiOjol] = useState<number>(initial?.komisiOjol !== undefined ? initial.komisiOjol : 20);

  const [targetPorsi, setTargetPorsi] = useState<number>(initial?.targetPorsi || 100);
  const [margin, setMargin] = useState<number>(initial?.margin || 50);

  const [tipeDiskon, setTipeDiskon] = useState<'persen' | 'nominal'>(initial?.tipeDiskon || 'persen');
  const [nilaiDiskon, setNilaiDiskon] = useState<number>(initial?.nilaiDiskon !== undefined ? initial.nilaiDiskon : 10);

  const [namaMenu, setNamaMenu] = useState('');
  const [daftarMenu, setDaftarMenu] = useState<MenuItem[]>(initial?.daftarMenu || []);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [toast, setToast] = useState({ show: false, message: '' });

  const triggerToast = (message: string) => {
    setToast({ show: true, message });
    setTimeout(() => {
      setToast({ show: false, message: '' });
    }, 3000);
  };

  // useEffect hanya digunakan untuk Menyimpan (Save) data ke localStorage saat ada perubahan
  useEffect(() => {
    const dataToSave = {
      masterBahan,
      bahan,
      operasional,
      biayaTetap,
      cadanganRisiko,
      pajakResto,
      komisiOjol,
      targetPorsi,
      margin,
      mode,
      tipeDiskon,
      nilaiDiskon,
      daftarMenu,
    };
    localStorage.setItem('hpp_makanan_data_v5', JSON.stringify(dataToSave));
  }, [masterBahan, bahan, operasional, biayaTetap, cadanganRisiko, pajakResto, komisiOjol, targetPorsi, margin, mode, tipeDiskon, nilaiDiskon, daftarMenu]);

  const tambahMasterBahan = () => {
    if (!namaMasterBaru.trim() || !hargaMasterBaru || !qtyMasterBaru) {
      triggerToast('Mohon lengkapi nama, harga beli, dan jumlah isi master bahan!');
      return;
    }
    const itemBaru: MasterBahanItem = {
      id: Date.now(),
      nama: namaMasterBaru,
      hargaBeli: Number(hargaMasterBaru),
      qtyBeli: Number(qtyMasterBaru),
      satuan: satuanMasterBaru,
    };
    setMasterBahan([...masterBahan, itemBaru]);
    setNamaMasterBaru('');
    setHargaMasterBaru('');
    setQtyMasterBaru('');
    triggerToast(`Bahan "${itemBaru.nama}" berhasil disimpan ke Master Database!`);
  };

  const hapusMasterBahan = (id: number) => {
    setMasterBahan(masterBahan.filter((item) => item.id !== id));
    triggerToast('Bahan berhasil dihapus dari Master Database.');
  };

  const pilihDariMaster = (bahanId: number, masterIdString: string) => {
    if (!masterIdString) return;
    const masterId = Number(masterIdString);
    const selectedMaster = masterBahan.find((m) => m.id === masterId);
    if (!selectedMaster) return;

    setBahan(
      bahan.map((b) =>
        b.id === bahanId
          ? {
              ...b,
              nama: selectedMaster.nama,
              hargaBeli: selectedMaster.hargaBeli,
              qtyBeli: selectedMaster.qtyBeli,
              satuan: selectedMaster.satuan,
            }
          : b,
      ),
    );
    triggerToast(`Memuat "${selectedMaster.nama}" ke resep!`);
  };

  const addBahan = () => {
    setBahan([...bahan, { id: Date.now(), nama: '', hargaBeli: 0, qtyBeli: 0, qtyPakai: 0, satuan: 'gram' }]);
  };

  const removeBahan = (id: number) => {
    setBahan(bahan.filter((b) => b.id !== id));
  };

  const updateBahan = (id: number, field: string, value: string | number) => {
    setBahan(bahan.map((b) => (b.id === id ? { ...b, [field]: value } : b)));
  };

  const hitungHPP = useMemo(() => {
    const totalBahanBakuMurni = bahan.reduce((total, item) => {
      if (item.hargaBeli > 0 && item.qtyBeli > 0) {
        const hargaPerSatuan = item.hargaBeli / item.qtyBeli;
        return total + hargaPerSatuan * item.qtyPakai;
      }
      return total;
    }, 0);

    const totalBahanBaku = totalBahanBakuMurni * (1 + cadanganRisiko / 100);

    let opsPerPorsi = 0;
    let totalOpsBulanan = 0;
    if (mode === 'menengah' || mode === 'resto') {
      totalOpsBulanan = Number(operasional.listrik) + Number(operasional.transportasi);
      opsPerPorsi = totalOpsBulanan / (targetPorsi || 1) + Number(operasional.kemasan);
    } else {
      opsPerPorsi = Number(operasional.kemasan);
    }

    let tetapPerPorsi = 0;
    let totalTetapBulanan = 0;
    if (mode === 'resto') {
      totalTetapBulanan = Number(biayaTetap.sewa) + Number(biayaTetap.gaji) + Number(biayaTetap.penyusutan);
      tetapPerPorsi = totalTetapBulanan / (targetPorsi || 1);
    }

    const hpp = totalBahanBaku + opsPerPorsi + tetapPerPorsi;
    const profitBersih = hpp * (margin / 100);
    const hargaJualSebelumPajak = hpp + profitBersih;
    const hargaJualOffline = hargaJualSebelumPajak * (1 + pajakResto / 100);

    const divisor = 1 - komisiOjol / 100;
    const hargaJualOnline = divisor > 0 ? hargaJualOffline / divisor : hargaJualOffline;

    const totalBiayaBulanan = totalTetapBulanan + totalOpsBulanan;
    const biayaVariabelPerPorsi = totalBahanBaku + Number(operasional.kemasan);
    const marginKontribusi = hargaJualOffline - biayaVariabelPerPorsi;
    const bepPorsi = marginKontribusi > 0 ? Math.ceil(totalBiayaBulanan / marginKontribusi) : 0;
    const bepRupiah = bepPorsi * hargaJualOffline;

    return {
      bahanBaku: totalBahanBaku,
      operasional: opsPerPorsi,
      tetap: tetapPerPorsi,
      hpp,
      hargaJualOffline,
      hargaJualOnline,
      profitBersih,
      bepPorsi,
      bepRupiah,
    };
  }, [bahan, operasional, biayaTetap, cadanganRisiko, pajakResto, komisiOjol, targetPorsi, margin, mode]);

  const simulasiPromo = useMemo(() => {
    const hargaNormal = hitungHPP.hargaJualOffline;
    let hargaPromo = hargaNormal;

    if (tipeDiskon === 'persen') {
      hargaPromo = hargaNormal * (1 - (nilaiDiskon || 0) / 100);
    } else {
      hargaPromo = hargaNormal - (nilaiDiskon || 0);
    }

    if (hargaPromo < 0) hargaPromo = 0;
    const profitPromo = hargaPromo - hitungHPP.hpp;
    const isAman = profitPromo > 0;

    return {
      hargaPromo,
      profitPromo,
      isAman,
    };
  }, [hitungHPP.hargaJualOffline, hitungHPP.hpp, tipeDiskon, nilaiDiskon]);

  const simpanAtauPerbaruiMenu = () => {
    if (!namaMenu.trim()) {
      triggerToast('Tolong masukkan nama menu atau produk terlebih dahulu!');
      return;
    }
    if (!bahan || bahan.length === 0 || !bahan[0].nama) {
      triggerToast('Isi minimal satu bahan baku beserta namanya!');
      return;
    }

    const menuData = {
      nama: namaMenu,
      mode,
      bahan,
      operasional,
      biayaTetap,
      cadanganRisiko,
      pajakResto,
      komisiOjol,
      targetPorsi,
      margin,
      hpp: hitungHPP.hpp,
      hargaJual: hitungHPP.hargaJualOffline,
      hargaJualOnline: hitungHPP.hargaJualOnline,
      profitBersih: hitungHPP.profitBersih,
      bepPorsi: hitungHPP.bepPorsi,
      bepRupiah: hitungHPP.bepRupiah,
    };

    if (editingId !== null) {
      setDaftarMenu(daftarMenu.map((m) => (m.id === editingId ? { ...m, ...menuData } : m)));
      setEditingId(null);
      setNamaMenu('');
      triggerToast('Menu berhasil diperbarui!');
    } else {
      const menuBaru = { id: Date.now(), ...menuData };
      setDaftarMenu([menuBaru, ...daftarMenu]);
      setNamaMenu('');
      triggerToast('Menu baru berhasil disimpan!');
    }
  };

  const muatMenuUntukEdit = (m: MenuItem) => {
    setEditingId(m.id);
    setNamaMenu(m.nama);
    setMode(m.mode);
    setBahan(m.bahan && m.bahan.length > 0 ? m.bahan : [{ id: 1, nama: '', hargaBeli: 0, qtyBeli: 0, qtyPakai: 0, satuan: 'gram' }]);
    if (m.operasional) setOperasional(m.operasional);
    if (m.biayaTetap) setBiayaTetap(m.biayaTetap);
    if (m.cadanganRisiko !== undefined) setCadanganRisiko(m.cadanganRisiko);
    if (m.pajakResto !== undefined) setPajakResto(m.pajakResto);
    if (m.komisiOjol !== undefined) setKomisiOjol(m.komisiOjol);
    if (m.targetPorsi) setTargetPorsi(m.targetPorsi);
    if (m.margin) setMargin(m.margin);
    triggerToast(`Menu "${m.nama}" dimuat untuk diedit!`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const batalEdit = () => {
    setEditingId(null);
    setNamaMenu('');
  };

  const hapusMenuTersimpan = (id: number) => {
    setDaftarMenu(daftarMenu.filter((m) => m.id !== id));
    if (editingId === id) batalEdit();
    triggerToast('Menu berhasil dihapus dari daftar.');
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

  const cetakLaporan = () => {
    window.print();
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
                🍲 Kalkulator HPP Kuliner <span className="bg-amber-50 text-amber-700 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider border border-amber-200">Pro + Visual Chart</span>
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500 hidden sm:inline">Skala:</span>
            <div className="bg-slate-100 p-1 rounded-xl flex gap-1 border border-slate-200">
              {['mikro', 'menengah', 'resto'].map((m) => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize transition-all ${mode === m ? 'bg-white text-blue-600 shadow-xs border border-slate-200/60' : 'text-slate-500 hover:text-slate-800'}`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      <div className={`fixed bottom-20 lg:bottom-6 right-4 lg:right-6 z-50 transition-all duration-300 transform ${toast.show ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0 pointer-events-none'}`}>
        <div className="bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-2xl border border-slate-700 flex items-center gap-3">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
          <p className="text-xs md:text-sm font-medium">{toast.message}</p>
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-slate-900/95 backdrop-blur-md text-white p-3.5 px-5 z-40 lg:hidden flex justify-between items-center border-t border-slate-800 shadow-2xl">
        <div>
          <span className="text-[10px] uppercase tracking-wider text-slate-400 block font-medium">HPP vs Jual Offline</span>
          <div className="text-xs font-bold flex items-center gap-1.5">
            <span className="text-red-400">{formatRp(hitungHPP.hpp)}</span>
            <span className="text-slate-500">→</span>
            <span className="text-blue-400 font-extrabold text-sm">{formatRp(hitungHPP.hargaJualOffline)}</span>
          </div>
        </div>
        <button onClick={() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' })} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md transition-all active:scale-95">
          Ringkasan & Aksi ↓
        </button>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-8 pt-6 md:pt-8 space-y-6 md:space-y-8">
        <div className="hidden print:block text-center pb-6 border-b border-slate-300">
          <h1 className="text-2xl font-bold text-slate-900">LAPORAN RINCIAN HPP KULINER & MAKANAN</h1>
          <p className="text-sm text-slate-600">Dibuat menggunakan Kalkulator HPP Kuliner Pro</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8">
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white p-5 md:p-7 rounded-2xl shadow-xs border border-slate-200/80 transition-all print:hidden">
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 font-bold text-xs flex items-center justify-center border border-emerald-100">📦</span>
                  <div>
                    <h2 className="text-base md:text-lg font-bold text-slate-900 tracking-tight">Master Database Bahan Baku</h2>
                    <p className="text-xs text-slate-500">Simpan harga bahan sekali, lalu pakai berulang kali di resep mana pun.</p>
                  </div>
                </div>
                <span className="bg-emerald-50 text-emerald-700 font-bold px-3 py-1 rounded-full text-xs border border-emerald-100">{masterBahan.length} Bahan Tersimpan</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-200/80 mb-4">
                <div className="sm:col-span-4">
                  <label className="text-[10px] font-bold text-slate-600 mb-1 block uppercase tracking-wider">Nama Bahan</label>
                  <input
                    type="text"
                    placeholder="Cth: Keju Cheddar"
                    className="w-full p-2.5 border border-slate-300 rounded-xl text-xs bg-white text-slate-900 outline-none focus:border-blue-500"
                    value={namaMasterBaru}
                    onChange={(e) => setNamaMasterBaru(e.target.value)}
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="text-[10px] font-bold text-slate-600 mb-1 block uppercase tracking-wider">Harga Beli Total (Rp)</label>
                  <input
                    type="number"
                    placeholder="25000"
                    className="w-full p-2.5 border border-slate-300 rounded-xl text-xs bg-white text-slate-900 outline-none focus:border-blue-500"
                    value={hargaMasterBaru}
                    onChange={(e) => setHargaMasterBaru(e.target.value === '' ? '' : Number(e.target.value))}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-[10px] font-bold text-slate-600 mb-1 block uppercase tracking-wider">Jumlah / Isi</label>
                  <input
                    type="number"
                    placeholder="200"
                    className="w-full p-2.5 border border-slate-300 rounded-xl text-xs bg-white text-slate-900 outline-none focus:border-blue-500"
                    value={qtyMasterBaru}
                    onChange={(e) => setQtyMasterBaru(e.target.value === '' ? '' : Number(e.target.value))}
                  />
                </div>
                <div className="sm:col-span-3 flex items-end gap-2">
                  <div className="flex-1">
                    <label className="text-[10px] font-bold text-slate-600 mb-1 block uppercase tracking-wider">Satuan</label>
                    <select className="w-full p-2.5 border border-slate-300 rounded-xl text-xs bg-white text-slate-900 outline-none cursor-pointer" value={satuanMasterBaru} onChange={(e) => setSatuanMasterBaru(e.target.value)}>
                      <option value="gram">gr</option>
                      <option value="ml">ml</option>
                      <option value="pcs">pcs</option>
                    </select>
                  </div>
                  <button onClick={tambahMasterBahan} className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs transition-all shadow-xs h-[38px]">
                    + Simpan
                  </button>
                </div>
              </div>

              {masterBahan.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100 max-h-36 overflow-y-auto p-1">
                  {masterBahan.map((m) => (
                    <div key={m.id} className="bg-white border border-slate-200 px-3 py-1.5 rounded-xl text-xs flex items-center gap-2 shadow-2xs">
                      <span className="font-bold text-slate-800">{m.nama}</span>
                      <span className="text-slate-400">
                        ({formatRp(m.hargaBeli)} / {m.qtyBeli} {m.satuan})
                      </span>
                      <button onClick={() => hapusMasterBahan(m.id)} className="text-slate-400 hover:text-red-600 font-bold ml-1" title="Hapus dari Master">
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white p-5 md:p-7 rounded-2xl shadow-xs border border-slate-200/80 transition-all">
              <div className="flex items-center justify-between mb-5 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 font-bold text-xs flex items-center justify-center border border-blue-100">01</span>
                  <h2 className="text-base md:text-lg font-bold text-slate-900 tracking-tight">Komposisi Bahan Baku & Food Waste</h2>
                </div>
              </div>

              <div className="mb-5 p-4 bg-slate-50 rounded-xl border border-slate-200/60 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div>
                  <label className="text-xs md:text-sm font-bold text-slate-900 block">Cadangan Risiko / Bahan Rusak (Food Waste)</label>
                  <p className="text-[11px] md:text-xs text-slate-500">Persentase antisipasi bahan susut, tumpah, atau terbuang di dapur.</p>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    className="w-20 p-2 border border-slate-300 rounded-xl bg-white text-center font-bold text-slate-900 text-sm shadow-xs focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none print:border-none print:bg-transparent"
                    value={cadanganRisiko}
                    onChange={(e) => setCadanganRisiko(Number(e.target.value))}
                  />
                  <span className="text-sm font-bold text-slate-700">%</span>
                </div>
              </div>

              <div className="space-y-3.5">
                {bahan.map((item) => (
                  <div key={item.id} className="grid grid-cols-1 md:grid-cols-12 gap-3 p-4 bg-slate-50/70 rounded-2xl border border-slate-200/80 hover:border-slate-300 transition-all">
                    <div className="md:col-span-12 print:hidden">
                      <select className="w-full p-2 border border-blue-200 bg-blue-50/50 rounded-xl text-xs text-blue-800 font-semibold outline-none cursor-pointer" onChange={(e) => pilihDariMaster(item.id, e.target.value)} defaultValue="">
                        <option value="" disabled>
                          ⚡ Pilih bahan dari Master Database (Opsional)...
                        </option>
                        {masterBahan.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.nama} — {formatRp(m.hargaBeli)} / {m.qtyBeli} {m.satuan}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="col-span-1 md:col-span-3">
                      <label className="text-[11px] font-bold text-slate-600 mb-1 block uppercase tracking-wider">Nama Bahan</label>
                      <input
                        type="text"
                        placeholder="Cth: Tepung / Daging"
                        className="w-full p-2.5 border border-slate-300 rounded-xl text-xs md:text-sm bg-white text-slate-900 shadow-xs focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                        value={item.nama}
                        onChange={(e) => updateBahan(item.id, 'nama', e.target.value)}
                      />
                    </div>

                    <div className="col-span-1 md:col-span-3">
                      <label className="text-[11px] font-bold text-slate-600 mb-1 block uppercase tracking-wider">Harga Beli Total (Rp)</label>
                      <input
                        type="number"
                        placeholder="100000"
                        className="w-full p-2.5 border border-slate-300 rounded-xl text-xs md:text-sm bg-white text-slate-900 shadow-xs focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                        value={item.hargaBeli || ''}
                        onChange={(e) => updateBahan(item.id, 'hargaBeli', Number(e.target.value))}
                      />
                    </div>

                    <div className="col-span-1 md:col-span-2">
                      <label className="text-[11px] font-bold text-slate-600 mb-1 block uppercase tracking-wider">Isi Kemasan</label>
                      <input
                        type="number"
                        placeholder="1000"
                        className="w-full p-2.5 border border-slate-300 rounded-xl text-xs md:text-sm bg-white text-slate-900 shadow-xs focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                        value={item.qtyBeli || ''}
                        onChange={(e) => updateBahan(item.id, 'qtyBeli', Number(e.target.value))}
                      />
                    </div>

                    <div className="col-span-2 md:col-span-3">
                      <label className="text-[11px] font-bold text-slate-600 mb-1 block uppercase tracking-wider">Dipakai per Porsi</label>
                      <div className="flex gap-2">
                        <input
                          type="number"
                          placeholder="50"
                          className="w-full p-2.5 border border-slate-300 rounded-xl text-xs md:text-sm bg-white text-slate-900 shadow-xs focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                          value={item.qtyPakai || ''}
                          onChange={(e) => updateBahan(item.id, 'qtyPakai', Number(e.target.value))}
                        />
                        <select
                          className="p-2.5 border border-slate-300 rounded-xl text-xs md:text-sm bg-white text-slate-900 shadow-xs focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none cursor-pointer"
                          value={item.satuan}
                          onChange={(e) => updateBahan(item.id, 'satuan', e.target.value)}
                        >
                          <option value="gram">gr</option>
                          <option value="ml">ml</option>
                          <option value="pcs">pcs</option>
                        </select>
                      </div>
                    </div>

                    <div className="col-span-2 md:col-span-1 flex items-end justify-end print:hidden">
                      <button
                        onClick={() => removeBahan(item.id)}
                        className="w-full md:w-auto p-2.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all text-center text-xs font-semibold bg-white border border-slate-200 md:border-none shadow-xs"
                        title="Hapus Bahan"
                      >
                        ✕ Hapus
                      </button>
                    </div>
                  </div>
                ))}

                <button
                  onClick={addBahan}
                  className="w-full py-3.5 border-2 border-dashed border-slate-300 text-slate-600 font-semibold rounded-2xl hover:border-blue-500 hover:text-blue-600 hover:bg-blue-50/50 transition-all text-xs md:text-sm print:hidden flex items-center justify-center gap-2"
                >
                  <span className="text-base font-bold">+</span> Tambah Bahan Baku Lain
                </button>
              </div>
            </div>

            {(mode === 'menengah' || mode === 'resto') && (
              <div className="bg-white p-5 md:p-7 rounded-2xl shadow-xs border border-slate-200/80 transition-all">
                <div className="flex items-center gap-3 mb-5 pb-3 border-b border-slate-100">
                  <span className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 font-bold text-xs flex items-center justify-center border border-blue-100">02</span>
                  <h2 className="text-base md:text-lg font-bold text-slate-900 tracking-tight">Biaya Operasional Bulanan</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5">
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80">
                    <label className="text-xs md:text-sm font-bold text-slate-900 block mb-1">Target Penjualan (Porsi / Bulan)</label>
                    <p className="text-[11px] text-slate-500 mb-3">Estimasi total porsi yang terjual setiap bulannya.</p>
                    <input
                      type="number"
                      className="w-full p-3 border border-slate-300 rounded-xl bg-white text-slate-900 text-sm shadow-xs focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none font-semibold"
                      value={targetPorsi || ''}
                      onChange={(e) => setTargetPorsi(Number(e.target.value))}
                    />
                  </div>
                  <div className="space-y-4">
                    <div>
                      <label className="text-xs md:text-sm font-bold text-slate-900 block mb-1">Biaya Kemasan (Packaging) per Porsi</label>
                      <input
                        type="number"
                        className="w-full p-3 border border-slate-300 rounded-xl bg-white text-slate-900 text-sm shadow-xs focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                        value={operasional.kemasan || ''}
                        onChange={(e) => setOperasional({ ...operasional, kemasan: Number(e.target.value) })}
                      />
                    </div>
                    <div>
                      <label className="text-xs md:text-sm font-bold text-slate-900 block mb-1">Tagihan Listrik / Air / Gas (Bulanan)</label>
                      <input
                        type="number"
                        className="w-full p-3 border border-slate-300 rounded-xl bg-white text-slate-900 text-sm shadow-xs focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                        value={operasional.listrik || ''}
                        onChange={(e) => setOperasional({ ...operasional, listrik: Number(e.target.value) })}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {mode === 'resto' && (
              <div className="bg-white p-5 md:p-7 rounded-2xl shadow-xs border border-slate-200/80 transition-all">
                <div className="flex items-center gap-3 mb-5 pb-3 border-b border-slate-100">
                  <span className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 font-bold text-xs flex items-center justify-center border border-blue-100">03</span>
                  <h2 className="text-base md:text-lg font-bold text-slate-900 tracking-tight">Biaya Tetap (Sewa & Gaji) & Pajak Resto</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
                  <div>
                    <label className="text-xs md:text-sm font-bold text-slate-900 block mb-1">Sewa Tempat (Bulanan)</label>
                    <input
                      type="number"
                      className="w-full p-3 border border-slate-300 rounded-xl bg-white text-slate-900 text-sm shadow-xs focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                      value={biayaTetap.sewa || ''}
                      onChange={(e) => setBiayaTetap({ ...biayaTetap, sewa: Number(e.target.value) })}
                    />
                  </div>
                  <div>
                    <label className="text-xs md:text-sm font-bold text-slate-900 block mb-1">Gaji Seluruh Karyawan (Bulanan)</label>
                    <input
                      type="number"
                      className="w-full p-3 border border-slate-300 rounded-xl bg-white text-slate-900 text-sm shadow-xs focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                      value={biayaTetap.gaji || ''}
                      onChange={(e) => setBiayaTetap({ ...biayaTetap, gaji: Number(e.target.value) })}
                    />
                  </div>
                </div>

                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div>
                    <label className="text-xs md:text-sm font-bold text-slate-900 block">Pajak Restoran / PB1</label>
                    <p className="text-[11px] md:text-xs text-slate-500">Persentase pajak yang dibebankan kepada konsumen pada struk akhir.</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      className="w-20 p-2 border border-slate-300 rounded-xl bg-white text-center font-bold text-slate-900 text-sm shadow-xs focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                      value={pajakResto}
                      onChange={(e) => setPajakResto(Number(e.target.value))}
                    />
                    <span className="text-sm font-bold text-slate-700">%</span>
                  </div>
                </div>
              </div>
            )}

            <div className="bg-white p-5 md:p-7 rounded-2xl shadow-xs border border-slate-200/80 transition-all">
              <div className="flex items-center gap-3 mb-4 pb-3 border-b border-slate-100">
                <span className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 font-bold text-xs flex items-center justify-center border border-blue-100">04</span>
                <h2 className="text-base md:text-lg font-bold text-slate-900 tracking-tight">Simulasi Komisi Aplikasi Online (Ojol)</h2>
              </div>
              <p className="text-xs text-slate-500 mb-4">Pengaturan potongan komisi aplikasi pesan-antar agar profit bersih Anda tetap aman terjaga.</p>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div>
                  <label className="text-xs md:text-sm font-bold text-slate-900 block">Potongan Komisi Aplikasi (GoFood/Grab/Shopee)</label>
                  <p className="text-[11px] md:text-xs text-slate-500">Standar industri umumnya berkisar antara 20% s.d. 25%.</p>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    className="w-20 p-2 border border-slate-300 rounded-xl bg-white text-center font-bold text-slate-900 text-sm shadow-xs focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                    value={komisiOjol}
                    onChange={(e) => setKomisiOjol(Number(e.target.value))}
                  />
                  <span className="text-sm font-bold text-slate-700">%</span>
                </div>
              </div>
            </div>

            {daftarMenu.length > 0 && (
              <div className="bg-white p-5 md:p-7 rounded-2xl shadow-xs border border-slate-200/80 print:hidden transition-all space-y-6">
                <div className="flex justify-between items-center pb-3 border-b border-slate-100">
                  <div>
                    <h2 className="text-base md:text-lg font-bold text-slate-900 tracking-tight">Analisis & Daftar Menu Tersimpan</h2>
                    <p className="text-xs text-slate-500">Perbandingan cepat performa finansial antar menu makanan.</p>
                  </div>
                  <span className="bg-blue-50 text-blue-700 font-bold px-3 py-1 rounded-full text-xs border border-blue-100">{daftarMenu.length} Menu Tercatat</span>
                </div>

                <div className="bg-slate-50 p-4 md:p-5 rounded-2xl border border-slate-200/80 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">📊 Grafik Perbandingan Profit Bersih Menu</span>
                    <span className="text-[10px] text-slate-400">Visualisasi Profit per Porsi</span>
                  </div>
                  <div className="space-y-3 pt-1">
                    {daftarMenu.map((m) => {
                      const totalBahanMurni = m.bahan ? m.bahan.reduce((acc, item) => (item.hargaBeli > 0 && item.qtyBeli > 0 ? acc + (item.hargaBeli / item.qtyBeli) * item.qtyPakai : acc), 0) : 0;
                      const bahanBakuCalc = totalBahanMurni * (1 + (m.cadanganRisiko ?? 5) / 100);
                      let opsCalc = m.operasional?.kemasan || 0;
                      if (m.mode === 'menengah' || m.mode === 'resto') {
                        const totalOps = (m.operasional?.listrik || 0) + (m.operasional?.transportasi || 0);
                        opsCalc = totalOps / (m.targetPorsi || 1) + (m.operasional?.kemasan || 0);
                      }
                      const tetapCalc = m.mode === 'resto' ? ((m.biayaTetap?.sewa || 0) + (m.biayaTetap?.gaji || 0) + (m.biayaTetap?.penyusutan || 0)) / (m.targetPorsi || 1) : 0;
                      const hppFinal = m.hpp && m.hpp > 0 ? m.hpp : bahanBakuCalc + opsCalc + tetapCalc;
                      const marginFinal = m.margin ?? 50;
                      const pVal = m.profitBersih && m.profitBersih > 0 ? m.profitBersih : hppFinal * (marginFinal / 100);

                      const maxProfit = Math.max(
                        ...daftarMenu.map((item) => {
                          const bMurni = item.bahan ? item.bahan.reduce((acc, it) => (it.hargaBeli > 0 && it.qtyBeli > 0 ? acc + (it.hargaBeli / it.qtyBeli) * it.qtyPakai : acc), 0) : 0;
                          const bCalc = bMurni * (1 + (item.cadanganRisiko ?? 5) / 100);
                          let oCalc = item.operasional?.kemasan || 0;
                          if (item.mode === 'menengah' || item.mode === 'resto') {
                            oCalc = ((item.operasional?.listrik || 0) + (item.operasional?.transportasi || 0)) / (item.targetPorsi || 1) + (item.operasional?.kemasan || 0);
                          }
                          const tCalc = item.mode === 'resto' ? ((item.biayaTetap?.sewa || 0) + (item.biayaTetap?.gaji || 0) + (item.biayaTetap?.penyusutan || 0)) / (item.targetPorsi || 1) : 0;
                          const hppF = item.hpp && item.hpp > 0 ? item.hpp : bCalc + oCalc + tCalc;
                          return item.profitBersih && item.profitBersih > 0 ? item.profitBersih : hppF * ((item.margin ?? 50) / 100);
                        }),
                        1,
                      );

                      const percentage = Math.min(Math.max((pVal / maxProfit) * 100, 6), 100);
                      return (
                        <div key={m.id} className="space-y-1">
                          <div className="flex justify-between text-xs font-semibold">
                            <span className="text-slate-800 truncate max-w-[65%]">{m.nama}</span>
                            <span className="text-emerald-600 font-bold">{formatRp(pVal)}</span>
                          </div>
                          <div className="w-full bg-slate-200/80 h-3.5 rounded-full overflow-hidden flex p-0.5">
                            <div className="bg-gradient-to-r from-blue-500 to-emerald-500 h-full rounded-full transition-all duration-500 shadow-2xs" style={{ width: `${percentage}%` }}></div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {daftarMenu.map((m) => {
                    const totalBahanMurni = m.bahan ? m.bahan.reduce((acc, item) => (item.hargaBeli > 0 && item.qtyBeli > 0 ? acc + (item.hargaBeli / item.qtyBeli) * item.qtyPakai : acc), 0) : 0;
                    const bahanBakuCalc = totalBahanMurni * (1 + (m.cadanganRisiko ?? 5) / 100);
                    let opsCalc = m.operasional?.kemasan || 0;
                    if (m.mode === 'menengah' || m.mode === 'resto') {
                      const totalOps = (m.operasional?.listrik || 0) + (m.operasional?.transportasi || 0);
                      opsCalc = totalOps / (m.targetPorsi || 1) + (m.operasional?.kemasan || 0);
                    }
                    const tetapCalc = m.mode === 'resto' ? ((m.biayaTetap?.sewa || 0) + (m.biayaTetap?.gaji || 0) + (m.biayaTetap?.penyusutan || 0)) / (m.targetPorsi || 1) : 0;
                    const hppFinal = m.hpp && m.hpp > 0 ? m.hpp : bahanBakuCalc + opsCalc + tetapCalc;
                    const marginFinal = m.margin ?? 50;
                    const profitValue = m.profitBersih && m.profitBersih > 0 ? m.profitBersih : hppFinal * (marginFinal / 100);
                    const hargaJualFinal = m.hargaJual && m.hargaJual > 0 ? m.hargaJual : (hppFinal + profitValue) * (1 + (m.pajakResto || 0) / 100);
                    const ojolVal = m.hargaJualOnline || hargaJualFinal / (1 - (m.komisiOjol || 20) / 100);

                    return (
                      <div key={m.id} className="bg-slate-50/80 rounded-2xl border border-slate-200/90 p-4 md:p-5 flex flex-col justify-between hover:border-blue-300 transition-all shadow-2xs">
                        <div>
                          <div className="flex justify-between items-start mb-3">
                            <h3 className="font-bold text-slate-900 text-base">{m.nama}</h3>
                            <span className="text-[11px] font-bold text-blue-700 bg-blue-100/80 px-2.5 py-0.5 rounded-lg uppercase tracking-wider">{m.mode}</span>
                          </div>

                          <div className="grid grid-cols-3 gap-2 my-3.5 bg-white p-3 rounded-xl border border-slate-200/80 text-center shadow-2xs">
                            <div>
                              <span className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider">HPP Modal</span>
                              <span className="text-xs font-bold text-slate-800">{formatRp(hppFinal)}</span>
                            </div>
                            <div className="border-x border-slate-100">
                              <span className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider">Margin</span>
                              <span className="text-xs font-bold text-blue-600">{marginFinal}%</span>
                            </div>
                            <div>
                              <span className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider">Profit</span>
                              <span className="text-xs font-bold text-emerald-600">{formatRp(profitValue)}</span>
                            </div>
                          </div>

                          <div className="space-y-1.5 mb-4 text-xs font-semibold bg-blue-50/60 p-3 rounded-xl border border-blue-100/80">
                            <div className="flex justify-between text-slate-600">
                              <span>Harga Offline:</span>
                              <span className="font-bold text-slate-800">{formatRp(hargaJualFinal)}</span>
                            </div>
                            <div className="flex justify-between pt-1 border-t border-blue-100">
                              <span className="text-blue-900 font-bold">Harga Online (Ojol):</span>
                              <span className="text-blue-700 font-black">{formatRp(ojolVal)}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex gap-2 pt-3 border-t border-slate-200/80">
                          <button onClick={() => muatMenuUntukEdit(m)} className="flex-1 py-2 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-xl transition-all text-center shadow-xs">
                            Edit Menu
                          </button>
                          <button onClick={() => hapusMenuTersimpan(m.id)} className="py-2 px-4 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold rounded-xl transition-all">
                            Hapus
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-4">
            <div className="bg-slate-900 text-white p-6 md:p-7 rounded-3xl shadow-xl sticky top-20 border border-slate-800 print:bg-white print:text-slate-900 print:border-slate-300 print:shadow-none space-y-5">
              <div className="flex justify-between items-center pb-3 border-b border-slate-800 print:border-slate-200">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-200 print:text-slate-900">Live Calculation</h2>
                </div>
                <span className="text-[11px] font-medium text-slate-400 bg-slate-800/80 px-2.5 py-1 rounded-lg border border-slate-700/60">Per 1 Porsi</span>
              </div>

              <div className="bg-slate-800/60 p-4 rounded-2xl border border-slate-700/60 space-y-3 print:bg-slate-50 print:border-slate-200">
                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block mb-1">Rincian Modal</span>
                <div className="flex justify-between items-center text-xs text-slate-300 print:text-slate-700">
                  <span>
                    Bahan Baku <span className="text-slate-500">({cadanganRisiko}% waste)</span>
                  </span>
                  <span className="font-semibold text-white print:text-slate-900">{formatRp(hitungHPP.bahanBaku)}</span>
                </div>
                {(mode === 'menengah' || mode === 'resto') && (
                  <div className="flex justify-between items-center text-xs text-slate-300 print:text-slate-700">
                    <span>Biaya Operasional</span>
                    <span className="font-semibold text-white print:text-slate-900">{formatRp(hitungHPP.operasional)}</span>
                  </div>
                )}
                {mode === 'resto' && (
                  <div className="flex justify-between items-center text-xs text-slate-300 print:text-slate-700">
                    <span>Biaya Tetap / Overhead</span>
                    <span className="font-semibold text-white print:text-slate-900">{formatRp(hitungHPP.tetap)}</span>
                  </div>
                )}
                <div className="pt-2.5 mt-1 border-t border-slate-700/80 print:border-slate-200 flex justify-between items-center">
                  <span className="text-xs font-bold text-slate-200 print:text-slate-900">Total Modal (HPP)</span>
                  <span className="text-base font-black text-red-400 print:text-red-600">{formatRp(hitungHPP.hpp)}</span>
                </div>
              </div>

              <div className="space-y-3">
                <div className="bg-slate-800/80 p-4 rounded-2xl border border-slate-700/80 print:bg-slate-100 print:border-slate-200">
                  <div className="flex justify-between items-end mb-2">
                    <label className="text-[11px] text-slate-400 font-bold print:text-slate-700 uppercase tracking-wider">Target Margin Keuntungan</label>
                    <span className="font-black text-xl text-blue-400 print:text-blue-600">{margin}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="300"
                    step="5"
                    className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500 print:hidden"
                    value={margin}
                    onChange={(e) => setMargin(Number(e.target.value))}
                  />
                </div>

                <div className="bg-slate-800/40 px-4 py-3 rounded-xl border border-slate-700/50 flex justify-between items-center text-xs print:bg-slate-100 print:border-slate-200">
                  <span className="text-slate-400">Titik Impas (BEP Bulanan):</span>
                  <span className="font-bold text-amber-400 print:text-amber-700">
                    {hitungHPP.bepPorsi} porsi <span className="text-[10px] font-normal text-slate-500">({formatRp(hitungHPP.bepRupiah)})</span>
                  </span>
                </div>
              </div>

              <div className="bg-slate-800/80 p-4 rounded-2xl border border-slate-700/80 space-y-2.5 print:hidden">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">📊 Matriks Multi-Margin</span>
                  <span className="text-[9px] bg-slate-700 text-blue-300 px-2 py-0.5 rounded font-medium">Klik baris untuk pilih</span>
                </div>
                <div className="space-y-1.5 text-xs">
                  {[30, 40, 50, 60, 75, 100].map((mLevel) => {
                    const pVal = hitungHPP.hpp * (mLevel / 100);
                    const offlineVal = (hitungHPP.hpp + pVal) * (1 + pajakResto / 100);
                    const onlineVal = 1 - komisiOjol / 100 > 0 ? offlineVal / (1 - komisiOjol / 100) : offlineVal;
                    const isCurrent = margin === mLevel;
                    return (
                      <div
                        key={mLevel}
                        onClick={() => setMargin(mLevel)}
                        className={`flex justify-between items-center p-2 rounded-xl cursor-pointer transition-all ${
                          isCurrent ? 'bg-blue-600/40 border border-blue-400/60 text-white font-bold shadow-xs' : 'bg-slate-800/50 hover:bg-slate-800 text-slate-300 border border-transparent'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className={`w-7 h-6 rounded-lg flex items-center justify-center text-[10px] font-extrabold ${isCurrent ? 'bg-blue-500 text-white' : 'bg-slate-700 text-slate-400'}`}>{mLevel}%</span>
                          <span className="text-[11px]">
                            Offline: <strong className="text-white">{formatRp(offlineVal)}</strong>
                          </span>
                        </div>
                        <span className="text-[11px] text-blue-300 font-medium">Ojol: {formatRp(onlineVal)}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="bg-slate-800/90 p-4 rounded-2xl border border-slate-700 space-y-3 print:hidden">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-400 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                    Simulasi Promo & Bundling
                  </span>
                  <div className="flex bg-slate-700 p-0.5 rounded-lg text-[10px]">
                    <button onClick={() => setTipeDiskon('persen')} className={`px-2 py-0.5 rounded-md font-bold transition-all ${tipeDiskon === 'persen' ? 'bg-blue-600 text-white' : 'text-slate-400'}`}>
                      %
                    </button>
                    <button onClick={() => setTipeDiskon('nominal')} className={`px-2 py-0.5 rounded-md font-bold transition-all ${tipeDiskon === 'nominal' ? 'bg-blue-600 text-white' : 'text-slate-400'}`}>
                      Rp
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    className="w-full p-2 bg-slate-900 border border-slate-700 rounded-xl text-white text-xs font-bold outline-none focus:border-emerald-500"
                    value={nilaiDiskon === 0 ? '' : nilaiDiskon}
                    onChange={(e) => setNilaiDiskon(e.target.value === '' ? 0 : Number(e.target.value))}
                    placeholder={tipeDiskon === 'persen' ? 'Cth: Diskon 15%' : 'Cth: Potongan 5000'}
                  />
                  <span className="text-xs font-semibold text-slate-400 whitespace-nowrap">{tipeDiskon === 'persen' ? '% Diskon' : 'Rupiah'}</span>
                </div>

                <div className="pt-2 border-t border-slate-700/80 space-y-1.5 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">Harga Promo / Bundling:</span>
                    <strong className="text-emerald-400 text-sm">{formatRp(simulasiPromo.hargaPromo)}</strong>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">Profit Sisa per Porsi:</span>
                    <span className={`font-bold ${simulasiPromo.isAman ? 'text-emerald-300' : 'text-red-400'}`}>
                      {formatRp(simulasiPromo.profitPromo)} {simulasiPromo.isAman ? '✅ Aman' : '❌ Rugi!'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-3 pt-1">
                <div className="bg-slate-800/90 p-4 rounded-2xl border border-slate-700 shadow-sm">
                  <div className="flex justify-between items-center text-slate-400 text-[11px] mb-1 font-medium">
                    <span>Harga Jual Toko (Offline)</span>
                    <span className="bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded text-[10px] font-bold border border-emerald-500/20">Profit: {formatRp(hitungHPP.profitBersih)}</span>
                  </div>
                  <div className="text-2xl font-black text-white tracking-tight">{formatRp(hitungHPP.hargaJualOffline)}</div>
                </div>

                <div className="bg-gradient-to-br from-blue-600 to-blue-700 p-4 rounded-2xl shadow-md border border-blue-500/50 print:bg-blue-50 print:border-blue-200">
                  <div className="flex justify-between items-center text-blue-100 text-[11px] font-medium print:text-blue-900 mb-1">
                    <span>Saran Harga Online ({komisiOjol}%)</span>
                    <span className="bg-blue-900/60 px-2 py-0.5 rounded text-[10px] print:bg-blue-200 print:text-blue-900 uppercase font-bold tracking-wider">Aman Komisi Ojol</span>
                  </div>
                  <div className="text-3xl font-black text-white tracking-tight pt-0.5 print:text-blue-700">{formatRp(hitungHPP.hargaJualOnline)}</div>
                </div>
              </div>

              <div className="print:hidden pt-1">
                <button
                  onClick={cetakLaporan}
                  className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl text-xs md:text-sm transition-all flex items-center justify-center gap-2 shadow-md active:scale-95"
                >
                  Cetak / Unduh PDF Laporan
                </button>
              </div>

              <div className="space-y-2 pt-3 border-t border-slate-800 print:hidden">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-300 font-bold">{editingId !== null ? 'Edit Nama Menu:' : 'Simpan ke Daftar Menu:'}</span>
                  {editingId !== null && (
                    <button onClick={batalEdit} className="text-amber-400 font-semibold hover:underline">
                      Batal Edit
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  placeholder="Ketik nama produk..."
                  className="w-full p-3 bg-slate-800 border border-slate-700 rounded-xl text-white text-xs md:text-sm outline-none focus:border-blue-500 font-medium placeholder:text-slate-500 shadow-xs"
                  value={namaMenu}
                  onChange={(e) => setNamaMenu(e.target.value)}
                />
                <button
                  onClick={simpanAtauPerbaruiMenu}
                  className={`w-full py-3 font-bold rounded-xl text-xs md:text-sm transition-all text-white shadow-sm ${editingId !== null ? 'bg-amber-600 hover:bg-amber-700' : 'bg-blue-600 hover:bg-blue-700'}`}
                >
                  {editingId !== null ? 'Perbarui Menu Ini' : '+ Simpan Menu Baru'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

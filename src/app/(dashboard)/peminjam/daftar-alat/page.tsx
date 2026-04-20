"use client";

import { useState, useEffect } from "react";

type Alat = {
  id: number;
  nama_alat: string;
  jumlah_tersedia: number;
  jumlah_total: number;
  kondisi: string;
  kategori: { nama_kategori: string };
  lokasi_penyimpanan: string;
  deskripsi: string;
};

export default function DaftarAlat() {
  const [alatList, setAlatList] = useState<Alat[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAlat();
  }, []);

  const fetchAlat = async () => {
    try {
      const res = await fetch("/api/alat");
      if (res.ok) setAlatList(await res.json());
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Katalog Alat Gudang</h1>

      {loading ? (
        <p>Memuat katalog...</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {alatList.map(alat => (
            <div key={alat.id} className="bg-white p-5 rounded-xl shadow border border-gray-100 hover:shadow-md transition">
                <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold text-lg text-gray-900 line-clamp-1">{alat.nama_alat}</h3>
                    <span className={`px-2 py-1 text-xs font-semibold rounded-md ${alat.jumlah_tersedia > 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}`}>
                        {alat.jumlah_tersedia > 0 ? `Sisa ${alat.jumlah_tersedia}` : 'Kosong'}
                    </span>
                </div>
                <div className="text-xs text-brand-600 font-medium mb-3 text-blue-600">{alat.kategori?.nama_kategori}</div>
                <p className="text-sm text-gray-600 line-clamp-2 min-h-[40px] mb-4">
                    {alat.deskripsi || "Tidak ada deskripsi rinci untuk alat ini."}
                </p>
                
                <div className="bg-gray-50 rounded p-3 text-xs text-gray-500 grid grid-cols-2 gap-2">
                    <div>
                        <span className="block font-medium text-gray-700">Kondisi</span>
                        <span className="capitalize">{alat.kondisi.replace('_', ' ')}</span>
                    </div>
                    <div>
                        <span className="block font-medium text-gray-700">Lokasi</span>
                        <span>{alat.lokasi_penyimpanan || '-'}</span>
                    </div>
                </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

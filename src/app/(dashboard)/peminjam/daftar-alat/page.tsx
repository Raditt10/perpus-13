"use client";

import { useState, useEffect } from "react";
import { PhotoIcon, MapPinIcon, WrenchScrewdriverIcon, ArchiveBoxIcon } from "@heroicons/react/24/outline";

type Alat = {
  id: number;
  nama_alat: string;
  jumlah_tersedia: number;
  jumlah_total: number;
  kondisi: string;
  kategori: { nama_kategori: string };
  lokasi_penyimpanan: string;
  deskripsi: string;
  foto_url: string | null;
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
    <div className="max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Katalog Alat Gudang</h1>
          <p className="text-gray-500 mt-1 text-sm font-medium">Temukan dan pinjam peralatan sekolah dengan mudah</p>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="bg-gray-100 rounded-2xl h-80 animate-pulse border border-gray-200"></div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {alatList.map(alat => (
            <div key={alat.id} className="group bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                {/* Image Section */}
                <div className="relative aspect-video overflow-hidden bg-gray-100">
                  {alat.foto_url ? (
                    <img 
                      src={alat.foto_url} 
                      alt={alat.nama_alat} 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 text-gray-300 group-hover:from-blue-50 group-hover:to-blue-100 group-hover:text-blue-200 transition-all duration-500">
                      <PhotoIcon className="w-12 h-12 mb-2" />
                      <span className="text-xs font-medium uppercase tracking-widest">No Image</span>
                    </div>
                  )}
                  
                  {/* Category Badge - Overlay */}
                  <div className="absolute top-4 left-4">
                    <span className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider bg-white/90 backdrop-blur-sm text-gray-800 rounded-full shadow-sm border border-white/20">
                      {alat.kategori?.nama_kategori}
                    </span>
                  </div>

                  {/* Availability Badge */}
                  <div className="absolute bottom-4 right-4">
                    <span className={`px-3 py-1 text-xs font-bold rounded-full shadow-lg ${alat.jumlah_tersedia > 0 ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'}`}>
                        {alat.jumlah_tersedia > 0 ? `${alat.jumlah_tersedia} Tersedia` : 'Habis Pinjam'}
                    </span>
                  </div>
                </div>

                {/* Content Section */}
                <div className="p-6">
                    <h3 className="font-bold text-xl text-gray-900 group-hover:text-blue-600 transition-colors duration-200 line-clamp-1 mb-2">
                      {alat.nama_alat}
                    </h3>
                    
                    <p className="text-sm text-gray-500 line-clamp-2 min-h-[40px] leading-relaxed">
                        {alat.deskripsi || "Tidak ada deskripsi rinci untuk alat ini. Silakan hubungi petugas gudang untuk informasi lebih lanjut."}
                    </p>
                </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

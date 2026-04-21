"use client";

import { useState, useEffect } from "react";
import { PhotoIcon } from "@heroicons/react/24/outline";

type Buku = {
  id: number;
  nama_buku: string;
  penulis: string;
  penerbit: string;
  stok_tersedia: number;
  stok_total: number;
  kategori: { nama_kategori: string };
  deskripsi: string;
  foto_url: string | null;
};

export default function DaftarBuku() {
  const [bukuList, setBukuList] = useState<Buku[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBuku();
  }, []);

  const fetchBuku = async () => {
    try {
      const res = await fetch("/api/buku");
      if (res.ok) setBukuList(await res.json());
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Katalog Buku Perpustakaan</h1>
          <p className="text-gray-500 mt-1 text-sm font-medium">Temukan dan pinjam buku perpustakaan dengan mudah</p>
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
          {bukuList.map(buku => (
            <div key={buku.id} className="group bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                {/* Image Section */}
                <div className="relative aspect-[2/3] overflow-hidden bg-gray-100">
                  {buku.foto_url ? (
                    <img 
                      src={buku.foto_url} 
                      alt={buku.nama_buku} 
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
                      {buku.kategori?.nama_kategori}
                    </span>
                  </div>

                  {/* Availability Badge */}
                  <div className="absolute bottom-4 right-4">
                    <span className={`px-3 py-1 text-xs font-bold rounded-full shadow-lg ${buku.stok_tersedia > 0 ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'}`}>
                        {buku.stok_tersedia > 0 ? `${buku.stok_tersedia} Tersedia` : 'Habis Pinjam'}
                    </span>
                  </div>
                </div>

                {/* Content Section */}
                <div className="p-6">
                    <h3 className="font-bold text-lg text-gray-900 group-hover:text-blue-600 transition-colors duration-200 line-clamp-2 mb-1">
                      {buku.nama_buku}
                    </h3>
                    
                    <p className="text-xs text-gray-600 font-medium mb-3">
                      <span className="block">Oleh: {buku.penulis}</span>
                      <span className="block">{buku.penerbit}</span>
                    </p>
                    
                    <p className="text-sm text-gray-500 line-clamp-2 min-h-[40px] leading-relaxed">
                        {buku.deskripsi || "Tidak ada deskripsi rinci untuk buku ini. Silakan hubungi admin perpustakaan untuk informasi lebih lanjut."}
                    </p>
                </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

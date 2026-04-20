"use client";

import { useState, useEffect } from "react";
import { format } from "date-fns";
import { id } from "date-fns/locale";

type Peminjaman = {
  id: number;
  alat: { nama_alat: string };
  pengguna: { nama_lengkap: string; email: string };
  jumlah_pinjam: number;
  tanggal_pinjam: string;
  tanggal_kembali_rencana: string;
  tanggal_kembali_aktual: string;
  status: string;
  denda: number;
};

export default function PantauPengembalianPetugas() {
  const [data, setData] = useState<Peminjaman[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const res = await fetch("/api/peminjaman");
      if (res.ok) setData(await res.json());
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "dipinjam": return "bg-indigo-100 text-indigo-800";
      case "dikembalikan": return "bg-green-100 text-green-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const relevantData = data.filter(d => d.status === 'dipinjam' || d.status === 'dikembalikan');

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Pantau Status Alat (Dipinjam / Kembali)</h1>

      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-6">Memuat data...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Peminjam</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Barang</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Deadline Pengembalian</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Dikembalikan Pada</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Denda Sistem</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {relevantData.map((row) => (
                  <tr key={row.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                        <div className="font-medium text-gray-900">{row.pengguna?.nama_lengkap}</div>
                        <div className="text-sm text-gray-500">{row.pengguna?.email}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                        <div className="font-medium text-gray-900">{row.alat?.nama_alat}</div>
                        <div className="text-sm text-gray-500">Jumlah: x{row.jumlah_pinjam}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap font-medium text-red-600">
                      {format(new Date(row.tanggal_kembali_rencana), "dd MMMM yyyy", { locale: id })}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-500">
                      {row.tanggal_kembali_aktual 
                        ? format(new Date(row.tanggal_kembali_aktual), "dd MMMM yyyy", { locale: id }) 
                        : "Masih dipinjam"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-700">
                       Rp {row.denda.toLocaleString('id-ID')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap capitalize">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(row.status)}`}>
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))}
                {relevantData.length === 0 && (
                  <tr><td colSpan={6} className="px-6 py-4 text-center text-gray-500">Tidak ada data alat yang sedang dipinjam.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

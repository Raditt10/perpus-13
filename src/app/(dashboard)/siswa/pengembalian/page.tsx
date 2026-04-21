"use client";

import { useState, useEffect } from "react";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import { useAlert } from "@/hooks/useAlert";

type Pembangunan = {
  id: number;
  buku: { nama_buku: string };
  jumlah_pinjam: number;
  tanggal_pinjam: string;
  tanggal_kembali_rencana: string;
  status: string;
  denda: number;
};

export default function PengembalianPeminjam() {
  const { success, error: alertError } = useAlert();
  const [data, setData] = useState<Pembangunan[]>([]);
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

  const handleReturn = async (pembId: number) => {
    if(!confirm("Anda yakin ingin mengembalikan buku ini sekarang?")) return;

    try {
        const res = await fetch(`/api/pengembalian/${pembId}`, { method: 'POST' });
        if(res.ok) {
            success('Pengembalian berhasil diproses. Denda otomatis tercatat jika terlambat.');
            fetchData();
        } else {
            const err = await res.json();
            alertError("Gagal: " + err.error);
        }
    } catch(err) {
        alertError("Server Error");
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "menunggu": return "bg-yellow-100 text-yellow-800";
      case "disetujui": return "bg-blue-100 text-blue-800";
      case "dipinjam": return "bg-indigo-100 text-indigo-800";
      case "dikembalikan": return "bg-green-100 text-green-800";
      case "ditolak": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Status Peminjaman & Pengembalian Saya</h1>

      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-6">Memuat data...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Buku</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Jml</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tgl Pinjam</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Deadline</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Denda</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Aksi</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {data.map((row) => (
                  <tr key={row.id}>
                    <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">{row.buku?.nama_buku}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{row.jumlah_pinjam}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{format(new Date(row.tanggal_pinjam), "dd MMM yyyy", { locale: id })}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-red-600 font-medium">{format(new Date(row.tanggal_kembali_rencana), "dd MMM yyyy", { locale: id })}</td>
                    <td className="px-6 py-4 whitespace-nowrap capitalize">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(row.status)}`}>
                        {row.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-500">
                        Rp {row.denda.toLocaleString('id-ID')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      {row.status === "dipinjam" && (
                        <button onClick={() => handleReturn(row.id)} className="text-emerald-600 hover:text-emerald-900 font-bold bg-emerald-50 px-3 py-1 rounded">
                            Kembalikan Sekarang
                        </button>
                      )}
                      {row.status !== "dipinjam" && "-"}
                    </td>
                  </tr>
                ))}
                {data.length === 0 && (
                  <tr><td colSpan={7} className="px-6 py-4 text-center text-gray-500">Anda belum pernah melakukan peminjaman.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

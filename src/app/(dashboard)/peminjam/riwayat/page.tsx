"use client";

import { useState, useEffect } from "react";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import { useAlert } from "@/hooks/useAlert";

type Peminjaman = {
  id: number;
  buku: { nama_buku: string };
  jumlah_pinjam: number;
  tanggal_pinjam: string;
  tanggal_kembali_rencana: string;
  status: string;
  denda: number;
};

export default function RiwayatPeminjamPeminjam() {
  const [data, setData] = useState<Peminjaman[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>("");
  const { error: showError } = useAlert();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/peminjaman");
      if (res.ok) {
        const allData = await res.json();
        // Ambil hanya 5 data terbaru
        setData(allData.slice(0, 5));
      }
    } catch (err) {
      showError("Gagal memuat riwayat peminjaman");
    } finally {
      setLoading(false);
    }
  };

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

  // Filter data berdasarkan status yang dipilih
  const filteredData = statusFilter 
    ? data.filter(item => item.status === statusFilter)
    : data;

  const statusOptions = [
    { value: "", label: "Semua Status" },
    { value: "menunggu", label: "Menunggu Persetujuan" },
    { value: "disetujui", label: "Disetujui" },
    { value: "dipinjam", label: "Sedang Dipinjam" },
    { value: "dikembalikan", label: "Sudah Dikembalikan" },
    { value: "ditolak", label: "Ditolak" },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Riwayat Peminjaman Saya</h1>

      {/* Filter Section */}
      <div className="bg-white p-4 rounded-lg shadow-sm mb-6 border border-gray-100">
        <label className="block text-sm font-medium text-gray-700 mb-2">Filter Status</label>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-full md:w-64 rounded-md border-gray-300 shadow-sm p-2 border focus:ring-blue-500 focus:border-blue-500"
        >
          {statusOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {/* Data Section */}
      <div className="bg-white rounded-lg shadow-sm overflow-hidden border border-gray-100">
        {loading ? (
          <div className="p-6 text-center text-gray-500">Memuat data...</div>
        ) : filteredData.length === 0 ? (
          <div className="p-6 text-center text-gray-500">
            {statusFilter 
              ? `Tidak ada riwayat peminjaman dengan status "${statusFilter}"`
              : "Anda belum memiliki riwayat peminjaman"}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">No</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Barang</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Jumlah</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tgl Pinjam</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Deadline</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Denda</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredData.map((row, idx) => (
                  <tr key={row.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {idx + 1}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">
                      {row.buku?.nama_buku}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                      {row.jumlah_pinjam}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {format(new Date(row.tanggal_pinjam), "dd MMM yyyy", { locale: id })}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {format(new Date(row.tanggal_kembali_rencana), "dd MMM yyyy", { locale: id })}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-700">
                      Rp {row.denda.toLocaleString('id-ID')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full capitalize ${getStatusColor(row.status)}`}>
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Info Footer */}
      {data.length > 0 && (
        <div className="mt-4 text-sm text-gray-600 text-center">
          Menampilkan {filteredData.length} dari {data.length} riwayat terbaru
        </div>
      )}
    </div>
  );
}

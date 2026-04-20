"use client";

import { useState, useEffect } from "react";
import { format } from "date-fns";
import { id } from "date-fns/locale";

type Peminjaman = {
  id: number;
  alat: { nama_alat: string };
  pengguna: { nama_lengkap: string };
  jumlah_pinjam: number;
  tanggal_kembali_rencana: string;
  status: string;
};

export default function PersetujuanPetugas() {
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

  const handleApprove = async (pembId: number) => {
    if(!confirm("Setujui peminjaman ini? Pastikan stok ada di gudang.")) return;
    try {
        // Panggil SP Approval
        const res = await fetch(`/api/peminjaman/${pembId}/setujui`, { method: 'POST' });
        if(res.ok) {
            alert('Berhasil Disetujui! Status menjadi DIPINJAM.');
            fetchData();
        } else {
            const err = await res.json();
            alert("Gagal: " + err.error);
        }
    } catch(err) {
        alert("Server Error");
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Persetujuan Penarikan Alat</h1>

      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-6">Memuat data...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Peminjam</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Barang</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Jml</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Deadline</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Aksi</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {data.filter(d => d.status === 'menunggu').map((row) => (
                  <tr key={row.id}>
                    <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">{row.pengguna?.nama_lengkap}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{row.alat?.nama_alat}</td>
                    <td className="px-6 py-4 whitespace-nowrap font-bold text-blue-600">{row.jumlah_pinjam}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{format(new Date(row.tanggal_kembali_rencana), "dd MMM yyyy", { locale: id })}</td>
                    <td className="px-6 py-4 whitespace-nowrap capitalize">
                      <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">
                        {row.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button onClick={() => handleApprove(row.id)} className="text-white bg-blue-600 hover:bg-blue-700 px-3 py-1 rounded">
                            Setujui
                        </button>
                    </td>
                  </tr>
                ))}
                {data.filter(d => d.status === 'menunggu').length === 0 && (
                  <tr><td colSpan={6} className="px-6 py-4 text-center text-gray-500">Tidak ada pengajuan yang menunggu persetujuan.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

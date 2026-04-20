"use client";

import { useState, useEffect } from "react";
import { format } from "date-fns";
import { id } from "date-fns/locale";

type LogAktivitas = {
  id: number;
  pengguna: { nama_lengkap: string; peran: string };
  aksi: string;
  tabel_terkait: string;
  data_id: number;
  keterangan: string;
  dibuat_pada: string;
};

export default function LogAktivitasAdmin() {
  const [data, setData] = useState<LogAktivitas[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const res = await fetch("/api/log-aktivitas");
      if (res.ok) setData(await res.json());
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Log Aktivitas Sistem</h1>
      <p className="mb-4 text-gray-600">Catatan otomatis riwayat aksi yang terjadi di database (Trigger dari PostgreSQL).</p>

      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-6 text-center text-gray-500">Memuat log...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Waktu</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Pelaku</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Aksi</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Keterangan</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {data.map((row) => (
                  <tr key={row.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {format(new Date(row.dibuat_pada), "dd MMM yyyy HH:mm:ss", { locale: id })}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{row.pengguna?.nama_lengkap || "Sistem"}</div>
                        <div className="text-xs text-gray-500 capitalize">{row.pengguna?.peran}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                            {row.aksi}
                        </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                        {row.keterangan} <br />
                        <span className="text-xs text-gray-400">Target Tabel: {row.tabel_terkait} (ID: {row.data_id})</span>
                    </td>
                  </tr>
                ))}
                {data.length === 0 && (
                  <tr><td colSpan={4} className="px-6 py-4 text-center text-gray-500">Belum ada log aktivitas.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

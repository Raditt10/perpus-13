"use client";

import { useState, useEffect } from "react";
import { format } from "date-fns";
import { id } from "date-fns/locale";

type LogAktivitasItem = {
  id: number;
  waktu: string;
  pelaku: string;
  aksi: string;
  tabel_terkait: string | null;
  data_id: number | null;
  keterangan: string | null;
};

type ApiResponse = {
  data: LogAktivitasItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

const AKSI_OPTIONS = [
  "PENGAJUAN PINJAM",
  "PERUBAHAN STATUS",
  "PENGEMBALIAN",
  "CREATE",
  "UPDATE",
  "DELETE",
];

export default function LogAktivitasAdmin() {
  const [logs, setLogs] = useState<LogAktivitasItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [filterAksi, setFilterAksi] = useState("");
  const [filterTabel, setFilterTabel] = useState("");
  const [searchKeterangan, setSearchKeterangan] = useState("");

  useEffect(() => {
    fetchData();
  }, [page, limit, filterAksi, filterTabel]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        aksi: filterAksi,
        tabel: filterTabel,
      });

      const res = await fetch(`/api/log-aktivitas?${params}`);
      if (res.ok) {
        const result: ApiResponse = await res.json();
        setLogs(result.data);
        setTotal(result.total);
        setTotalPages(result.totalPages);
      }
    } catch (error) {
      console.error("Error fetching logs:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleResetFilters = () => {
    setFilterAksi("");
    setFilterTabel("");
    setSearchKeterangan("");
    setPage(1);
  };

  const filteredLogs = logs.filter(log => 
    searchKeterangan === "" || log.keterangan?.toLowerCase().includes(searchKeterangan.toLowerCase())
  );

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Log Aktivitas Sistem</h1>
      <p className="mb-4 text-gray-600">
        Catatan otomatis riwayat aksi yang terjadi di database (Dipicu otomatis oleh PostgreSQL Trigger).
      </p>

      {/* Filter Section */}
      <div className="bg-white rounded-lg shadow-sm p-4 mb-6 border border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Filter Aksi</label>
            <select
              value={filterAksi}
              onChange={(e) => {
                setFilterAksi(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            >
              <option value="">Semua Aksi</option>
              {AKSI_OPTIONS.map((aksi) => (
                <option key={aksi} value={aksi}>
                  {aksi}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Filter Tabel</label>
            <input
              type="text"
              placeholder="pengguna, buku, peminjaman..."
              value={filterTabel}
              onChange={(e) => {
                setFilterTabel(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Cari Keterangan</label>
            <input
              type="text"
              placeholder="Cari keterangan..."
              value={searchKeterangan}
              onChange={(e) => setSearchKeterangan(e.target.value)}
              className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div className="flex items-end">
            <button
              onClick={handleResetFilters}
              className="w-full bg-gray-600 text-white px-4 py-2 rounded-md hover:bg-gray-700 transition font-medium text-sm"
            >
              Reset Filter
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="mt-4 pt-4 border-t border-gray-200">
          <p className="text-sm text-gray-600">
            Total: <span className="font-bold text-gray-900">{total}</span> log aktivitas
          </p>
        </div>
      </div>

      {/* Table Section */}
      <div className="bg-white rounded-lg shadow-sm overflow-hidden border border-gray-200">
        {loading ? (
          <div className="p-8 text-center">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-blue-600"></div>
            <p className="mt-2 text-gray-500">Memuat log aktivitas...</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Waktu
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Pelaku
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Aksi
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Tabel
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                      Keterangan
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredLogs.length > 0 ? (
                    filteredLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-gray-50 transition">
                        <td className="px-6 py-4 whitespace-nowrap text-xs text-gray-600">
                          {format(new Date(log.waktu), "dd MMM yyyy HH:mm:ss", { locale: id })}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-semibold text-gray-900">{log.pelaku.split("(")[0].trim()}</div>
                          <div className="text-xs text-gray-500 capitalize">{log.pelaku.match(/\((\w+)\)/)?.[1] || "-"}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                            {log.aksi}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 font-medium">
                          {log.tabel_terkait || "-"}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-700 max-w-xs">
                          <div>{log.keterangan}</div>
                          {log.data_id && (
                            <div className="text-xs text-gray-400 mt-1">ID: {log.data_id}</div>
                          )}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                        Tidak ada log aktivitas dengan filter yang dipilih.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex items-center justify-between">
                <div className="text-sm text-gray-600">
                  Halaman <span className="font-bold">{page}</span> dari <span className="font-bold">{totalPages}</span>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setPage(Math.max(1, page - 1))}
                    disabled={page === 1}
                    className="px-3 py-1 rounded border border-gray-300 text-sm hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition"
                  >
                    ← Sebelumnya
                  </button>

                  {/* Page numbers */}
                  <div className="flex space-x-1">
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      const pageNum = i + 1;
                      return (
                        <button
                          key={pageNum}
                          onClick={() => setPage(pageNum)}
                          className={`px-3 py-1 rounded text-sm transition ${
                            page === pageNum
                              ? "bg-blue-600 text-white"
                              : "border border-gray-300 hover:bg-gray-100"
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    onClick={() => setPage(Math.min(totalPages, page + 1))}
                    disabled={page === totalPages}
                    className="px-3 py-1 rounded border border-gray-300 text-sm hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition"
                  >
                    Selanjutnya →
                  </button>
                </div>

                <select
                  value={limit}
                  onChange={(e) => {
                    setLimit(parseInt(e.target.value));
                    setPage(1);
                  }}
                  className="px-2 py-1 rounded border border-gray-300 text-sm"
                >
                  <option value="5">5 per hal</option>
                  <option value="10">10 per hal</option>
                  <option value="20">20 per hal</option>
                  <option value="50">50 per hal</option>
                </select>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

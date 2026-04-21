"use client";

import { useState, useEffect } from "react";
import { format } from "date-fns";
import { id } from "date-fns/locale";

type LaporanRiwayat = {
  id: number;
  buku: { nama_buku: string };
  pengguna: { nama_lengkap: string };
  jumlah_pinjam: number;
  tanggal_pinjam: string;
  tanggal_kembali_aktual: string | null;
  status: string;
  denda: number;
};

export default function CetakLaporan() {
  const [data, setData] = useState<LaporanRiwayat[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("all");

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

  const currentData = data.filter(d => filterStatus === "all" ? true : d.status === filterStatus);
  const totalDenda = currentData.reduce((acc, curr) => acc + curr.denda, 0);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div>
      {/* Tampilan Kontrol (Disembunyikan saat di-print) */}
      <div className="print:hidden mb-6 flex flex-col md:flex-row justify-between items-start md:items-center space-y-4 md:space-y-0">
        <div>
           <h1 className="text-2xl font-bold">Laporan Pengembalian & Denda</h1>
           <p className="text-gray-500 text-sm mt-1">Cetak rekapitulasi data peminjaman alat Gudang 13.</p>
        </div>
        <div className="flex space-x-2">
            <select 
                value={filterStatus} 
                onChange={e => setFilterStatus(e.target.value)} 
                className="rounded-md border-gray-300 shadow-sm p-2 border focus:ring-blue-500 focus:border-blue-500"
            >
                <option value="all">Semua Status</option>
                <option value="dipinjam">Hanya Dipinjam</option>
                <option value="dikembalikan">Sudah Dikembalikan</option>
            </select>
            <button 
                onClick={handlePrint}
                className="bg-gray-800 text-white px-4 py-2 rounded-md shadow flex items-center hover:bg-gray-700 transition"
            >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"></path></svg>
                Cetak Laporan
            </button>
        </div>
      </div>

      {/* Lembar Laporan Cetak */}
      <div className="bg-white p-8 rounded-lg shadow-sm w-full print:shadow-none print:p-0">
         <div className="text-center mb-8 border-b-2 border-gray-800 pb-4">
             <h2 className="text-2xl font-bold uppercase tracking-wider">Laporan Peminjaman Alat</h2>
             <p className="text-lg font-semibold">Gudang 13 Sekolah</p>
             <p className="text-sm text-gray-500 mt-2">Dicetak pada: {format(new Date(), "dd MMMM yyyy HH:mm", { locale: id })}</p>
         </div>

         {loading ? (
             <p className="print:hidden">Mempersiapkan dokumen...</p>
         ) : (
             <>
                <table className="w-full text-left border-collapse mt-4">
                    <thead>
                        <tr className="bg-gray-100 print:bg-gray-200">
                            <th className="border border-gray-300 px-4 py-2 text-sm">ID</th>
                            <th className="border border-gray-300 px-4 py-2 text-sm">Nama Peminjam</th>
                            <th className="border border-gray-300 px-4 py-2 text-sm">Nama Alat (Jml)</th>
                            <th className="border border-gray-300 px-4 py-2 text-sm">Tgl Masuk/Ambil</th>
                            <th className="border border-gray-300 px-4 py-2 text-sm">Status</th>
                            <th className="border border-gray-300 px-4 py-2 text-sm text-right">Denda</th>
                        </tr>
                    </thead>
                    <tbody>
                        {currentData.map((row) => (
                            <tr key={row.id}>
                                <td className="border border-gray-300 px-4 py-2 text-sm">{row.id}</td>
                                <td className="border border-gray-300 px-4 py-2 text-sm font-medium">{row.pengguna?.nama_lengkap}</td>
                                <td className="border border-gray-300 px-4 py-2 text-sm">{row.buku?.nama_buku} <span className="font-bold text-xs">(x{row.jumlah_pinjam})</span></td>
                                <td className="border border-gray-300 px-4 py-2 text-sm">
                                    {row.tanggal_kembali_aktual ? format(new Date(row.tanggal_kembali_aktual), "dd/MM/yyyy") : format(new Date(row.tanggal_pinjam), "dd/MM/yyyy")}
                                </td>
                                <td className="border border-gray-300 px-4 py-2 text-sm capitalize">{row.status}</td>
                                <td className="border border-gray-300 px-4 py-2 text-sm text-right font-medium text-gray-700">Rp {row.denda.toLocaleString('id-ID')}</td>
                            </tr>
                        ))}
                        {currentData.length === 0 && (
                            <tr><td colSpan={6} className="border border-gray-300 px-4 py-4 text-center">Tidak ada data untuk rentang/kriteria terpilih.</td></tr>
                        )}
                        {currentData.length > 0 && (
                            <tr className="bg-gray-50 print:bg-gray-100 font-bold">
                                <td colSpan={5} className="border border-gray-300 px-4 py-3 text-right">Total Pemasukan Denda Keterlambatan: </td>
                                <td className="border border-gray-300 px-4 py-3 text-right text-red-600">Rp {totalDenda.toLocaleString('id-ID')}</td>
                            </tr>
                        )}
                    </tbody>
                </table>
                <div className="mt-16 flex justify-end print:block print:w-full">
                    <div className="w-48 text-center print:float-right">
                        <p className="mb-16">Petugas Gudang,</p>
                        <p className="border-b border-gray-400 font-medium">(_______________________)</p>
                    </div>
                </div>
             </>
         )}
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        @media print {
            body { background: white; }
            @page { margin: 1.5cm; }
        }
      `}} />
    </div>
  );
}

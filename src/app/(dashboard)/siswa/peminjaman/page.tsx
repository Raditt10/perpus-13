"use client";

import { useState, useEffect } from "react";
import { useAlert } from "@/hooks/useAlert";

type Buku = {
  id: number;
  nama_buku: string;
  penulis: string;
  penerbit: string;
  stok_tersedia: number;
  stok_total: number;
};

export default function AjukanPeminjaman() {
  const { success: alertSuccess, error: alertError } = useAlert();
  const [bukuList, setBukuList] = useState<Buku[]>([]);
  const [loading, setLoading] = useState(true);
 
  const [bukuId, setBukuId] = useState("");
  const [jumlahPinjam, setJumlahPinjam] = useState("1");
  const [tanggalKembali, setTanggalKembali] = useState("");
  const [catatan, setCatatan] = useState("");

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const res = await fetch("/api/buku");
      if (res.ok) setBukuList(await res.json());
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const jumlah = parseInt(jumlahPinjam) || 1;
    
    try {
      const res = await fetch("/api/peminjaman", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          buku_id: parseInt(bukuId),
          jumlah_pinjam: jumlah,
          tanggal_kembali_rencana: tanggalKembali,
          catatan
        }),
      });

      const data = await res.json();
      if (res.ok) {
        alertSuccess("Peminjaman berhasil diajukan dan menunggu persetujuan Petugas.");
        setBukuId(""); setJumlahPinjam("1"); setTanggalKembali(""); setCatatan("");
        fetchData(); // Refresh stock list
      } else {
        alertError(data.error || "Gagal mengajukan peminjaman.");
      }
    } catch (err) {
      alertError("Terjadi kesalahan sistem.");
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Pengajuan Peminjaman Buku Baru</h1>

      <div className="bg-white p-6 rounded-lg shadow-sm">
        <form onSubmit={handleSubmit} className="space-y-4 max-w-xl">
          <div>
            <label className="block text-sm font-medium text-gray-700">Pilih Buku (Hanya Tersedia)</label>
            <select required value={bukuId} onChange={e => setBukuId(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 p-2 shadow-sm focus:border-blue-500 focus:ring-blue-500 border">
              <option value="">Pilih Buku</option>
              {bukuList.filter(b => b.stok_tersedia > 0).map(buku => (
                <option key={buku.id} value={buku.id}>
                  {buku.nama_buku} - {buku.penulis} (Sisa: {buku.stok_tersedia})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Jumlah Pinjam</label>
            <input type="number" min="1" required value={jumlahPinjam} onChange={e => setJumlahPinjam(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 p-2 shadow-sm focus:border-blue-500 focus:ring-blue-500 border" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Rencana Tanggal Pengembalian</label>
            <input type="date" required min={new Date().toISOString().split('T')[0]} value={tanggalKembali} onChange={e => setTanggalKembali(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 p-2 shadow-sm focus:border-blue-500 border" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Catatan Khusus (Tujuan / Keperluan)</label>
            <textarea value={catatan} onChange={e => setCatatan(e.target.value)} rows={3} className="mt-1 block w-full rounded-md border-gray-300 p-2 shadow-sm focus:border-blue-500 border placeholder-gray-400" placeholder="Contoh: Untuk membaca untuk tugas sekolah..."></textarea>
          </div>

          <button type="submit" className="w-full bg-blue-600 text-white font-medium px-4 py-2 rounded-md hover:bg-blue-700 transition">
            Ajukan Peminjaman
          </button>
        </form>
      </div>
    </div>
  );
}

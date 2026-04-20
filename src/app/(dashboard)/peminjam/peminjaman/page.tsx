"use client";

import { useState, useEffect } from "react";

type Alat = {
  id: number;
  nama_alat: string;
  jumlah_tersedia: number;
  jumlah_total: number;
  kondisi: string;
};

export default function AjukanPeminjaman() {
  const [alatList, setAlatList] = useState<Alat[]>([]);
  const [loading, setLoading] = useState(true);

  const [alatId, setAlatId] = useState("");
  const [jumlahPinjam, setJumlahPinjam] = useState("1");
  const [tanggalKembali, setTanggalKembali] = useState("");
  const [catatan, setCatatan] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(""); setSuccess("");
    
    const jumlah = parseInt(jumlahPinjam) || 1;
    
    try {
      const res = await fetch("/api/peminjaman", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          alat_id: parseInt(alatId),
          jumlah_pinjam: jumlah,
          tanggal_kembali_rencana: tanggalKembali,
          catatan
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setSuccess("Peminjaman berhasil diajukan dan menunggu persetujuan Petugas.");
        setAlatId(""); setJumlahPinjam("1"); setTanggalKembali(""); setCatatan("");
        fetchAlat(); // Refresh stock
      } else {
        setError(data.error || "Gagal mengajukan peminjaman.");
      }
    } catch (err) {
      setError("Terjadi kesalahan sistem.");
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Penarikan / Pengajuan Alat Baru</h1>

      {success && <div className="mb-4 bg-green-50 text-green-700 p-4 rounded-md">{success}</div>}
      {error && <div className="mb-4 bg-red-50 text-red-700 p-4 rounded-md">{error}</div>}

      <div className="bg-white p-6 rounded-lg shadow-sm">
        <form onSubmit={handleSubmit} className="space-y-4 max-w-xl">
          <div>
            <label className="block text-sm font-medium text-gray-700">Pilih Alat (Hanya Tersedia)</label>
            <select required value={alatId} onChange={e => setAlatId(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 p-2 shadow-sm focus:border-blue-500 focus:ring-blue-500 border">
              <option value="">-- Silakan Pilih --</option>
              {alatList.filter(a => a.jumlah_tersedia > 0).map(alat => (
                <option key={alat.id} value={alat.id}>
                  {alat.nama_alat} (Sisa: {alat.jumlah_tersedia} | Kondisi: {alat.kondisi.replace('_', ' ')})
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
            <textarea value={catatan} onChange={e => setCatatan(e.target.value)} rows={3} className="mt-1 block w-full rounded-md border-gray-300 p-2 shadow-sm focus:border-blue-500 border placeholder-gray-400" placeholder="Contoh: Untuk kelas X RPL 1 praktik perakitan..."></textarea>
          </div>

          <button type="submit" className="w-full bg-blue-600 text-white font-medium px-4 py-2 rounded-md hover:bg-blue-700 transition">
            Ajukan Peminjaman
          </button>
        </form>
      </div>
    </div>
  );
}

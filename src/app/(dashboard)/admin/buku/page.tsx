"use client";

import { useState, useEffect } from "react";
import { PencilSquareIcon, TrashIcon } from "@heroicons/react/24/outline";
import { useAlert } from "@/hooks/useAlert";
import DeleteConfirmation from "@/components/DeleteConfirmation";
import Image from "next/image";

type Kategori = {
  id: number;
  nama_kategori: string;
};

type Buku = {
  id: number;
  nama_buku: string;
  penulis: string;
  penerbit: string;
  isbn?: string;
  tahun_terbit: number;
  stok_total: number;
  stok_tersedia: number;
  jumlah_halaman?: number;
  kondisi: string;
  deskripsi: string;
  foto_url?: string | null;
  kategori: Kategori;
  kategori_id: number;
};

export default function BukuPage() {
  const [bukuList, setBukuList] = useState<Buku[]>([]);
  const [kategoriList, setKategoriList] = useState<Kategori[]>([]);
  const [loading, setLoading] = useState(true);
  const { success, error: showError } = useAlert();

  // Form states
  const [editId, setEditId] = useState<number | null>(null);
  const [namaBuku, setNamaBuku] = useState("");
  const [penulis, setPenulis] = useState("");
  const [penerbit, setPenerbit] = useState("");
  const [isbn, setIsbn] = useState("");
  const [tahunTerbit, setTahunTerbit] = useState<number | string>(new Date().getFullYear());
  const [kategoriId, setKategoriId] = useState("");
  const [stokTotal, setStokTotal] = useState<number | string>(1);
  const [jumlahHalaman, setJumlahHalaman] = useState<number | string>("");
  const [deskripsi, setDeskripsi] = useState("");
  
  // Delete confirmation states
  const [deleteConfirm, setDeleteConfirm] = useState<{ id: number; name: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  
  // Image upload states
  const [fotoFile, setFotoFile] = useState<File | null>(null);
  const [fotoPreview, setFotoPreview] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
    fetchKategori();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/buku");
      if (res.ok) setBukuList(await res.json());
    } finally {
      setLoading(false);
    }
  };

  const fetchKategori = async () => {
    try {
      const res = await fetch("/api/kategori");
      if (res.ok) setKategoriList(await res.json());
    } catch (error) {}
  };

  const handleEditClick = (buku: Buku) => {
    setEditId(buku.id);
    setNamaBuku(buku.nama_buku);
    setPenulis(buku.penulis);
    setPenerbit(buku.penerbit);
    setIsbn(buku.isbn || "");
    setTahunTerbit(buku.tahun_terbit);
    setKategoriId(buku.kategori_id.toString());
    setStokTotal(buku.stok_total);
    setJumlahHalaman(buku.jumlah_halaman || "");
    setDeskripsi(buku.deskripsi || "");
    setFotoFile(null);
    setFotoPreview(buku.foto_url || null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelEdit = () => {
    setEditId(null);
    setNamaBuku("");
    setPenulis("");
    setPenerbit("");
    setIsbn("");
    setTahunTerbit(new Date().getFullYear());
    setKategoriId("");
    setStokTotal(1);
    setJumlahHalaman("");
    setDeskripsi("");
    setFotoFile(null);
    setFotoPreview(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const method = editId ? "PUT" : "POST";
      const url = editId ? `/api/buku/${editId}` : "/api/buku";

      const formData = new FormData();
      formData.append("nama_buku", namaBuku);
      formData.append("penulis", penulis);
      formData.append("penerbit", penerbit);
      formData.append("isbn", isbn);
      formData.append("tahun_terbit", String(tahunTerbit));
      formData.append("kategori_id", kategoriId);
      formData.append("stok_total", String(stokTotal));
      formData.append("jumlah_halaman", String(jumlahHalaman));
      formData.append("deskripsi", deskripsi);
      if (fotoFile) {
        formData.append("foto", fotoFile);
      }

      const res = await fetch(url, {
        method,
        body: formData,
      });

      if (res.ok) {
        const message = editId ? "Buku berhasil diperbarui!" : "Buku berhasil ditambahkan!";
        success(message, 3000);
        cancelEdit();
        fetchData();
      } else {
        const data = await res.json();
        showError(data.error || "Gagal menyimpan buku");
      }
    } catch (error) {
      showError("Terjadi kesalahan saat menyimpan buku");
    }
  };

  const handleDeleteClick = (buku: Buku) => {
    setDeleteConfirm({ id: buku.id, name: buku.nama_buku });
  };

  const handleDeleteConfirm = async () => {
    if (!deleteConfirm) return;
    
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/buku/${deleteConfirm.id}`, { method: "DELETE" });
      if (res.ok) {
        success("Buku berhasil dihapus!", 3000);
        setDeleteConfirm(null);
        fetchData();
      } else {
        const data = await res.json();
        showError(data.error || "Gagal menghapus buku");
      }
    } catch (error) {
      showError("Terjadi kesalahan saat menghapus buku");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteConfirm(null);
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Kelola Buku Perpustakaan</h1>

      <div className="bg-white p-6 rounded-lg shadow-sm mb-8 relative border border-gray-100">
        {editId && <div className="absolute top-0 left-0 w-full h-1 bg-yellow-400 rounded-t-lg"></div>}
        <h2 className="text-lg font-semibold mb-4">{editId ? "Ubah Data Buku" : "Tambah Buku Baru"}</h2>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Nama Buku <span className="text-red-600">*</span></label>
            <input type="text" required value={namaBuku} onChange={e => setNamaBuku(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border focus:ring-blue-500 focus:border-blue-500" placeholder="Judul buku" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Penulis <span className="text-red-600">*</span></label>
            <input type="text" required value={penulis} onChange={e => setPenulis(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border focus:ring-blue-500 focus:border-blue-500" placeholder="Nama penulis" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Penerbit <span className="text-red-600">*</span></label>
            <input type="text" required value={penerbit} onChange={e => setPenerbit(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border focus:ring-blue-500 focus:border-blue-500" placeholder="Nama penerbit" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">ISBN</label>
            <input type="text" value={isbn} onChange={e => setIsbn(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border focus:ring-blue-500 focus:border-blue-500" placeholder="ISBN (opsional)" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Tahun Terbit <span className="text-red-600">*</span></label>
            <input type="number" min="1900" max={new Date().getFullYear()} required value={tahunTerbit} onChange={e => setTahunTerbit(e.target.value === "" ? "" : parseInt(e.target.value))} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border focus:ring-blue-500 focus:border-blue-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Kategori <span className="text-red-600">*</span></label>
            <select required value={kategoriId} onChange={e => setKategoriId(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border focus:ring-blue-500 focus:border-blue-500">
              <option value="">Pilih Kategori...</option>
              {kategoriList.map(k => (
                <option key={k.id} value={k.id}>{k.nama_kategori}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Stok Total <span className="text-red-600">*</span></label>
            <input type="number" min="1" required value={stokTotal} onChange={e => setStokTotal(e.target.value === "" ? "" : parseInt(e.target.value))} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border focus:ring-blue-500 focus:border-blue-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Jumlah Halaman</label>
            <input type="number" min="1" value={jumlahHalaman} onChange={e => setJumlahHalaman(e.target.value === "" ? "" : parseInt(e.target.value))} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border focus:ring-blue-500 focus:border-blue-500" placeholder="Jumlah halaman (opsional)" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700">Deskripsi</label>
            <textarea value={deskripsi} onChange={e => setDeskripsi(e.target.value)} rows={3} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border focus:ring-blue-500 focus:border-blue-500" placeholder="Deskripsi atau sinopsis buku (opsional)" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700">Upload Foto Buku</label>
            <input type="file" accept="image/*" onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                setFotoFile(file);
                const reader = new FileReader();
                reader.onloadend = () => {
                  setFotoPreview(reader.result as string);
                };
                reader.readAsDataURL(file);
              }
            }} className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
            {fotoPreview && (
              <div className="mt-3 relative w-32 h-48 rounded-lg overflow-hidden border border-gray-300 bg-gray-50">
                <img src={fotoPreview} alt="Preview" className="w-full h-full object-cover" />
              </div>
            )}
          </div>
          <div className="md:col-span-2 flex space-x-3 mt-2">
            <button type="submit" className={`px-4 py-2 rounded-md text-white font-medium ${editId ? 'bg-yellow-500 hover:bg-yellow-600' : 'bg-blue-600 hover:bg-blue-700'}`}>
                {editId ? "Perbarui Data Buku" : "Simpan Buku Baru"}
            </button>
            {editId && (
                <button type="button" onClick={cancelEdit} className="px-4 py-2 rounded-md bg-gray-100 text-gray-700 hover:bg-gray-200">Batal</button>
            )}
          </div>
        </form>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
        <h2 className="text-lg font-semibold mb-4">Daftar Buku</h2>
        {loading ? (
          <p>Memuat data...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Foto</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nama Buku</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Penulis</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Penerbit</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Kategori</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tersedia/Total</th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Aksi</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {bukuList.map((buku) => (
                  <tr key={buku.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      {buku.foto_url ? (
                        <div className="relative w-10 h-16 rounded-lg overflow-hidden bg-gray-100">
                          <img src={buku.foto_url} alt={buku.nama_buku} className="w-full h-full object-cover" />
                        </div>
                      ) : (
                        <div className="w-10 h-16 rounded-lg bg-gray-200 flex items-center justify-center text-gray-400 text-xs">-</div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap font-medium">{buku.nama_buku}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">{buku.penulis}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">{buku.penerbit}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">{buku.kategori?.nama_kategori}</td>
                    <td className="px-6 py-4 whitespace-nowrap font-medium text-blue-600">
                      {buku.stok_tersedia} / {buku.stok_total}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center space-x-2">
                        <button onClick={() => handleEditClick(buku)} className="text-blue-600 hover:text-blue-900 inline-block" title="Edit">
                            <PencilSquareIcon className="w-5 h-5 mx-1" />
                        </button>
                        <button onClick={() => handleDeleteClick(buku)} className="text-red-600 hover:text-red-900 inline-block" title="Hapus">
                            <TrashIcon className="w-5 h-5 mx-1" />
                        </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <DeleteConfirmation
        isOpen={deleteConfirm !== null}
        title="Hapus Buku?"
        message="Buku ini akan dihapus secara permanen dari database. Data stok dan riwayat peminjaman akan tetap tersimpan."
        itemName={deleteConfirm?.name}
        isLoading={isDeleting}
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
      />
    </div>
  );
}

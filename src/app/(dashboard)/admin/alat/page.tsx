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

type Alat = {
  id: number;
  nama_alat: string;
  jumlah_total: number;
  jumlah_tersedia: number;
  kondisi: string;
  lokasi_penyimpanan: string;
  deskripsi: string;
  foto_url?: string | null;
  kategori: Kategori;
  kategori_id: number;
};

export default function AlatPage() {
  const [alatList, setAlatList] = useState<Alat[]>([]);
  const [kategoriList, setKategoriList] = useState<Kategori[]>([]);
  const [loading, setLoading] = useState(true);
  const { success, error: showError } = useAlert();

  // Form states
  const [editId, setEditId] = useState<number | null>(null);
  const [namaAlat, setNamaAlat] = useState("");
  const [kategoriId, setKategoriId] = useState("");
  const [jumlahTotal, setJumlahTotal] = useState<number | string>(1);
  const [kondisi, setKondisi] = useState("baik");
  const [lokasiPenyimpanan, setLokasiPenyimpanan] = useState("");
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
      const res = await fetch("/api/alat");
      if (res.ok) setAlatList(await res.json());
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

  const handleEditClick = (alat: Alat) => {
    setEditId(alat.id);
    setNamaAlat(alat.nama_alat);
    setKategoriId(alat.kategori_id.toString());
    setJumlahTotal(alat.jumlah_total);
    setKondisi(alat.kondisi);
    setLokasiPenyimpanan(alat.lokasi_penyimpanan || "");
    setDeskripsi(alat.deskripsi || "");
    setFotoFile(null);
    setFotoPreview(alat.foto_url || null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelEdit = () => {
    setEditId(null);
    setNamaAlat("");
    setKategoriId("");
    setJumlahTotal(1);
    setKondisi("baik");
    setLokasiPenyimpanan("");
    setDeskripsi("");
    setFotoFile(null);
    setFotoPreview(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const method = editId ? "PUT" : "POST";
      const url = editId ? `/api/alat/${editId}` : "/api/alat";

      const formData = new FormData();
      formData.append("nama_alat", namaAlat);
      formData.append("kategori_id", kategoriId);
      formData.append("jumlah_total", String(jumlahTotal));
      formData.append("kondisi", kondisi);
      formData.append("lokasi_penyimpanan", lokasiPenyimpanan);
      formData.append("deskripsi", deskripsi);
      if (fotoFile) {
        formData.append("foto", fotoFile);
      }

      const res = await fetch(url, {
        method,
        body: formData,
      });

      if (res.ok) {
        const message = editId ? "Alat berhasil diperbarui!" : "Alat berhasil ditambahkan!";
        success(message, 3000);
        cancelEdit();
        fetchData();
      } else {
        const data = await res.json();
        showError(data.error || "Gagal menyimpan alat");
      }
    } catch (error) {
      showError("Terjadi kesalahan saat menyimpan alat");
    }
  };

  const handleDeleteClick = (alat: Alat) => {
    setDeleteConfirm({ id: alat.id, name: alat.nama_alat });
  };

  const handleDeleteConfirm = async () => {
    if (!deleteConfirm) return;
    
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/alat/${deleteConfirm.id}`, { method: "DELETE" });
      if (res.ok) {
        success("Alat berhasil dihapus!", 3000);
        setDeleteConfirm(null);
        fetchData();
      } else {
        const data = await res.json();
        showError(data.error || "Gagal menghapus alat");
      }
    } catch (error) {
      showError("Terjadi kesalahan saat menghapus alat");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteConfirm(null);
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Kelola Alat Gudang</h1>

      <div className="bg-white p-6 rounded-lg shadow-sm mb-8 relative border border-gray-100">
        {editId && <div className="absolute top-0 left-0 w-full h-1 bg-yellow-400 rounded-t-lg"></div>}
        <h2 className="text-lg font-semibold mb-4">{editId ? "Ubah Data Alat" : "Tambah Alat Baru"}</h2>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Nama Alat</label>
            <input type="text" required value={namaAlat} onChange={e => setNamaAlat(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border focus:ring-blue-500 focus:border-blue-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Kategori</label>
            <select required value={kategoriId} onChange={e => setKategoriId(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border focus:ring-blue-500 focus:border-blue-500">
              <option value="">Pilih Kategori...</option>
              {kategoriList.map(k => (
                <option key={k.id} value={k.id}>{k.nama_kategori}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Jumlah Total {editId && <span className="text-yellow-600 font-normal text-xs">(Akan mereset ketersediaan)</span>}</label>
            <input type="number" min="1" required value={jumlahTotal} onChange={e => setJumlahTotal(e.target.value === "" ? "" : parseInt(e.target.value))} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border focus:ring-blue-500 focus:border-blue-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Kondisi</label>
            <select value={kondisi} onChange={e => setKondisi(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border focus:ring-blue-500 focus:border-blue-500">
              <option value="baik">Baik</option>
              <option value="rusak_ringan">Rusak Ringan</option>
              <option value="rusak_berat">Rusak Berat</option>
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700">Lokasi Penyimpanan</label>
            <input type="text" value={lokasiPenyimpanan} onChange={e => setLokasiPenyimpanan(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border focus:ring-blue-500 focus:border-blue-500" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700">Upload Foto Alat</label>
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
              <div className="mt-3 relative w-32 h-32 rounded-lg overflow-hidden border border-gray-300 bg-gray-50">
                <img src={fotoPreview} alt="Preview" className="w-full h-full object-cover" />
              </div>
            )}
          </div>
          <div className="md:col-span-2 flex space-x-3 mt-2">
            <button type="submit" className={`px-4 py-2 rounded-md text-white font-medium ${editId ? 'bg-yellow-500 hover:bg-yellow-600' : 'bg-blue-600 hover:bg-blue-700'}`}>
                {editId ? "Perbarui Data Alat" : "Simpan Alat Baru"}
            </button>
            {editId && (
                <button type="button" onClick={cancelEdit} className="px-4 py-2 rounded-md bg-gray-100 text-gray-700 hover:bg-gray-200">Batal</button>
            )}
          </div>
        </form>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
        <h2 className="text-lg font-semibold mb-4">Daftar Alat</h2>
        {loading ? (
          <p>Memuat data...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Foto</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nama Alat</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Kategori</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tersedia/Total Dipinjam</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Kondisi</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Lokasi</th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">Aksi</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {alatList.map((alat) => (
                  <tr key={alat.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      {alat.foto_url ? (
                        <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-gray-100">
                          <img src={alat.foto_url} alt={alat.nama_alat} className="w-full h-full object-cover" />
                        </div>
                      ) : (
                        <div className="w-12 h-12 rounded-lg bg-gray-200 flex items-center justify-center text-gray-400 text-xs">No Image</div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">{alat.nama_alat}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{alat.kategori?.nama_kategori}</td>
                    <td className="px-6 py-4 whitespace-nowrap font-medium text-blue-600">
                      {alat.jumlah_tersedia} / {alat.jumlah_total}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap capitalize">
                       <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${alat.kondisi === 'baik' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                         {alat.kondisi.replace('_', ' ')}
                       </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">{alat.lokasi_penyimpanan}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-center space-x-2">
                        <button onClick={() => handleEditClick(alat)} className="text-blue-600 hover:text-blue-900 inline-block" title="Edit">
                            <PencilSquareIcon className="w-5 h-5 mx-1" />
                        </button>
                        <button onClick={() => handleDeleteClick(alat)} className="text-red-600 hover:text-red-900 inline-block" title="Hapus">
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
        title="Hapus Alat?"
        message="Alat ini akan dihapus secara permanen dari database. Data stok dan riwayat peminjaman akan tetap tersimpan."
        itemName={deleteConfirm?.name}
        isLoading={isDeleting}
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
      />
    </div>
  );
}

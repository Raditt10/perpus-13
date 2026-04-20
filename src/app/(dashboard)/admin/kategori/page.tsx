"use client";

import { useState, useEffect } from "react";
import { PencilSquareIcon, TrashIcon } from "@heroicons/react/24/outline";
import { useAlert } from "@/hooks/useAlert";
import DeleteConfirmation from "@/components/DeleteConfirmation";

type Kategori = {
  id: number;
  nama_kategori: string;
  deskripsi: string;  
};

export default function KategoriPage() {
  const [kategori, setKategori] = useState<Kategori[]>([]);
  const [loading, setLoading] = useState(true);
  const { success, error: showError, warning } = useAlert();

  // Form states
  const [editId, setEditId] = useState<number | null>(null);
  const [namaKategori, setNamaKategori] = useState("");
  const [deskripsi, setDeskripsi] = useState("");
  
  // Delete confirmation states
  const [deleteConfirm, setDeleteConfirm] = useState<{ id: number; name: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/kategori");
      if (res.ok) {
        const data = await res.json();
        setKategori(data);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleEditClick = (kat: Kategori) => {
    setEditId(kat.id);
    setNamaKategori(kat.nama_kategori);
    setDeskripsi(kat.deskripsi || "");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelEdit = () => {
    setEditId(null);
    setNamaKategori("");
    setDeskripsi("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const method = editId ? "PUT" : "POST";
      const url = editId ? `/api/kategori/${editId}` : "/api/kategori";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nama_kategori: namaKategori, deskripsi }),
      });
      if (res.ok) {
        const message = editId ? "Kategori berhasil diperbarui!" : "Kategori berhasil ditambahkan!";
        success(message, 3000);
        cancelEdit();
        fetchData();
      } else {
        const err = await res.json();
        showError(err.error || "Gagal menyimpan kategori");
      }
    } catch (error) {
      showError("Terjadi kesalahan saat menyimpan kategori");
    }
  };

  const handleDeleteClick = (kat: Kategori) => {
    setDeleteConfirm({ id: kat.id, name: kat.nama_kategori });
  };

  const handleDeleteConfirm = async () => {
    if (!deleteConfirm) return;
    
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/kategori/${deleteConfirm.id}`, { method: "DELETE" });
      if (res.ok) {
        success("Kategori berhasil dihapus!", 3000);
        setDeleteConfirm(null);
        fetchData();
      } else {
        showError("Gagal menghapus kategori");
      }
    } catch (error) {
      showError("Terjadi kesalahan saat menghapus kategori");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteConfirm(null);
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Kelola Kategori Alat</h1>

      <div className="bg-white p-6 rounded-lg shadow-sm mb-8 relative border border-gray-100">
        {editId && <div className="absolute top-0 left-0 w-full h-1 bg-yellow-400 rounded-t-lg"></div>}
        <h2 className="text-lg font-semibold mb-4">{editId ? "Ubah Data Kategori" : "Tambah Kategori Baru"}</h2>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Nama Kategori</label>
            <input type="text" required value={namaKategori} onChange={e => setNamaKategori(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border focus:ring-blue-500 focus:border-blue-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Deskripsi</label>
            <input type="text" value={deskripsi} onChange={e => setDeskripsi(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border focus:ring-blue-500 focus:border-blue-500" />
          </div>
          <div className="md:col-span-2 flex space-x-3 mt-2">
            <button type="submit" className={`px-4 py-2 rounded-md text-white font-medium ${editId ? 'bg-yellow-500 hover:bg-yellow-600' : 'bg-blue-600 hover:bg-blue-700'}`}>
                {editId ? "Perbarui Kategori" : "Simpan Kategori"}
            </button>
            {editId && (
                <button type="button" onClick={cancelEdit} className="px-4 py-2 rounded-md bg-gray-100 text-gray-700 hover:bg-gray-200">Batal</button>
            )}
          </div>
        </form>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
        <h2 className="text-lg font-semibold mb-4">Daftar Kategori</h2>
        {loading ? (
          <p>Memuat data...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nama Kategori</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Deskripsi</th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Aksi</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {kategori.map((kat) => (
                  <tr key={kat.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">{kat.nama_kategori}</td>
                    <td className="px-6 py-4">{kat.deskripsi || '-'}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-center space-x-2">
                        <button onClick={() => handleEditClick(kat)} className="text-blue-600 hover:text-blue-900 inline-block" title="Edit">
                            <PencilSquareIcon className="w-5 h-5 mx-1" />
                        </button>
                        <button onClick={() => handleDeleteClick(kat)} className="text-red-600 hover:text-red-900 inline-block" title="Hapus">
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
        title="Hapus Kategori?"
        message="Kategori ini akan dihapus secara permanen. Pastikan tidak ada alat yang menggunakan kategori ini sebelum menghapus."
        itemName={deleteConfirm?.name}
        isLoading={isDeleting}
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
      />
    </div>
  );
}

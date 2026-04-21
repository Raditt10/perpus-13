"use client";

import { useState, useEffect } from "react";
import { PencilSquareIcon, TrashIcon } from "@heroicons/react/24/outline";
import { useAlert } from "@/hooks/useAlert";
import DeleteConfirmation from "@/components/DeleteConfirmation";

type Pengguna = {
  id: number;
  nama_lengkap: string;
  email: string;
  peran: string;
  aktif: boolean;
};

export default function PenggunaPage() {
  const [pengguna, setPengguna] = useState<Pengguna[]>([]);
  const [loading, setLoading] = useState(true);
  const { success, error: showError } = useAlert();

  // Form states
  const [editId, setEditId] = useState<number | null>(null);
  const [nama_lengkap, setNamaLengkap] = useState("");
  const [email, setEmail] = useState("");
  const [kata_sandi, setKataSandi] = useState("");
  const [peran, setPeran] = useState("anggota");
  const [aktif, setAktif] = useState(true);
  
  // Delete confirmation states
  const [deleteConfirm, setDeleteConfirm] = useState<{ id: number; name: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/pengguna");
      if (res.ok) {
        const data = await res.json();
        setPengguna(data);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleEditClick = (user: Pengguna) => {
    setEditId(user.id);
    setNamaLengkap(user.nama_lengkap);
    setEmail(user.email);
    setKataSandi(""); // biarkan kosong jika tidak diubah
    setPeran(user.peran);
    setAktif(user.aktif);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelEdit = () => {
    setEditId(null);
    setNamaLengkap("");
    setEmail("");
    setKataSandi("");
    setPeran("anggota");
    setAktif(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const method = editId ? "PUT" : "POST";
      const url = editId ? `/api/pengguna/${editId}` : "/api/pengguna";
      
      const payload: any = { nama_lengkap, email, peran, aktif };
      if (!editId || kata_sandi.trim() !== "") {
          payload.kata_sandi = kata_sandi;
      }

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const message = editId ? "Pengguna berhasil diperbarui!" : "Pengguna berhasil ditambahkan!";
        success(message, 3000);
        cancelEdit();
        fetchData();
      } else {
        const err = await res.json();
        showError(err.error || "Gagal menyimpan pengguna");
      }
    } catch (error) {
      showError("Terjadi kesalahan saat menyimpan pengguna");
    }
  };

  const handleDeleteClick = (user: Pengguna) => {
    setDeleteConfirm({ id: user.id, name: user.nama_lengkap });
  };

  const handleDeleteConfirm = async () => {
    if (!deleteConfirm) return;
    
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/pengguna/${deleteConfirm.id}`, { method: "DELETE" });
      if (res.ok) {
        success("Pengguna berhasil dihapus!", 3000);
        setDeleteConfirm(null);
        fetchData();
      } else {
        showError("Gagal menghapus pengguna");
      }
    } catch (error) {
      showError("Terjadi kesalahan saat menghapus pengguna");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteConfirm(null);
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Kelola Pengguna</h1>

      <div className="bg-white p-6 rounded-lg shadow-sm mb-8 relative border border-gray-100">
        {editId && <div className="absolute top-0 left-0 w-full h-1 bg-yellow-400 rounded-t-lg"></div>}
        <h2 className="text-lg font-semibold mb-4">{editId ? "Ubah Data Pengguna" : "Tambah Pengguna Baru"}</h2>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Nama Lengkap</label>
            <input type="text" required value={nama_lengkap} onChange={e => setNamaLengkap(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border focus:ring-blue-500 focus:border-blue-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Email</label>
            <input type="email" required value={email} onChange={e => setEmail(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border focus:ring-blue-500 focus:border-blue-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Kata Sandi {editId && <span className="text-gray-400 font-normal">(Kosongkan jika tidak ubah)</span>}</label>
            <input type="password" required={!editId} value={kata_sandi} onChange={e => setKataSandi(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border focus:ring-blue-500 focus:border-blue-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Peran</label>
            <select value={peran} onChange={e => setPeran(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border focus:ring-blue-500 focus:border-blue-500">
              <option value="anggota">Anggota Perpustakaan</option>
              <option value="petugas">Petugas (Librarian)</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          {editId && (
            <div>
                <label className="block text-sm font-medium text-gray-700">Status Akun</label>
                <select value={aktif.toString()} onChange={e => setAktif(e.target.value === "true")} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2 border focus:ring-blue-500 focus:border-blue-500">
                    <option value="true">Aktif (Dapat Login)</option>
                    <option value="false">Dinonaktifkan</option>
                </select>
            </div>
          )}
          <div className="md:col-span-2 flex space-x-3 mt-2">
            <button type="submit" className={`px-4 py-2 rounded-md text-white font-medium ${editId ? 'bg-yellow-500 hover:bg-yellow-600' : 'bg-blue-600 hover:bg-blue-700'}`}>
                {editId ? "Perbarui Data" : "Simpan Pengguna"}
            </button>
            {editId && (
                <button type="button" onClick={cancelEdit} className="px-4 py-2 rounded-md bg-gray-100 text-gray-700 hover:bg-gray-200">Batal</button>
            )}
          </div>
        </form>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
        <h2 className="text-lg font-semibold mb-4">Daftar Pengguna</h2>
        {loading ? (
          <p>Memuat data...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nama</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Peran</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Aksi</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {pengguna.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">{user.nama_lengkap}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{user.email}</td>
                    <td className="px-6 py-4 whitespace-nowrap capitalize">{user.peran}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${user.aktif ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {user.aktif ? 'Aktif' : 'Non-aktif'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center space-x-2">
                        <button onClick={() => handleEditClick(user)} className="text-blue-600 hover:text-blue-900 inline-block" title="Edit">
                            <PencilSquareIcon className="w-5 h-5 mx-1" />
                        </button>
                        <button onClick={() => handleDeleteClick(user)} className="text-red-600 hover:text-red-900 inline-block" title="Hapus">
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
        title="Hapus Pengguna?"
        message="Pengguna ini akan dihapus secara permanen dari sistem. Riwayat peminjaman mereka akan tetap tersimpan untuk audit trail."
        itemName={deleteConfirm?.name}
        isLoading={isDeleting}
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
      />
    </div>
  );
}

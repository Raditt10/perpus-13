"use client";

import { useState, useEffect } from "react";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import { TrashIcon, PencilSquareIcon } from "@heroicons/react/24/outline";
import { useAlert } from "@/hooks/useAlert";
import DeleteConfirmation from "@/components/DeleteConfirmation";

type Peminjaman = {
  id: number;
  alat: { nama_alat: string };
  pengguna: { nama_lengkap: string; email: string };
  jumlah_pinjam: number;
  tanggal_pinjam: string;
  status: string;
  denda: number;
};

export default function RiwayatPeminjamanAdmin() {
  const [data, setData] = useState<Peminjaman[]>([]);
  const [loading, setLoading] = useState(true);
  const { success, error: showError } = useAlert();
  
  // State untuk edit status
  const [editId, setEditId] = useState<number | null>(null);
  const [newStatus, setNewStatus] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Delete confirmation states
  const [deleteConfirm, setDeleteConfirm] = useState<{ id: number; peminjamanId: number } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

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

  const getStatusColor = (status: string) => {
    switch (status) {
      case "menunggu": return "bg-yellow-100 text-yellow-800";
      case "disetujui": return "bg-blue-100 text-blue-800";
      case "dipinjam": return "bg-indigo-100 text-indigo-800";
      case "dikembalikan": return "bg-green-100 text-green-800";
      case "ditolak": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const handleDeleteClick = (peminjamanId: number) => {
    setDeleteConfirm({ id: peminjamanId, peminjamanId });
  };

  const handleDeleteConfirm = async () => {
    if (!deleteConfirm) return;
    
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/peminjaman/${deleteConfirm.peminjamanId}`, { method: "DELETE" });
      if (res.ok) {
        success("Riwayat peminjaman berhasil dihapus!", 3000);
        setDeleteConfirm(null);
        fetchData();
      } else {
        showError("Gagal menghapus riwayat peminjaman");
      }
    } catch (error) {
      showError("Terjadi kesalahan saat menghapus riwayat peminjaman");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteConfirm(null);
  };

  const handleEditStatus = (id: number, currentStatus: string) => {
    setEditId(id);
    setNewStatus(currentStatus);
  };

  const handleStatusChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editId || !newStatus) return;

    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/peminjaman/${editId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (res.ok) {
        success("Status peminjaman berhasil diperbarui!", 3000);
        setEditId(null);
        setNewStatus("");
        fetchData();
      } else {
        const errData = await res.json();
        showError(errData.error || "Gagal mengupdate status");
      }
    } catch (error) {
      showError("Terjadi kesalahan saat mengupdate status");
    } finally {
      setIsSubmitting(false);
    }
  };

  const cancelEdit = () => {
    setEditId(null);
    setNewStatus("");
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Seluruh Riwayat Peminjaman Database</h1>

      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-6 text-center text-gray-500">Memuat data...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Peminjam</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Barang</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tgl Pinjam</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Denda</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Aksi</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {data.map((row) => (
                  <tr key={row.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">#{row.id}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                        <div className="font-medium text-gray-900">{row.pengguna?.nama_lengkap}</div>
                        <div className="text-sm text-gray-500">{row.pengguna?.email}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                        <div className="font-medium text-gray-900">{row.alat?.nama_alat}</div>
                        <div className="text-xs text-gray-500">Qty: {row.jumlah_pinjam}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {format(new Date(row.tanggal_pinjam), "dd MMMM yyyy", { locale: id })}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-700">
                      Rp {row.denda.toLocaleString('id-ID')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap capitalize">
                      {editId === row.id ? (
                        <form onSubmit={handleStatusChange} className="flex gap-1 items-center">
                          <select
                            value={newStatus}
                            onChange={(e) => setNewStatus(e.target.value)}
                            className="text-xs rounded border border-gray-300 px-2 py-1 focus:ring-blue-500 focus:border-blue-500"
                          >
                            <option value="menunggu">Menunggu</option>
                            <option value="disetujui">Disetujui</option>
                            <option value="dipinjam">Dipinjam</option>
                            <option value="dikembalikan">Dikembalikan</option>
                            <option value="ditolak">Ditolak</option>
                          </select>
                          <button
                            type="submit"
                            disabled={isSubmitting}
                            className="text-xs px-2 py-1 rounded bg-green-600 text-white hover:bg-green-700 disabled:bg-green-300"
                          >
                            ✓
                          </button>
                          <button
                            type="button"
                            onClick={cancelEdit}
                            className="text-xs px-2 py-1 rounded bg-gray-300 text-gray-700 hover:bg-gray-400"
                          >
                            ✕
                          </button>
                        </form>
                      ) : (
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(row.status)}`}>
                          {row.status}
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center text-sm space-x-2">
                      {editId !== row.id && (
                        <button 
                          onClick={() => handleEditStatus(row.id, row.status)} 
                          className="text-blue-600 hover:text-blue-900 inline-block" 
                          title="Ubah Status"
                        >
                          <PencilSquareIcon className="w-5 h-5" />
                        </button>
                      )}
                      <button 
                        onClick={() => handleDeleteClick(row.id)} 
                        className="text-red-600 hover:text-red-900 inline-block" 
                        title="Hapus Permanen"
                      >
                        <TrashIcon className="w-5 h-5" />
                      </button>
                    </td>
                  </tr>
                ))}
                {data.length === 0 && (
                  <tr><td colSpan={7} className="px-6 py-4 text-center text-gray-500">Belum ada riwayat peminjaman di sistem ini.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <DeleteConfirmation
        isOpen={deleteConfirm !== null}
        title="Hapus Riwayat Peminjaman?"
        message="Riwayat peminjaman ini akan dihapus secara permanen. PERINGATAN: Ini dapat merusak jejak logistik dan audit trail sistem."
        itemName={`Riwayat Peminjaman #${deleteConfirm?.peminjamanId}`}
        isLoading={isDeleting}
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
      />
    </div>
  );
}

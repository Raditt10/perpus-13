"use client";

import { useAlert } from "@/hooks/useAlert";
import { useState } from "react";

/**
 * CONTOH IMPLEMENTASI ALERT COMPONENT
 * 
 * File ini menunjukkan cara menggunakan useAlert hook di berbagai skenario CRUD
 * Copy dan modify sesuai kebutuhan Anda
 */

// ===== CONTOH 1: FORM CREATE =====
export function FormCreateContoh() {
  const { success, error } = useAlert();
  const [loading, setLoading] = useState(false);

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    try {
      const formData = new FormData(e.currentTarget);
      const body = Object.fromEntries(formData);

      const res = await fetch("/api/alat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Gagal menambahkan data");
      }

      success("Data berhasil ditambahkan!", 3000);
      e.currentTarget.reset();
    } catch (err) {
      error(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleCreate} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Nama Alat
        </label>
        <input
          type="text"
          name="nama_alat"
          required
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
          disabled={loading}
        />
      </div>
      <button
        type="submit"
        disabled={loading}
        className="rounded-md bg-blue-600 text-white px-4 py-2 disabled:bg-blue-300"
      >
        {loading ? "Menyimpan..." : "Tambah Alat"}
      </button>
    </form>
  );
}

// ===== CONTOH 2: BUTTON UPDATE =====
export function ButtonUpdateContoh({ id }: { id: string }) {
  const { success, error } = useAlert();
  const [loading, setLoading] = useState(false);

  const handleUpdate = async () => {
    setLoading(true);

    try {
      const res = await fetch(`/api/alat/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nama_alat: "Nama Baru" }),
      });

      if (!res.ok) {
        throw new Error("Gagal mengupdate data");
      }

      success("Data berhasil diupdate!", 3000);
    } catch (err) {
      error(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleUpdate}
      disabled={loading}
      className="rounded-md bg-green-600 text-white px-4 py-2 disabled:bg-green-300"
    >
      {loading ? "Mengupdate..." : "Update"}
    </button>
  );
}

// ===== CONTOH 3: BUTTON DELETE dengan CONFIRM =====
export function ButtonDeleteContoh({ id }: { id: string }) {
  const { success, error, warning } = useAlert();
  const [loading, setLoading] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleDelete = async () => {
    setLoading(true);

    try {
      const res = await fetch(`/api/alat/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        throw new Error("Gagal menghapus data");
      }

      success("Data berhasil dihapus!", 3000);
      setShowConfirm(false);
    } catch (err) {
      error(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {showConfirm ? (
        <div className="flex gap-2">
          <button
            onClick={handleDelete}
            disabled={loading}
            className="rounded-md bg-red-600 text-white px-4 py-2 disabled:bg-red-300"
          >
            {loading ? "Menghapus..." : "Hapus"}
          </button>
          <button
            onClick={() => setShowConfirm(false)}
            className="rounded-md bg-gray-300 text-gray-700 px-4 py-2"
          >
            Batal
          </button>
        </div>
      ) : (
        <button
          onClick={() => {
            setShowConfirm(true);
            warning("Anda akan menghapus data ini", 0);
          }}
          className="rounded-md bg-red-600 text-white px-4 py-2"
        >
          Hapus
        </button>
      )}
    </>
  );
}

// ===== CONTOH 4: FORM DENGAN MULTIPLE VALIDASI =====
export function FormWithValidationContoh() {
  const { success, error, info } = useAlert();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    try {
      const formData = new FormData(e.currentTarget);
      const nama = formData.get("nama_alat");
      const kategori = formData.get("kategori_id");
      const jumlah = formData.get("jumlah_total");

      // Validasi client-side
      if (!nama || !kategori || !jumlah) {
        error("Semua field harus diisi!");
        return;
      }

      if (Number(jumlah) <= 0) {
        error("Jumlah harus lebih dari 0");
        return;
      }

      info("Sedang memproses...");

      const res = await fetch("/api/alat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(formData)),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error);
      }

      success("Alat berhasil ditambahkan!", 3000);
      e.currentTarget.reset();
    } catch (err) {
      error(err instanceof Error ? err.message : "Gagal menambahkan alat");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Nama Alat
        </label>
        <input
          type="text"
          name="nama_alat"
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
          disabled={loading}
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Kategori
        </label>
        <select
          name="kategori_id"
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
          disabled={loading}
        >
          <option>Pilih Kategori</option>
          <option value="1">Kategori 1</option>
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">
          Jumlah Total
        </label>
        <input
          type="number"
          name="jumlah_total"
          min="1"
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
          disabled={loading}
        />
      </div>
      <button
        type="submit"
        disabled={loading}
        className="rounded-md bg-blue-600 text-white px-4 py-2 disabled:bg-blue-300"
      >
        {loading ? "Menyimpan..." : "Simpan"}
      </button>
    </form>
  );
}

// ===== CONTOH 5: API CALL DENGAN CALLBACK =====
export function DataTableActionsContoh({
  onSuccess,
}: {
  onSuccess?: () => void;
}) {
  const { success, error } = useAlert();
  const [loading, setLoading] = useState(false);

  const handleApprove = async (id: string) => {
    setLoading(true);

    try {
      const res = await fetch(`/api/peminjaman/${id}/setujui`, {
        method: "POST",
      });

      if (!res.ok) {
        throw new Error("Gagal menyetujui peminjaman");
      }

      success("Peminjaman berhasil disetujui!", 3000);
      onSuccess?.(); // Refresh data
    } catch (err) {
      error(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={() => handleApprove("123")}
      disabled={loading}
      className="rounded-md bg-green-600 text-white px-4 py-2 disabled:bg-green-300"
    >
      {loading ? "Memproses..." : "Setujui"}
    </button>
  );
}

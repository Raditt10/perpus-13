"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  HomeIcon, 
  UsersIcon, 
  CubeIcon, 
  TagIcon, 
  ClipboardDocumentListIcon,
  DocumentArrowDownIcon,
  DocumentArrowUpIcon,
  ChartBarIcon
} from "@heroicons/react/24/outline";

export default function Sidebar({ role }: { role: string }) {
  const pathname = usePathname();

  const menuItems = {
    admin: [
      { name: "Beranda", href: "/admin", icon: HomeIcon },
      { name: "Kelola Pengguna", href: "/admin/pengguna", icon: UsersIcon },
      { name: "Kelola Kategori", href: "/admin/kategori", icon: TagIcon },
      { name: "Kelola Alat", href: "/admin/alat", icon: CubeIcon },
      { name: "Riwayat Peminjaman", href: "/admin/peminjaman", icon: ClipboardDocumentListIcon },
      { name: "Log Aktivitas", href: "/admin/log-aktivitas", icon: ChartBarIcon },
    ],
    petugas: [
      { name: "Beranda", href: "/petugas", icon: HomeIcon },
      { name: "Persetujuan Peminjaman", href: "/petugas/peminjaman", icon: DocumentArrowUpIcon },
      { name: "Riwayat Peminjaman", href: "/petugas/pengembalian", icon: ClipboardDocumentListIcon },
      { name: "Laporan", href: "/petugas/laporan", icon: ChartBarIcon },
    ],
    peminjam: [
      { name: "Beranda", href: "/peminjam", icon: HomeIcon },
      { name: "Daftar Alat", href: "/peminjam/daftar-alat", icon: CubeIcon },
      { name: "Peminjaman Saya", href: "/peminjam/peminjaman", icon: DocumentArrowUpIcon },
      { name: "Riwayat Peminjaman", href: "/peminjam/riwayat", icon: ClipboardDocumentListIcon },
      { name: "Status Pengembalian", href: "/peminjam/pengembalian", icon: DocumentArrowDownIcon },
    ]
  };

  const navs = menuItems[role as keyof typeof menuItems] || [];

  return (
    <div className="w-64 bg-white border-r border-gray-200 hidden md:flex flex-col h-full shadow-sm">
      <div className="h-16 flex items-center px-6 border-b border-gray-200">
        <h1 className="text-xl font-bold font-serif italic text-blue-700 tracking-tight">Gudang13</h1>
      </div>
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
        {navs.map((item) => {
          const isActive = pathname === item.href || (pathname.startsWith(item.href) && item.href !== `/${role}`);
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive 
                  ? "bg-blue-50 text-blue-700" 
                  : "text-gray-700 hover:bg-gray-50 hover:text-gray-900"
              }`}
            >
              <item.icon className={`mr-3 flex-shrink-0 h-5 w-5 ${isActive ? 'text-blue-700' : 'text-gray-400'}`} aria-hidden="true" />
              {item.name}
            </Link>
          );
        })}
      </nav>
      <div className="p-4 border-t border-gray-200 bg-gray-50/50">
         <div className="text-xs text-gray-500 mb-1">Status Sistem:</div>
         <div className="flex items-center text-xs font-semibold text-emerald-600">
            <span className="h-2 w-2 rounded-full bg-emerald-500 mr-2"></span> Online
         </div>
      </div>
    </div>
  );
}

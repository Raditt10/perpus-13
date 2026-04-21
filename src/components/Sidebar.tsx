"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  HomeIcon, 
  UsersIcon, 
  BookOpenIcon, 
  TagIcon, 
  ClipboardDocumentListIcon,
  DocumentArrowUpIcon,
  DocumentArrowDownIcon,
  ChartBarIcon,
  XMarkIcon
} from "@heroicons/react/24/outline";

export default function Sidebar({ 
  role, 
  isOpen, 
  setIsOpen 
}: { 
  role: string, 
  isOpen?: boolean, 
  setIsOpen?: (open: boolean) => void 
}) {
  const pathname = usePathname();

  const menuItems = {
    admin: [
      { name: "Beranda", href: "/admin", icon: HomeIcon },
      { name: "Kelola Pengguna", href: "/admin/pengguna", icon: UsersIcon },
      { name: "Kelola Kategori", href: "/admin/kategori", icon: TagIcon },
      { name: "Kelola Buku", href: "/admin/buku", icon: BookOpenIcon },
      { name: "Persetujuan Peminjaman", href: "/admin/peminjaman", icon: ClipboardDocumentListIcon },
      { name: "Laporan", href: "/admin/laporan", icon: ChartBarIcon },
      { name: "Log Aktivitas", href: "/admin/log-aktivitas", icon: ChartBarIcon },
    ],
    petugas: [
      { name: "Beranda", href: "/petugas", icon: HomeIcon },
      { name: "Kelola Buku", href: "/petugas/buku", icon: BookOpenIcon },
      { name: "Persetujuan Peminjaman", href: "/petugas/peminjaman", icon: ClipboardDocumentListIcon },
      { name: "Laporan", href: "/petugas/laporan", icon: ChartBarIcon },
    ],
    peminjam: [
      { name: "Beranda", href: "/siswa", icon: HomeIcon },
      { name: "Katalog Buku", href: "/siswa/daftar-buku", icon: BookOpenIcon },
      { name: "Ajukan Peminjaman", href: "/siswa/peminjaman", icon: DocumentArrowUpIcon },
      { name: "Riwayat Peminjaman", href: "/siswa/riwayat", icon: ClipboardDocumentListIcon },
      { name: "Pengembalian", href: "/siswa/pengembalian", icon: DocumentArrowDownIcon },
    ]
  };

  const navs = menuItems[role as keyof typeof menuItems] || [];

  return (
    <>
      <div className={`
        fixed inset-y-0 left-0 z-30 w-64 bg-white border-r border-gray-200 transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0 flex flex-col h-full shadow-sm
        ${isOpen ? "translate-x-0" : "-translate-x-full"}
      `}>
        <div className="h-16 flex items-center justify-between px-6 border-b border-gray-200">
          <h1 className="text-xl font-bold font-serif italic text-blue-700 tracking-tight">Perpus13</h1>
          <button 
            onClick={() => setIsOpen?.(false)}
            className="md:hidden p-1 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {navs.map((item) => {
            const isActive = pathname === item.href || (pathname.startsWith(item.href) && item.href !== `/${role}`);
            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => setIsOpen?.(false)}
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
           <div className="text-[10px] text-gray-400 font-bold uppercase tracking-widest text-center">
              © Rafaditya Syahputra
           </div>
        </div>
      </div>
    </>
  );
}

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { useAuth } from "@/context/AuthContext";
import {
  HiOutlineHome,
  HiOutlineUsers,
  HiOutlineCube,
  HiOutlineClipboardList,
  HiOutlineDocumentReport,
  HiOutlineLogout,
  HiOutlineMenu,
  HiOutlineX,
  HiOutlineUser,
  HiOutlineKey,
} from "react-icons/hi";

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
}

const getNavItems = (role: string): NavItem[] => {
  switch (role) {
    case "ADMIN":
      return [
        { label: "Dashboard", href: "/admin/dashboard", icon: <HiOutlineHome size={20} /> },
        { label: "Users", href: "/admin/users", icon: <HiOutlineUsers size={20} /> },
        { label: "Inventory", href: "/admin/inventory", icon: <HiOutlineCube size={20} /> },
        { label: "Stock Entries", href: "/admin/stock-entries", icon: <HiOutlineClipboardList size={20} /> },
        { label: "Audit Logs", href: "/admin/audit-logs", icon: <HiOutlineDocumentReport size={20} /> },
      ];
    case "STOREKEEPER":
      return [
        { label: "Dashboard", href: "/storekeeper/dashboard", icon: <HiOutlineHome size={20} /> },
        { label: "Stock Entry", href: "/storekeeper/stock-entry", icon: <HiOutlineClipboardList size={20} /> },
        { label: "History", href: "/storekeeper/history", icon: <HiOutlineDocumentReport size={20} /> },
        { label: "Inventory", href: "/storekeeper/inventory", icon: <HiOutlineCube size={20} /> },
      ];
    case "EMPLOYEE":
      return [
        { label: "Dashboard", href: "/employee/dashboard", icon: <HiOutlineHome size={20} /> },
        { label: "Inventory", href: "/employee/inventory", icon: <HiOutlineCube size={20} /> },
      ];
    default:
      return [];
  }
};

const getRoleBadgeClass = (role: string) => {
  switch (role) {
    case "ADMIN":
      return "bg-red-100 text-red-800";
    case "STOREKEEPER":
      return "bg-orange-100 text-orange-800";
    case "EMPLOYEE":
      return "bg-green-100 text-green-800";
    default:
      return "bg-gray-100 text-gray-800";
  }
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (!user) return null;

  const navItems = getNavItems(user.role);

  return (
    <div className="min-h-screen flex bg-gray-50">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-black bg-opacity-50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 w-64 bg-white border-r border-gray-200 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-auto ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center justify-between h-16 px-6 border-b border-gray-200">
            <Link href="/" className="flex items-center space-x-2">
              <HiOutlineCube className="text-primary-600" size={28} />
              <span className="text-lg font-bold text-gray-900">StoreInventory</span>
            </Link>
            <button
              className="lg:hidden text-gray-500 hover:text-gray-700"
              onClick={() => setSidebarOpen(false)}
            >
              <HiOutlineX size={24} />
            </button>
          </div>

          {/* User Info */}
          <div className="px-6 py-4 border-b border-gray-100">
            <p className="text-sm font-medium text-gray-900">{user.name}</p>
            <p className="text-xs text-gray-500">{user.email}</p>
            <span className={`badge mt-1 ${getRoleBadgeClass(user.role)}`}>
              {user.role}
            </span>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
            {navItems.map((item) => {
              const isActive = router.pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-primary-50 text-primary-700"
                      : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                  }`}
                  onClick={() => setSidebarOpen(false)}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Bottom actions */}
          <div className="px-3 py-4 border-t border-gray-200 space-y-1">
            <Link
              href="/profile"
              className="flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100"
            >
              <HiOutlineUser size={20} />
              <span>Profile</span>
            </Link>
            <Link
              href="/change-password"
              className="flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100"
            >
              <HiOutlineKey size={20} />
              <span>Change Password</span>
            </Link>
            <button
              onClick={logout}
              className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50"
            >
              <HiOutlineLogout size={20} />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center px-6 lg:px-8">
          <button
            className="lg:hidden text-gray-500 hover:text-gray-700 mr-4"
            onClick={() => setSidebarOpen(true)}
          >
            <HiOutlineMenu size={24} />
          </button>
          <h1 className="text-lg font-semibold text-gray-900">
            {navItems.find((item) => item.href === router.pathname)?.label || "Dashboard"}
          </h1>
        </header>

        {/* Page content */}
        <main className="flex-1 p-6 lg:p-8 overflow-auto">{children}</main>
      </div>
    </div>
  );
}

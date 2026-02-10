import { useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import ProtectedRoute from "@/components/ProtectedRoute";
import StatCard from "@/components/StatCard";
import { inventoryAPI, stockEntryAPI } from "@/services/api";
import { InventoryItem, StockEntry } from "@/types";
import { HiOutlineCube, HiOutlineArrowDown, HiOutlineArrowUp, HiOutlineClipboardList } from "react-icons/hi";
import Link from "next/link";

export default function StorekeeperDashboard() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [recentEntries, setRecentEntries] = useState<StockEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [itemsRes, entriesRes] = await Promise.all([
          inventoryAPI.getAll(),
          stockEntryAPI.getMyEntries(),
        ]);
        setItems(itemsRes.data.items);
        setRecentEntries(entriesRes.data.entries.slice(0, 5));
      } catch (error) {
        console.error("Dashboard fetch error:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const totalInward = recentEntries.filter((e) => e.entryType === "INWARD").length;
  const totalOutward = recentEntries.filter((e) => e.entryType === "OUTWARD").length;

  if (loading) {
    return (
      <ProtectedRoute allowedRoles={["STOREKEEPER"]}>
        <DashboardLayout>
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          </div>
        </DashboardLayout>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute allowedRoles={["STOREKEEPER"]}>
      <DashboardLayout>
        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Total Items"
            value={items.length}
            icon={<HiOutlineCube size={24} />}
            color="blue"
          />
          <StatCard
            title="My Inward Entries"
            value={totalInward}
            icon={<HiOutlineArrowDown size={24} />}
            color="green"
          />
          <StatCard
            title="My Outward Entries"
            value={totalOutward}
            icon={<HiOutlineArrowUp size={24} />}
            color="orange"
          />
          <StatCard
            title="Total Entries"
            value={recentEntries.length}
            icon={<HiOutlineClipboardList size={24} />}
            color="purple"
          />
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          <Link href="/storekeeper/stock-entry" className="card hover:shadow-md transition-shadow flex items-center space-x-4 cursor-pointer">
            <div className="p-3 rounded-lg bg-green-100">
              <HiOutlineArrowDown className="text-green-600" size={24} />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">New Stock Entry</h3>
              <p className="text-sm text-gray-500">Record inward or outward stock</p>
            </div>
          </Link>
          <Link href="/storekeeper/history" className="card hover:shadow-md transition-shadow flex items-center space-x-4 cursor-pointer">
            <div className="p-3 rounded-lg bg-blue-100">
              <HiOutlineClipboardList className="text-blue-600" size={24} />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Entry History</h3>
              <p className="text-sm text-gray-500">View your past stock entries</p>
            </div>
          </Link>
        </div>

        {/* Recent Entries */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">My Recent Entries</h3>
          {recentEntries.length === 0 ? (
            <p className="text-gray-500 text-sm">No entries yet. Start by adding stock.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-500 border-b">
                    <th className="pb-3 font-medium">Item</th>
                    <th className="pb-3 font-medium">Type</th>
                    <th className="pb-3 font-medium">Quantity</th>
                    <th className="pb-3 font-medium">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {recentEntries.map((entry) => (
                    <tr key={entry._id}>
                      <td className="py-3 font-medium">{entry.item?.itemName}</td>
                      <td className="py-3">
                        <span className={`badge ${entry.entryType === "INWARD" ? "bg-green-100 text-green-800" : "bg-orange-100 text-orange-800"}`}>
                          {entry.entryType}
                        </span>
                      </td>
                      <td className="py-3">{entry.quantity} {entry.item?.unit}</td>
                      <td className="py-3 text-gray-500">{new Date(entry.createdAt).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}

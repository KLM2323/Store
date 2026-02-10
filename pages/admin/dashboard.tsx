import { useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import ProtectedRoute from "@/components/ProtectedRoute";
import StatCard from "@/components/StatCard";
import { inventoryAPI, userAPI, stockEntryAPI } from "@/services/api";
import { Summary, InventoryItem } from "@/types";
import { HiOutlineCube, HiOutlineExclamation, HiOutlineUsers, HiOutlineClipboardList } from "react-icons/hi";

export default function AdminDashboard() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [lowStockItems, setLowStockItems] = useState<InventoryItem[]>([]);
  const [userCount, setUserCount] = useState(0);
  const [recentEntries, setRecentEntries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [summaryRes, inventoryRes, usersRes, entriesRes] = await Promise.all([
          inventoryAPI.getSummary(),
          inventoryAPI.getAll({ lowStock: "true" }),
          userAPI.getAll(),
          stockEntryAPI.getAll(),
        ]);
        setSummary(summaryRes.data);
        setLowStockItems(inventoryRes.data.items);
        setUserCount(usersRes.data.users.length);
        setRecentEntries(entriesRes.data.entries.slice(0, 5));
      } catch (error) {
        console.error("Dashboard fetch error:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <ProtectedRoute allowedRoles={["ADMIN"]}>
        <DashboardLayout>
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          </div>
        </DashboardLayout>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <DashboardLayout>
        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Total Items"
            value={summary?.totalItems || 0}
            icon={<HiOutlineCube size={24} />}
            color="blue"
          />
          <StatCard
            title="Low Stock Alerts"
            value={summary?.lowStockItems || 0}
            icon={<HiOutlineExclamation size={24} />}
            color="red"
          />
          <StatCard
            title="Total Users"
            value={userCount}
            icon={<HiOutlineUsers size={24} />}
            color="green"
          />
          <StatCard
            title="Recent Entries"
            value={recentEntries.length}
            icon={<HiOutlineClipboardList size={24} />}
            color="orange"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Low Stock Alerts */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <HiOutlineExclamation className="mr-2 text-red-500" size={20} />
              Low Stock Alerts
            </h3>
            {lowStockItems.length === 0 ? (
              <p className="text-gray-500 text-sm">No low stock items.</p>
            ) : (
              <div className="space-y-3">
                {lowStockItems.map((item) => (
                  <div key={item._id} className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">{item.itemName}</p>
                      <p className="text-xs text-gray-500">{item.category} • {item.location}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-red-600">{item.quantity} {item.unit}</p>
                      <p className="text-xs text-gray-400">Min: {item.minStockLevel}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Category Breakdown */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Category Breakdown</h3>
            {summary?.categoryBreakdown.length === 0 ? (
              <p className="text-gray-500 text-sm">No data available.</p>
            ) : (
              <div className="space-y-3">
                {summary?.categoryBreakdown.map((cat) => (
                  <div key={cat._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">{cat._id}</p>
                      <p className="text-xs text-gray-500">{cat.count} items</p>
                    </div>
                    <p className="text-sm font-bold text-primary-600">{cat.totalQuantity} total units</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Stock Entries */}
          <div className="card lg:col-span-2">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Stock Entries</h3>
            {recentEntries.length === 0 ? (
              <p className="text-gray-500 text-sm">No stock entries yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-gray-500 border-b">
                      <th className="pb-3 font-medium">Item</th>
                      <th className="pb-3 font-medium">Type</th>
                      <th className="pb-3 font-medium">Quantity</th>
                      <th className="pb-3 font-medium">By</th>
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
                        <td className="py-3">{entry.quantity}</td>
                        <td className="py-3 text-gray-500">{entry.performedBy?.name}</td>
                        <td className="py-3 text-gray-500">{new Date(entry.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}

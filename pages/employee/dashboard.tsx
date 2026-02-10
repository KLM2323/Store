import { useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import ProtectedRoute from "@/components/ProtectedRoute";
import StatCard from "@/components/StatCard";
import { inventoryAPI } from "@/services/api";
import { InventoryItem } from "@/types";
import { HiOutlineCube, HiOutlineExclamation, HiOutlineLocationMarker } from "react-icons/hi";
import Link from "next/link";

export default function EmployeeDashboard() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchItems = async () => {
      try {
        const res = await inventoryAPI.getAll();
        setItems(res.data.items);
      } catch (error) {
        console.error("Failed to load items:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchItems();
  }, []);

  const lowStockCount = items.filter((i) => i.isLowStock).length;
  const locations = [...new Set(items.map((i) => i.location))];

  if (loading) {
    return (
      <ProtectedRoute allowedRoles={["EMPLOYEE"]}>
        <DashboardLayout>
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          </div>
        </DashboardLayout>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute allowedRoles={["EMPLOYEE"]}>
      <DashboardLayout>
        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
          <StatCard
            title="Total Items"
            value={items.length}
            icon={<HiOutlineCube size={24} />}
            color="blue"
          />
          <StatCard
            title="Low Stock Items"
            value={lowStockCount}
            icon={<HiOutlineExclamation size={24} />}
            color="red"
          />
          <StatCard
            title="Store Locations"
            value={locations.length}
            icon={<HiOutlineLocationMarker size={24} />}
            color="green"
          />
        </div>

        {/* Quick link */}
        <div className="mb-8">
          <Link href="/employee/inventory" className="card hover:shadow-md transition-shadow flex items-center space-x-4 cursor-pointer">
            <div className="p-3 rounded-lg bg-blue-100">
              <HiOutlineCube className="text-blue-600" size={24} />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">View Full Inventory</h3>
              <p className="text-sm text-gray-500">Search, filter and check item availability</p>
            </div>
          </Link>
        </div>

        {/* Low Stock Preview */}
        {lowStockCount > 0 && (
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <HiOutlineExclamation className="mr-2 text-red-500" size={20} />
              Low Stock Items
            </h3>
            <div className="space-y-3">
              {items
                .filter((i) => i.isLowStock)
                .map((item) => (
                  <div key={item._id} className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">{item.itemName}</p>
                      <p className="text-xs text-gray-500">{item.category} • {item.location}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-red-600">{item.quantity} {item.unit}</p>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}
      </DashboardLayout>
    </ProtectedRoute>
  );
}

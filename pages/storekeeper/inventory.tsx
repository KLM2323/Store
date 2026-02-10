import { useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import ProtectedRoute from "@/components/ProtectedRoute";
import { inventoryAPI } from "@/services/api";
import { InventoryItem } from "@/types";
import toast from "react-hot-toast";
import { HiOutlineSearch } from "react-icons/hi";

export default function StorekeeperInventoryPage() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const fetchItems = async () => {
      try {
        const params: Record<string, string> = {};
        if (search) params.search = search;
        const res = await inventoryAPI.getAll(params);
        setItems(res.data.items);
      } catch (error) {
        toast.error("Failed to load inventory");
      } finally {
        setLoading(false);
      }
    };
    fetchItems();
  }, [search]);

  return (
    <ProtectedRoute allowedRoles={["STOREKEEPER"]}>
      <DashboardLayout>
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Inventory Overview</h2>

          <div className="relative mb-6">
            <HiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              className="input-field pl-10"
              placeholder="Search items..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {loading ? (
            <div className="text-center py-8 text-gray-500">Loading...</div>
          ) : items.length === 0 ? (
            <div className="text-center py-8 text-gray-500">No items found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-500 border-b">
                    <th className="pb-3 font-medium">Item Name</th>
                    <th className="pb-3 font-medium">Category</th>
                    <th className="pb-3 font-medium">Quantity</th>
                    <th className="pb-3 font-medium">Unit</th>
                    <th className="pb-3 font-medium">Location</th>
                    <th className="pb-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {items.map((item) => (
                    <tr key={item._id} className="hover:bg-gray-50">
                      <td className="py-3 font-medium">{item.itemName}</td>
                      <td className="py-3">
                        <span className="badge bg-blue-100 text-blue-800">{item.category}</span>
                      </td>
                      <td className="py-3 font-medium">{item.quantity}</td>
                      <td className="py-3 text-gray-500">{item.unit}</td>
                      <td className="py-3 text-gray-500">{item.location}</td>
                      <td className="py-3">
                        {item.isLowStock ? (
                          <span className="badge bg-red-100 text-red-800">Low Stock</span>
                        ) : (
                          <span className="badge bg-green-100 text-green-800">In Stock</span>
                        )}
                      </td>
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

import { useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import ProtectedRoute from "@/components/ProtectedRoute";
import { inventoryAPI } from "@/services/api";
import { InventoryItem } from "@/types";
import toast from "react-hot-toast";
import { HiOutlineSearch } from "react-icons/hi";

export default function EmployeeInventoryPage() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [locationFilter, setLocationFilter] = useState("");
  const [categories, setCategories] = useState<string[]>([]);
  const [locations, setLocations] = useState<string[]>([]);

  const fetchItems = async () => {
    try {
      const params: Record<string, string> = {};
      if (search) params.search = search;
      if (categoryFilter) params.category = categoryFilter;
      if (locationFilter) params.location = locationFilter;
      const res = await inventoryAPI.getAll(params);
      setItems(res.data.items);
    } catch (error) {
      toast.error("Failed to load inventory");
    } finally {
      setLoading(false);
    }
  };

  const fetchFilters = async () => {
    try {
      const [catRes, locRes] = await Promise.all([
        inventoryAPI.getCategories(),
        inventoryAPI.getLocations(),
      ]);
      setCategories(catRes.data.categories);
      setLocations(locRes.data.locations);
    } catch (error) {}
  };

  useEffect(() => {
    fetchItems();
  }, [search, categoryFilter, locationFilter]);

  useEffect(() => {
    fetchFilters();
  }, []);

  return (
    <ProtectedRoute allowedRoles={["EMPLOYEE"]}>
      <DashboardLayout>
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Inventory Availability</h2>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            <div className="relative flex-1">
              <HiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                className="input-field pl-10"
                placeholder="Search items..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select
              className="input-field sm:w-40"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            <select
              className="input-field sm:w-40"
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
            >
              <option value="">All Locations</option>
              {locations.map((loc) => (
                <option key={loc} value={loc}>{loc}</option>
              ))}
            </select>
          </div>

          {loading ? (
            <div className="text-center py-8 text-gray-500">Loading...</div>
          ) : items.length === 0 ? (
            <div className="text-center py-8 text-gray-500">No items found.</div>
          ) : (
            <>
              {/* Card grid view for mobile, table for larger screens */}
              <div className="hidden sm:block overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-gray-500 border-b">
                      <th className="pb-3 font-medium">Item Name</th>
                      <th className="pb-3 font-medium">Category</th>
                      <th className="pb-3 font-medium">Quantity</th>
                      <th className="pb-3 font-medium">Unit</th>
                      <th className="pb-3 font-medium">Location</th>
                      <th className="pb-3 font-medium">Availability</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {items.map((item) => (
                      <tr key={item._id} className="hover:bg-gray-50">
                        <td className="py-3">
                          <p className="font-medium">{item.itemName}</p>
                          {item.description && (
                            <p className="text-xs text-gray-400">{item.description}</p>
                          )}
                        </td>
                        <td className="py-3">
                          <span className="badge bg-blue-100 text-blue-800">{item.category}</span>
                        </td>
                        <td className="py-3 font-medium">{item.quantity}</td>
                        <td className="py-3 text-gray-500">{item.unit}</td>
                        <td className="py-3 text-gray-500">{item.location}</td>
                        <td className="py-3">
                          {item.quantity === 0 ? (
                            <span className="badge bg-gray-100 text-gray-600">Out of Stock</span>
                          ) : item.isLowStock ? (
                            <span className="badge bg-red-100 text-red-800">Low Stock</span>
                          ) : (
                            <span className="badge bg-green-100 text-green-800">Available</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile card view */}
              <div className="sm:hidden space-y-3">
                {items.map((item) => (
                  <div key={item._id} className="p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-gray-900">{item.itemName}</h4>
                      {item.quantity === 0 ? (
                        <span className="badge bg-gray-100 text-gray-600">Out of Stock</span>
                      ) : item.isLowStock ? (
                        <span className="badge bg-red-100 text-red-800">Low Stock</span>
                      ) : (
                        <span className="badge bg-green-100 text-green-800">Available</span>
                      )}
                    </div>
                    <div className="text-sm text-gray-500 space-y-1">
                      <p>Category: {item.category}</p>
                      <p>Quantity: <span className="font-medium text-gray-900">{item.quantity} {item.unit}</span></p>
                      <p>Location: {item.location}</p>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}

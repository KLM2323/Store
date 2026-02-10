import { useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import ProtectedRoute from "@/components/ProtectedRoute";
import { stockEntryAPI } from "@/services/api";
import { StockEntry } from "@/types";
import toast from "react-hot-toast";

export default function StockEntriesPage() {
  const [entries, setEntries] = useState<StockEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState("");

  const fetchEntries = async () => {
    try {
      const params: Record<string, string> = {};
      if (typeFilter) params.entryType = typeFilter;
      const res = await stockEntryAPI.getAll(params);
      setEntries(res.data.entries);
    } catch (error) {
      toast.error("Failed to load entries");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEntries();
  }, [typeFilter]);

  return (
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <DashboardLayout>
        <div className="card">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
            <h2 className="text-lg font-semibold text-gray-900">All Stock Entries</h2>
            <select
              className="input-field sm:w-48"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="">All Types</option>
              <option value="INWARD">Inward</option>
              <option value="OUTWARD">Outward</option>
            </select>
          </div>

          {loading ? (
            <div className="text-center py-8 text-gray-500">Loading...</div>
          ) : entries.length === 0 ? (
            <div className="text-center py-8 text-gray-500">No stock entries found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-500 border-b">
                    <th className="pb-3 font-medium">Item</th>
                    <th className="pb-3 font-medium">Category</th>
                    <th className="pb-3 font-medium">Type</th>
                    <th className="pb-3 font-medium">Quantity</th>
                    <th className="pb-3 font-medium">Performed By</th>
                    <th className="pb-3 font-medium">Remarks</th>
                    <th className="pb-3 font-medium">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {entries.map((entry) => (
                    <tr key={entry._id} className="hover:bg-gray-50">
                      <td className="py-3 font-medium">{entry.item?.itemName}</td>
                      <td className="py-3 text-gray-500">{entry.item?.category}</td>
                      <td className="py-3">
                        <span className={`badge ${entry.entryType === "INWARD" ? "bg-green-100 text-green-800" : "bg-orange-100 text-orange-800"}`}>
                          {entry.entryType}
                        </span>
                      </td>
                      <td className="py-3">{entry.quantity} {entry.item?.unit}</td>
                      <td className="py-3 text-gray-500">{entry.performedBy?.name}</td>
                      <td className="py-3 text-gray-400 max-w-xs truncate">{entry.remarks || "—"}</td>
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

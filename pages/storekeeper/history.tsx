import { useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import ProtectedRoute from "@/components/ProtectedRoute";
import { stockEntryAPI } from "@/services/api";
import { StockEntry } from "@/types";
import toast from "react-hot-toast";

export default function HistoryPage() {
  const [entries, setEntries] = useState<StockEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEntries = async () => {
      try {
        const res = await stockEntryAPI.getMyEntries();
        setEntries(res.data.entries);
      } catch (error) {
        toast.error("Failed to load history");
      } finally {
        setLoading(false);
      }
    };
    fetchEntries();
  }, []);

  return (
    <ProtectedRoute allowedRoles={["STOREKEEPER"]}>
      <DashboardLayout>
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">My Entry History</h2>

          {loading ? (
            <div className="text-center py-8 text-gray-500">Loading...</div>
          ) : entries.length === 0 ? (
            <div className="text-center py-8 text-gray-500">No entries recorded yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-500 border-b">
                    <th className="pb-3 font-medium">Item</th>
                    <th className="pb-3 font-medium">Category</th>
                    <th className="pb-3 font-medium">Type</th>
                    <th className="pb-3 font-medium">Quantity</th>
                    <th className="pb-3 font-medium">Location</th>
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
                      <td className="py-3 text-gray-500">{entry.item?.location}</td>
                      <td className="py-3 text-gray-400 max-w-xs truncate">{entry.remarks || "—"}</td>
                      <td className="py-3 text-gray-500 whitespace-nowrap">
                        {new Date(entry.createdAt).toLocaleString()}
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

import { useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import ProtectedRoute from "@/components/ProtectedRoute";
import { auditLogAPI } from "@/services/api";
import { AuditLog } from "@/types";
import toast from "react-hot-toast";

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [entityFilter, setEntityFilter] = useState("");

  const fetchLogs = async () => {
    try {
      const params: Record<string, string> = {};
      if (entityFilter) params.entity = entityFilter;
      const res = await auditLogAPI.getAll(params);
      setLogs(res.data.logs);
    } catch (error) {
      toast.error("Failed to load audit logs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [entityFilter]);

  const getActionBadge = (action: string) => {
    if (action.includes("CREATE") || action.includes("INWARD")) return "bg-green-100 text-green-800";
    if (action.includes("DELETE") || action.includes("DEACTIVAT")) return "bg-red-100 text-red-800";
    if (action.includes("UPDATE") || action.includes("CHANGE")) return "bg-blue-100 text-blue-800";
    if (action.includes("OUTWARD")) return "bg-orange-100 text-orange-800";
    return "bg-gray-100 text-gray-800";
  };

  return (
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <DashboardLayout>
        <div className="card">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
            <h2 className="text-lg font-semibold text-gray-900">Audit Logs</h2>
            <select
              className="input-field sm:w-48"
              value={entityFilter}
              onChange={(e) => setEntityFilter(e.target.value)}
            >
              <option value="">All Entities</option>
              <option value="USER">Users</option>
              <option value="INVENTORY">Inventory</option>
              <option value="STOCK_ENTRY">Stock Entries</option>
            </select>
          </div>

          {loading ? (
            <div className="text-center py-8 text-gray-500">Loading...</div>
          ) : logs.length === 0 ? (
            <div className="text-center py-8 text-gray-500">No audit logs found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-500 border-b">
                    <th className="pb-3 font-medium">Action</th>
                    <th className="pb-3 font-medium">Entity</th>
                    <th className="pb-3 font-medium">Performed By</th>
                    <th className="pb-3 font-medium">Details</th>
                    <th className="pb-3 font-medium">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {logs.map((log) => (
                    <tr key={log._id} className="hover:bg-gray-50">
                      <td className="py-3">
                        <span className={`badge ${getActionBadge(log.action)}`}>
                          {log.action}
                        </span>
                      </td>
                      <td className="py-3 text-gray-500">{log.entity}</td>
                      <td className="py-3">
                        <p className="font-medium">{log.performedBy?.name}</p>
                        <p className="text-xs text-gray-400">{log.performedBy?.role}</p>
                      </td>
                      <td className="py-3 text-gray-400 max-w-xs truncate text-xs">
                        {JSON.stringify(log.details)}
                      </td>
                      <td className="py-3 text-gray-500 whitespace-nowrap">
                        {new Date(log.createdAt).toLocaleString()}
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

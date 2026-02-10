import { useEffect, useState, FormEvent } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import ProtectedRoute from "@/components/ProtectedRoute";
import { inventoryAPI, stockEntryAPI } from "@/services/api";
import { InventoryItem } from "@/types";
import toast from "react-hot-toast";

export default function StockEntryPage() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    item: "",
    entryType: "INWARD" as "INWARD" | "OUTWARD",
    quantity: 1,
    remarks: "",
  });

  useEffect(() => {
    const fetchItems = async () => {
      try {
        const res = await inventoryAPI.getAll();
        setItems(res.data.items);
      } catch (error) {
        toast.error("Failed to load items");
      } finally {
        setLoading(false);
      }
    };
    fetchItems();
  }, []);

  const selectedItem = items.find((i) => i._id === form.item);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.item) {
      toast.error("Please select an item");
      return;
    }
    setSubmitting(true);
    try {
      await stockEntryAPI.create(form);
      toast.success(`Stock ${form.entryType.toLowerCase()} recorded successfully!`);
      setForm({ item: "", entryType: "INWARD", quantity: 1, remarks: "" });
      // Refresh items to get updated quantities
      const res = await inventoryAPI.getAll();
      setItems(res.data.items);
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to record entry");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ProtectedRoute allowedRoles={["STOREKEEPER"]}>
      <DashboardLayout>
        <div className="max-w-2xl mx-auto">
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-6">New Stock Entry</h2>

            {loading ? (
              <div className="text-center py-8 text-gray-500">Loading items...</div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Entry Type Toggle */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Entry Type</label>
                  <div className="flex space-x-4">
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, entryType: "INWARD" })}
                      className={`flex-1 py-3 rounded-lg font-medium transition-colors border-2 ${
                        form.entryType === "INWARD"
                          ? "border-green-500 bg-green-50 text-green-700"
                          : "border-gray-200 text-gray-500 hover:border-gray-300"
                      }`}
                    >
                      ↓ INWARD (Stock In)
                    </button>
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, entryType: "OUTWARD" })}
                      className={`flex-1 py-3 rounded-lg font-medium transition-colors border-2 ${
                        form.entryType === "OUTWARD"
                          ? "border-orange-500 bg-orange-50 text-orange-700"
                          : "border-gray-200 text-gray-500 hover:border-gray-300"
                      }`}
                    >
                      ↑ OUTWARD (Stock Out)
                    </button>
                  </div>
                </div>

                {/* Item Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Select Item</label>
                  <select
                    className="input-field"
                    value={form.item}
                    onChange={(e) => setForm({ ...form, item: e.target.value })}
                    required
                  >
                    <option value="">-- Choose an item --</option>
                    {items.map((item) => (
                      <option key={item._id} value={item._id}>
                        {item.itemName} — {item.category} ({item.quantity} {item.unit} available)
                      </option>
                    ))}
                  </select>
                </div>

                {/* Selected Item Info */}
                {selectedItem && (
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div>
                        <span className="text-gray-500">Current Stock:</span>
                        <span className="ml-2 font-medium">
                          {selectedItem.quantity} {selectedItem.unit}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-500">Location:</span>
                        <span className="ml-2 font-medium">{selectedItem.location}</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Quantity */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
                  <input
                    type="number"
                    className="input-field"
                    value={form.quantity}
                    onChange={(e) => setForm({ ...form, quantity: parseInt(e.target.value) || 1 })}
                    min={1}
                    required
                  />
                </div>

                {/* Remarks */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Remarks (optional)</label>
                  <textarea
                    className="input-field"
                    rows={3}
                    placeholder="Add any notes about this entry..."
                    value={form.remarks}
                    onChange={(e) => setForm({ ...form, remarks: e.target.value })}
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className={`w-full py-3 rounded-lg font-medium text-white transition-colors ${
                    form.entryType === "INWARD"
                      ? "bg-green-600 hover:bg-green-700"
                      : "bg-orange-600 hover:bg-orange-700"
                  } disabled:opacity-50`}
                >
                  {submitting
                    ? "Recording..."
                    : `Record ${form.entryType} Entry`}
                </button>
              </form>
            )}
          </div>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}

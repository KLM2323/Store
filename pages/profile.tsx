import { useAuth } from "@/context/AuthContext";
import DashboardLayout from "@/components/DashboardLayout";
import ProtectedRoute from "@/components/ProtectedRoute";
import { HiOutlineUser, HiOutlineMail, HiOutlineShieldCheck } from "react-icons/hi";

export default function ProfilePage() {
  const { user } = useAuth();

  return (
    <ProtectedRoute allowedRoles={["ADMIN", "STOREKEEPER", "EMPLOYEE"]}>
      <DashboardLayout>
        <div className="max-w-2xl mx-auto">
          <div className="card">
            <div className="flex items-center space-x-4 mb-6">
              <div className="w-20 h-20 bg-primary-100 rounded-full flex items-center justify-center">
                <HiOutlineUser className="text-primary-600" size={40} />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">{user?.name}</h2>
                <p className="text-gray-500">{user?.email}</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                <HiOutlineUser className="text-gray-400" size={20} />
                <div>
                  <p className="text-xs text-gray-500">Full Name</p>
                  <p className="font-medium">{user?.name}</p>
                </div>
              </div>
              <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                <HiOutlineMail className="text-gray-400" size={20} />
                <div>
                  <p className="text-xs text-gray-500">Email Address</p>
                  <p className="font-medium">{user?.email}</p>
                </div>
              </div>
              <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                <HiOutlineShieldCheck className="text-gray-400" size={20} />
                <div>
                  <p className="text-xs text-gray-500">Role</p>
                  <p className="font-medium">{user?.role}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}

import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/router";
import { useEffect, ReactNode } from "react";
import { Role } from "@/types";

interface Props {
  children: ReactNode;
  allowedRoles: Role[];
}

export default function ProtectedRoute({ children, allowedRoles }: Props) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    } else if (!loading && user && !allowedRoles.includes(user.role)) {
      // Redirect to their own dashboard
      switch (user.role) {
        case "ADMIN":
          router.push("/admin/dashboard");
          break;
        case "STOREKEEPER":
          router.push("/storekeeper/dashboard");
          break;
        case "EMPLOYEE":
          router.push("/employee/dashboard");
          break;
      }
    }
  }, [user, loading, router, allowedRoles]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!user || !allowedRoles.includes(user.role)) {
    return null;
  }

  return <>{children}</>;
}

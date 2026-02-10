interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  color: "blue" | "green" | "red" | "orange" | "purple";
  subtitle?: string;
}

const colorMap = {
  blue: "bg-blue-50 text-blue-600 border-blue-200",
  green: "bg-green-50 text-green-600 border-green-200",
  red: "bg-red-50 text-red-600 border-red-200",
  orange: "bg-orange-50 text-orange-600 border-orange-200",
  purple: "bg-purple-50 text-purple-600 border-purple-200",
};

const iconBgMap = {
  blue: "bg-blue-100",
  green: "bg-green-100",
  red: "bg-red-100",
  orange: "bg-orange-100",
  purple: "bg-purple-100",
};

export default function StatCard({ title, value, icon, color, subtitle }: StatCardProps) {
  return (
    <div className={`card border ${colorMap[color]}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className="text-2xl font-bold mt-1">{value}</p>
          {subtitle && <p className="text-xs text-gray-400 mt-1">{subtitle}</p>}
        </div>
        <div className={`p-3 rounded-lg ${iconBgMap[color]}`}>{icon}</div>
      </div>
    </div>
  );
}

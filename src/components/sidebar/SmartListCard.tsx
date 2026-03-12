"use client";

interface SmartListCardProps {
  name: string;
  icon: string;
  color: string;
  count: number;
  isActive: boolean;
  onClick: () => void;
}

export function SmartListCard({ name, icon, color, count, isActive, onClick }: SmartListCardProps) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-start p-3 rounded-xl transition-colors duration-150
        ${isActive ? "bg-white shadow-sm" : "bg-white/60 hover:bg-white/80"}`}
    >
      <div className="flex items-center justify-between w-full mb-1">
        <div
          className="w-7 h-7 rounded-full flex items-center justify-center text-white text-sm"
          style={{ backgroundColor: color }}
        >
          {icon}
        </div>
        <span className="text-2xl font-bold text-gray-900">{count}</span>
      </div>
      <span className="text-xs font-medium text-gray-500">{name}</span>
    </button>
  );
}

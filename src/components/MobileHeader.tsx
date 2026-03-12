"use client";

interface MobileHeaderProps {
  title: string;
  onMenuToggle: () => void;
  showBack?: boolean;
  onBack?: () => void;
}

export function MobileHeader({ title, onMenuToggle, showBack, onBack }: MobileHeaderProps) {
  return (
    <div className="flex items-center justify-between px-4 py-3 bg-white/80 backdrop-blur-sm border-b border-gray-200 lg:hidden">
      {showBack ? (
        <button onClick={onBack} className="text-blue-500 text-sm">
          ← 뒤로
        </button>
      ) : (
        <button onClick={onMenuToggle} className="text-gray-600 text-xl">
          ☰
        </button>
      )}
      <h1 className="text-sm font-semibold">{title}</h1>
      <div className="w-8" />
    </div>
  );
}

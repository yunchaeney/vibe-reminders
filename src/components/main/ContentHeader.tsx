"use client";

interface ContentHeaderProps {
  title: string;
  color: string;
  count: number;
}

export function ContentHeader({ title, color, count }: ContentHeaderProps) {
  return (
    <div className="px-4 pt-6 pb-3">
      <div className="flex items-baseline gap-3">
        <h1 className="text-3xl font-bold" style={{ color }}>
          {title}
        </h1>
        {count > 0 && (
          <span className="text-3xl font-bold text-gray-400">{count}</span>
        )}
      </div>
    </div>
  );
}

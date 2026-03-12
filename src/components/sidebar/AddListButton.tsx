"use client";

interface AddListButtonProps {
  onClick: () => void;
}

export function AddListButton({ onClick }: AddListButtonProps) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-2 px-3 py-2 text-sm text-blue-500 hover:bg-gray-200/60 rounded-lg transition-colors"
    >
      <span className="text-lg">+</span>
      <span>리스트 추가</span>
    </button>
  );
}

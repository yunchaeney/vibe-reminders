"use client";

interface DeleteConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function DeleteConfirmModal({ isOpen, title, message, onConfirm, onCancel }: DeleteConfirmModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onCancel} />
      <div className="relative bg-white rounded-2xl w-[280px] shadow-xl overflow-hidden">
        <div className="p-5 text-center">
          <h3 className="text-base font-semibold mb-1">{title}</h3>
          <p className="text-sm text-gray-500">{message}</p>
        </div>
        <div className="border-t border-gray-200 flex">
          <button
            onClick={onCancel}
            className="flex-1 py-3 text-sm text-blue-500 font-medium border-r border-gray-200 hover:bg-gray-50"
          >
            취소
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 py-3 text-sm text-red-500 font-semibold hover:bg-gray-50"
          >
            삭제
          </button>
        </div>
      </div>
    </div>
  );
}

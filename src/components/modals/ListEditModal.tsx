"use client";

import { useState, useEffect } from "react";
import { LIST_COLORS, LIST_ICONS } from "@/lib/constants";
import type { List } from "@/hooks/useLists";

interface ListEditModalProps {
  list: List | null;
  isOpen: boolean;
  onSave: (data: { name: string; color: string; icon: string }) => void;
  onClose: () => void;
}

export function ListEditModal({ list, isOpen, onSave, onClose }: ListEditModalProps) {
  const [name, setName] = useState("");
  const [color, setColor] = useState<string>(LIST_COLORS[5].value);
  const [icon, setIcon] = useState<string>(LIST_ICONS[0]);

  useEffect(() => {
    if (list) {
      setName(list.name);
      setColor(list.color);
      setIcon(list.icon);
    } else {
      setName("");
      setColor(LIST_COLORS[5].value);
      setIcon(LIST_ICONS[0]);
    }
  }, [list, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave({ name: name.trim(), color, icon });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded-2xl w-[340px] max-h-[80vh] overflow-y-auto shadow-xl">
        <form onSubmit={handleSubmit}>
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
            <button type="button" onClick={onClose} className="text-blue-500 text-sm">
              취소
            </button>
            <h3 className="text-sm font-semibold">
              {list ? "리스트 수정" : "새로운 리스트"}
            </h3>
            <button
              type="submit"
              disabled={!name.trim()}
              className="text-blue-500 text-sm font-semibold disabled:opacity-40"
            >
              {list ? "완료" : "생성"}
            </button>
          </div>

          <div className="p-4 space-y-4">
            <div className="flex justify-center">
              <div
                className="w-20 h-20 rounded-full flex items-center justify-center text-3xl"
                style={{ backgroundColor: color }}
              >
                <span>{icon}</span>
              </div>
            </div>

            <input
              autoFocus
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="리스트 이름"
              className="w-full text-center text-lg bg-gray-100 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
            />

            <div>
              <h4 className="text-xs text-gray-500 mb-2">색상</h4>
              <div className="grid grid-cols-6 gap-2">
                {LIST_COLORS.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    onClick={() => setColor(c.value)}
                    className={`w-10 h-10 rounded-full transition-transform ${
                      color === c.value ? "ring-2 ring-offset-2 ring-blue-500 scale-110" : ""
                    }`}
                    style={{ backgroundColor: c.value }}
                  />
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-xs text-gray-500 mb-2">아이콘</h4>
              <div className="grid grid-cols-5 gap-2">
                {LIST_ICONS.map((i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setIcon(i)}
                    className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl transition-all
                      ${icon === i ? "bg-gray-200 ring-2 ring-blue-500" : "bg-gray-100 hover:bg-gray-200"}`}
                  >
                    {i}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

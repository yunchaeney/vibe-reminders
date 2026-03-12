"use client";

import { SmartListGrid } from "./SmartListGrid";
import { ListItem } from "./ListItem";
import { AddListButton } from "./AddListButton";
import type { SmartListType } from "@/lib/constants";
import type { SmartListCounts } from "@/hooks/useCounts";
import type { List } from "@/hooks/useLists";

export type ActiveView =
  | { type: "smart"; smart: SmartListType }
  | { type: "list"; listId: string };

interface SidebarProps {
  lists: List[];
  counts: SmartListCounts;
  activeView: ActiveView;
  isOpen: boolean;
  onSelectSmart: (smart: SmartListType) => void;
  onSelectList: (listId: string) => void;
  onAddList: () => void;
  onEditList: (list: List) => void;
  onClose: () => void;
}

export function Sidebar({
  lists,
  counts,
  activeView,
  isOpen,
  onSelectSmart,
  onSelectList,
  onAddList,
  onEditList,
  onClose,
}: SidebarProps) {
  return (
    <>
      {/* 모바일 오버레이 */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/30 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed top-0 left-0 h-full w-[260px] bg-[#F2F2F7] z-50 flex flex-col
          transition-transform duration-300 ease-out
          lg:relative lg:translate-x-0
          ${isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}
      >
        <div className="flex-1 overflow-y-auto pt-2">
          <SmartListGrid
            counts={counts}
            activeView={activeView}
            onSelect={(smart) => {
              onSelectSmart(smart);
              onClose();
            }}
          />

          <div className="px-3 mt-2">
            <div className="border-t border-gray-300/50" />
          </div>

          <div className="px-3 mt-3">
            <h3 className="text-xs font-semibold text-gray-500 uppercase px-1 mb-1">
              나의 리스트
            </h3>
            <div className="space-y-0.5">
              {lists.map((list) => (
                <ListItem
                  key={list.id}
                  list={list}
                  isActive={activeView.type === "list" && activeView.listId === list.id}
                  onClick={() => {
                    onSelectList(list.id);
                    onClose();
                  }}
                  onEdit={() => onEditList(list)}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="p-3 border-t border-gray-300/50">
          <AddListButton onClick={onAddList} />
        </div>
      </aside>
    </>
  );
}

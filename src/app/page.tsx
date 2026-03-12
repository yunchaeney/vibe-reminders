"use client";

import { useState, useCallback } from "react";
import { Sidebar, type ActiveView } from "@/components/sidebar/Sidebar";
import { MainContent } from "@/components/main/MainContent";
import { ReminderDetail } from "@/components/detail/ReminderDetail";
import { ListEditModal } from "@/components/modals/ListEditModal";
import { DeleteConfirmModal } from "@/components/modals/DeleteConfirmModal";
import { MobileHeader } from "@/components/MobileHeader";
import { Toast } from "@/components/Toast";
import { useLists, type List } from "@/hooks/useLists";
import { useReminders } from "@/hooks/useReminders";
import { useCounts } from "@/hooks/useCounts";
import { SMART_LISTS, type SmartListType } from "@/lib/constants";

export default function Home() {
  const [activeView, setActiveView] = useState<ActiveView>({ type: "smart", smart: "all" });
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedReminderId, setSelectedReminderId] = useState<string | null>(null);

  const [listModalOpen, setListModalOpen] = useState(false);
  const [editingList, setEditingList] = useState<List | null>(null);
  const [deleteModal, setDeleteModal] = useState<{ open: boolean; list: List | null }>({
    open: false,
    list: null,
  });

  const [toast, setToast] = useState<string | null>(null);

  const { lists, fetchLists, createList, updateList, deleteList } = useLists();
  const { counts, fetchCounts } = useCounts();

  const fetchParams =
    activeView.type === "smart"
      ? { smart: activeView.smart }
      : { listId: activeView.listId };

  const { reminders, fetchReminders, createReminder, updateReminder, deleteReminder } =
    useReminders(fetchParams);

  const currentTitle =
    activeView.type === "smart"
      ? SMART_LISTS[activeView.smart].name
      : lists.find((l) => l.id === activeView.listId)?.name || "";

  const currentColor =
    activeView.type === "smart"
      ? SMART_LISTS[activeView.smart].color
      : lists.find((l) => l.id === activeView.listId)?.color || "#007AFF";

  const currentListId =
    activeView.type === "list" ? activeView.listId : null;

  const selectedReminder = reminders.find((r) => r.id === selectedReminderId) || null;

  const refreshAll = useCallback(async () => {
    await Promise.all([fetchLists(), fetchCounts(), fetchReminders()]);
  }, [fetchLists, fetchCounts, fetchReminders]);

  const withToast = async (fn: () => Promise<void>, errorMsg: string) => {
    try {
      await fn();
    } catch {
      setToast(errorMsg);
    }
  };

  const handleToggleComplete = async (id: string, currentState: number) => {
    await withToast(async () => {
      await updateReminder(id, { is_completed: currentState ? 0 : 1 });
      await refreshAll();
    }, "완료 처리 실패");
  };

  const handleAddReminder = async (title: string) => {
    if (!currentListId) return;
    await withToast(async () => {
      await createReminder(currentListId, title);
      await refreshAll();
    }, "리마인더 생성 실패");
  };

  const handleUpdateReminder = async (id: string, data: any) => {
    await withToast(async () => {
      await updateReminder(id, data);
      await refreshAll();
    }, "리마인더 수정 실패");
  };

  const handleDeleteReminder = async (id: string) => {
    setSelectedReminderId(null);
    await withToast(async () => {
      await deleteReminder(id);
      await refreshAll();
    }, "리마인더 삭제 실패");
  };

  const handleSaveList = async (data: { name: string; color: string; icon: string }) => {
    await withToast(async () => {
      if (editingList) {
        await updateList(editingList.id, data);
      } else {
        await createList(data.name, data.color, data.icon);
      }
      setListModalOpen(false);
      setEditingList(null);
      await refreshAll();
    }, "리스트 저장 실패");
  };

  const handleDeleteList = async () => {
    if (!deleteModal.list) return;
    const listId = deleteModal.list.id;
    setDeleteModal({ open: false, list: null });

    if (activeView.type === "list" && activeView.listId === listId) {
      setActiveView({ type: "smart", smart: "all" });
    }

    await withToast(async () => {
      await deleteList(listId);
      await refreshAll();
    }, "리스트 삭제 실패");
  };

  return (
    <div className="h-dvh flex flex-col">
      <MobileHeader
        title={currentTitle}
        onMenuToggle={() => setSidebarOpen(true)}
      />

      <div className="flex-1 flex overflow-hidden">
        <Sidebar
          lists={lists}
          counts={counts}
          activeView={activeView}
          isOpen={sidebarOpen}
          onSelectSmart={(smart) => {
            setActiveView({ type: "smart", smart });
            setSelectedReminderId(null);
          }}
          onSelectList={(listId) => {
            setActiveView({ type: "list", listId });
            setSelectedReminderId(null);
          }}
          onAddList={() => {
            setEditingList(null);
            setListModalOpen(true);
          }}
          onEditList={(list) => {
            setEditingList(list);
            setListModalOpen(true);
          }}
          onClose={() => setSidebarOpen(false)}
        />

        <MainContent
          title={currentTitle}
          color={currentColor}
          reminders={reminders}
          selectedReminderId={selectedReminderId}
          currentListId={currentListId}
          groupByDate={activeView.type === "smart" && activeView.smart === "completed"}
          onSelectReminder={setSelectedReminderId}
          onToggleComplete={handleToggleComplete}
          onAddReminder={handleAddReminder}
        />

        {selectedReminder && (
          <ReminderDetail
            reminder={selectedReminder}
            onUpdate={handleUpdateReminder}
            onDelete={handleDeleteReminder}
            onClose={() => setSelectedReminderId(null)}
          />
        )}
      </div>

      <ListEditModal
        list={editingList}
        isOpen={listModalOpen}
        onSave={handleSaveList}
        onClose={() => {
          setListModalOpen(false);
          setEditingList(null);
        }}
      />

      <DeleteConfirmModal
        isOpen={deleteModal.open}
        title="리스트 삭제"
        message={
          deleteModal.list
            ? `"${deleteModal.list.name}" 리스트와 ${deleteModal.list.reminder_count}개의 리마인더가 삭제됩니다.`
            : ""
        }
        onConfirm={handleDeleteList}
        onCancel={() => setDeleteModal({ open: false, list: null })}
      />

      <Toast message={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}

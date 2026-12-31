// app/admin/messages/page.tsx
"use client";

import { useEffect, useState } from "react";
import { DataTable, Column } from "@/components/admin/DataTable";
import { adminMessagesApi } from "@/lib/api";
import type { ContactMessage, MessageStatus } from "@/lib/types";

const statusOptions: MessageStatus[] = ["new", "read", "archived"];

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [filter, setFilter] = useState<MessageStatus | "all">("all");

  async function refresh() {
    setMessages(await adminMessagesApi.list(filter === "all" ? undefined : filter).catch(() => []));
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  async function handleStatusChange(id: number, status: MessageStatus) {
    await adminMessagesApi.updateStatus(id, status);
    await refresh();
  }

  async function handleDelete(id: number) {
    if (!confirm("Delete this message?")) return;
    await adminMessagesApi.remove(id);
    await refresh();
  }

  const columns: Column<ContactMessage>[] = [
    { header: "From", render: (m) => `${m.name} <${m.email}>` },
    { header: "Subject", render: (m) => m.subject || "—" },
    { header: "Message", render: (m) => <span className="line-clamp-2 max-w-xs">{m.message}</span> },
    { header: "Received", render: (m) => new Date(m.created_at).toLocaleDateString() },
    {
      header: "Status",
      render: (m) => (
        <select
          value={m.status}
          onChange={(e) => handleStatusChange(m.id, e.target.value as MessageStatus)}
          className="rounded-lg border border-border bg-white px-2 py-1 text-sm"
        >
          {statusOptions.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      ),
    },
    {
      header: "Actions",
      render: (m) => (
        <button onClick={() => handleDelete(m.id)} className="text-red-600 hover:underline">
          Delete
        </button>
      ),
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold text-ink">Messages</h1>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value as MessageStatus | "all")}
          className="rounded-lg border border-border bg-white px-3 py-2 text-sm"
        >
          <option value="all">All</option>
          {statusOptions.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-6">
        <DataTable columns={columns} rows={messages} rowKey={(m) => m.id} emptyMessage="No messages." />
      </div>
    </div>
  );
}

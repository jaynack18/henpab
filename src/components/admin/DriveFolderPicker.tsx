"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ChevronRight, Folder, FolderOpen, Loader2, Search, X } from "lucide-react";
import type { DriveFolderItem } from "@/lib/types";

interface DriveFolderPickerProps {
  onSelect: (folder: DriveFolderItem) => void;
  onClose: () => void;
}

export function DriveFolderPicker({ onSelect, onClose }: DriveFolderPickerProps) {
  const [breadcrumbs, setBreadcrumbs] = useState<Array<{ id: string; name: string }>>([
    { id: "root", name: "My Drive" },
  ]);
  const [folders, setFolders] = useState<DriveFolderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const currentFolder = breadcrumbs[breadcrumbs.length - 1];

  const loadFolders = useCallback(async (parentId: string, query: string) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (query.trim()) {
        params.set("q", query.trim());
      } else {
        params.set("parentId", parentId);
      }
      const res = await fetch(`/api/drive/folders?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "ไม่สามารถโหลดโฟลเดอร์จาก Google Drive ได้");
        setFolders([]);
        return;
      }
      setFolders(data.folders || []);
    } catch {
      setError("ไม่สามารถเชื่อมต่อ Google Drive ได้");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFolders(currentFolder.id, "");
  }, [currentFolder.id, loadFolders]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadFolders(currentFolder.id, search);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm">
      <div className="flex max-h-[85vh] w-full max-w-2xl flex-col border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[var(--border)] px-6 py-4">
          <div>
            <h2 className="font-editorial text-2xl font-normal">เลือกโฟลเดอร์จาก Google Drive</h2>
            <p className="text-xs text-[var(--muted)]">
              ดับเบิลคลิกหรือกดเปิดเพื่อดูโฟลเดอร์ย่อย (โฟลเดอร์ย่อยจะกลายเป็นหมวดหมู่ในแกลเลอรีอัตโนมัติ)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-[var(--border)] p-1.5 text-[var(--muted)] hover:text-[var(--text)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--bg)] px-6 py-3">
          <div className="flex flex-wrap items-center gap-1 text-xs">
            {breadcrumbs.map((crumb, idx) => (
              <React.Fragment key={crumb.id}>
                {idx > 0 && <ChevronRight className="h-3.5 w-3.5 text-[var(--muted)]" />}
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setBreadcrumbs(breadcrumbs.slice(0, idx + 1));
                  }}
                  className={`px-1.5 py-0.5 transition hover:text-[var(--accent)] ${
                    idx === breadcrumbs.length - 1 ? "font-medium" : "text-[var(--muted)]"
                  }`}
                >
                  {crumb.name}
                </button>
              </React.Fragment>
            ))}
          </div>

          <form onSubmit={handleSearchSubmit} className="flex items-center gap-1.5">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--muted)]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="ค้นหาชื่อโฟลเดอร์..."
                className="border border-[var(--border)] bg-[var(--surface)] py-1.5 pl-8 pr-3 text-xs outline-none focus:border-[var(--accent)]"
              />
            </div>
            <button
              type="submit"
              className="border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs hover:border-[var(--accent)]"
            >
              ค้นหา
            </button>
          </form>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {loading ? (
            <div className="flex items-center justify-center py-16 text-xs text-[var(--muted)]">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              กำลังโหลดโฟลเดอร์...
            </div>
          ) : error ? (
            <div className="border border-red-500/30 bg-red-500/10 p-4 text-xs text-red-500">
              {error}
            </div>
          ) : folders.length === 0 ? (
            <div className="py-16 text-center text-xs text-[var(--muted)]">
              ไม่พบโฟลเดอร์ในตำแหน่งนี้
            </div>
          ) : (
            <div className="divide-y divide-[var(--border)] border border-[var(--border)]">
              {folders.map((folder) => (
                <div
                  key={folder.id}
                  className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-[var(--bg)]"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setSearch("");
                      setBreadcrumbs((prev) => [...prev, { id: folder.id, name: folder.name }]);
                    }}
                    className="flex min-w-0 flex-1 items-center gap-3 text-left text-sm"
                  >
                    <Folder className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                    <span className="truncate">{folder.name}</span>
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSearch("");
                        setBreadcrumbs((prev) => [...prev, { id: folder.id, name: folder.name }]);
                      }}
                      className="inline-flex items-center gap-1 border border-[var(--border)] px-2.5 py-1 text-xs text-[var(--muted)] hover:text-[var(--text)]"
                    >
                      <FolderOpen className="h-3.5 w-3.5" />
                      <span>เปิด</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelect(folder)}
                      className="bg-[var(--text)] px-3 py-1 text-xs font-medium text-[var(--bg)] hover:opacity-90"
                    >
                      เลือกโฟลเดอร์นี้
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

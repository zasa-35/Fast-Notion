"use client";

import { useState, useEffect, FormEvent, useRef } from "react";

export default function Home() {
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [status, setStatus] = useState("");
  const [statusOptions, setStatusOptions] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const titleRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch("/api/tasks")
      .then((res) => res.json())
      .then((data) => {
        if (data.statusOptions) {
          setStatusOptions(data.statusOptions);
        }
      })
      .catch(() => {});
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;

    setSubmitting(true);
    setMessage(null);

    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          dueDate: dueDate || undefined,
          status: status || undefined,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setMessage({ type: "success", text: "追加しました" });
        setTitle("");
        setDueDate("");
        setStatus("");
        titleRef.current?.focus();
        setTimeout(() => setMessage(null), 2500);
      } else {
        setMessage({
          type: "error",
          text: data.error || "エラーが発生しました",
        });
      }
    } catch {
      setMessage({ type: "error", text: "通信エラー" });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col min-h-dvh bg-[#f7f7f7] dark:bg-[#0a0a0a]">
      {/* Top bar */}
      <header className="sticky top-0 z-10 backdrop-blur-xl bg-[#f7f7f7]/80 dark:bg-[#0a0a0a]/80 border-b border-black/5 dark:border-white/5 px-5 pt-[max(env(safe-area-inset-top),12px)] pb-3">
        <h1 className="text-lg font-bold text-center text-slate-900 dark:text-zinc-50">
          タスク追加
        </h1>
      </header>

      {/* Main */}
      <main className="flex-1 px-4 pt-5 pb-[max(env(safe-area-inset-bottom),20px)]">
        {/* Toast */}
        {message && (
          <div
            className={`mb-4 flex items-center gap-2.5 px-4 py-3 rounded-2xl text-[13px] font-medium transition-all ${
              message.type === "success"
                ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                : "bg-red-500/10 text-red-600 dark:text-red-400"
            }`}
          >
            {message.type === "success" ? (
              <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            ) : (
              <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            )}
            {message.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          {/* タスク名 */}
          <div className="bg-white dark:bg-zinc-800/60 rounded-2xl">
            <input
              ref={titleRef}
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="タスクを入力..."
              required
              autoFocus
              className="w-full px-4 py-4 text-[16px] bg-transparent rounded-2xl focus:outline-none placeholder:text-slate-300 dark:placeholder:text-zinc-600 text-slate-900 dark:text-zinc-100"
            />
          </div>

          {/* 日付 & ステータス */}
          <div className="bg-white dark:bg-zinc-800/60 rounded-2xl divide-y divide-black/5 dark:divide-white/5">
            <div className="flex items-center justify-between px-4 py-3.5">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center">
                  <svg className="w-[18px] h-[18px] text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <span className="text-[15px] text-slate-700 dark:text-zinc-300">日付</span>
              </div>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="text-[15px] bg-transparent text-right text-slate-500 dark:text-zinc-400 focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between px-4 py-3.5">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center">
                  <svg className="w-[18px] h-[18px] text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A2 2 0 013 12V7a4 4 0 014-4z" />
                  </svg>
                </div>
                <span className="text-[15px] text-slate-700 dark:text-zinc-300">ステータス</span>
              </div>
              {statusOptions.length > 0 ? (
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="text-[15px] bg-transparent text-right text-slate-500 dark:text-zinc-400 focus:outline-none appearance-none pr-0"
                >
                  <option value="">未選択</option>
                  {statusOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  placeholder="未選択"
                  className="text-[15px] bg-transparent text-right text-slate-500 dark:text-zinc-400 focus:outline-none w-24"
                />
              )}
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={submitting || !title.trim()}
            className="w-full py-4 bg-black dark:bg-white text-white dark:text-black text-[16px] font-semibold rounded-2xl active:opacity-70 disabled:opacity-25 disabled:active:opacity-25 transition-opacity"
          >
            {submitting ? (
              <span className="inline-flex items-center gap-2">
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                追加中...
              </span>
            ) : (
              "追加する"
            )}
          </button>
        </form>
      </main>
    </div>
  );
}

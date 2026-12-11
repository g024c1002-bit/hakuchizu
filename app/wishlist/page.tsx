"use client";

import { useEffect, useState, type FormEvent } from "react";
import { addWish, deleteWish, loadData, updateWish } from "@/lib/store";
import type { WishCategory, WishPlace } from "@/lib/types";

const CATEGORIES: WishCategory[] = ["観光", "食事", "カフェ", "宿泊", "その他"];
const CATEGORY_COLORS: Record<WishCategory, string> = {
  観光: "#A85D4E",
  食事: "#B99B6B",
  カフェ: "#81907A",
  宿泊: "#647F8C",
  その他: "#97879B",
};
const inputClass = "mt-2 w-full min-w-0 rounded-xl border border-[#DDD2C0] bg-[#FFFDF7] px-4 py-3 text-[#4A443E] outline-none transition placeholder:text-[#B0A698] focus:border-[#9A8F80] focus:ring-2 focus:ring-[#DDD2C0]/60";
type WishValues = Pick<WishPlace, "name" | "area" | "category" | "memo">;

function WishForm({
  initial,
  onSave,
  onCancel,
}: {
  initial?: WishPlace;
  onSave: (values: WishValues) => void;
  onCancel?: () => void;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [area, setArea] = useState(initial?.area ?? "");
  const [category, setCategory] = useState<WishCategory>(initial?.category ?? "観光");
  const [memo, setMemo] = useState(initial?.memo ?? "");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSave({
      name: name.trim(),
      area: area.trim(),
      category,
      memo: memo.trim() || undefined,
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <label className="block min-w-0 text-sm font-medium">
        場所の名前
        <input required maxLength={100} value={name} onChange={(event) => setName(event.target.value)} placeholder="例：いつか行きたい場所" className={inputClass} />
      </label>
      <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="block min-w-0 text-sm font-medium">
          エリア
          <input maxLength={80} value={area} onChange={(event) => setArea(event.target.value)} placeholder="例：京都" className={inputClass} />
        </label>
        <label className="block min-w-0 text-sm font-medium">
          カテゴリ
          <select value={category} onChange={(event) => setCategory(event.target.value as WishCategory)} className={inputClass}>
            {CATEGORIES.map((value) => <option key={value} value={value}>{value}</option>)}
          </select>
        </label>
      </div>
      <label className="block min-w-0 text-sm font-medium">
        メモ
        <textarea maxLength={500} rows={3} value={memo} onChange={(event) => setMemo(event.target.value)} placeholder="行きたい理由や気になること" className={`${inputClass} resize-y`} />
      </label>
      <div className="flex flex-wrap gap-3 pt-1">
        <button type="submit" className="min-h-10 rounded-xl bg-[#4A443E] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#655B52] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4A443E] focus-visible:ring-offset-2">
          {initial ? "変更を保存" : "リストに追加"}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="min-h-10 rounded-xl border border-[#DDD2C0] px-5 py-2.5 text-sm text-[#776D62] transition hover:bg-[#F6F1E7]">
            キャンセル
          </button>
        )}
      </div>
    </form>
  );
}

export default function WishlistPage() {
  const [wishes, setWishes] = useState<WishPlace[]>([]);
  const [filter, setFilter] = useState("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setWishes(loadData().wishes);
    setLoaded(true);
  }, []);

  const areas = [...new Set(wishes.map((wish) => wish.area.trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b, "ja"));
  const visibleWishes = wishes
    .filter((wish) => {
      if (filter === "visited") return wish.visited;
      if (filter !== "all") return wish.area.trim() === filter.slice("area:".length);
      return true;
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  function createWish(values: WishValues) {
    const now = new Date().toISOString();
    const result = addWish({ id: crypto.randomUUID(), ...values, visited: false, createdAt: now, updatedAt: now });
    setWishes(result.wishes);
    setFormOpen(false);
  }

  function saveWish(wish: WishPlace, values: WishValues) {
    const result = updateWish({ ...wish, ...values, updatedAt: new Date().toISOString() });
    setWishes(result.wishes);
    setEditingId(null);
  }

  function toggleVisited(wish: WishPlace) {
    const result = updateWish({ ...wish, visited: !wish.visited, updatedAt: new Date().toISOString() });
    setWishes(result.wishes);
  }

  function removeWish(wish: WishPlace) {
    if (!window.confirm(`「${wish.name}」をリストから削除しますか？`)) return;
    const result = deleteWish(wish.id);
    setWishes(result.wishes);
    if (editingId === wish.id) setEditingId(null);
  }

  const filters = [
    { key: "all", label: "全部" },
    ...areas.map((area) => ({ key: `area:${area}`, label: area })),
    { key: "visited", label: "行った" },
  ];

  return (
    <main className="mx-auto min-h-[calc(100vh-73px)] max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 sm:mb-10">
        <div>
          <p className="mb-2 text-sm tracking-[0.16em] text-[#9A8F80]">WISH LIST</p>
          <h1 className="text-3xl font-medium tracking-wide sm:text-4xl">行きたいとこ</h1>
          <p className="mt-3 text-sm text-[#776D62] sm:text-base">いつか行きたい場所を、ためておこう。</p>
        </div>
        <button
          type="button"
          onClick={() => { setFormOpen((open) => !open); setEditingId(null); }}
          className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-[#4A443E] px-5 py-2.5 text-sm text-white transition hover:bg-[#655B52]"
        >
          <span aria-hidden="true" className="text-lg leading-none">＋</span>{formOpen ? "閉じる" : "場所を追加"}
        </button>
      </div>

      {formOpen && (
        <section aria-label="行きたい場所を追加" className="mb-8 rounded-2xl border border-[#DDD2C0] bg-[#FFFDF7] p-5 shadow-[0_4px_16px_rgba(74,68,62,0.04)] sm:p-7">
          <h2 className="mb-5 text-lg font-medium">行きたい場所を追加</h2>
          <WishForm onSave={createWish} onCancel={() => setFormOpen(false)} />
        </section>
      )}

      <div className="mb-6 flex flex-wrap gap-2" aria-label="エリアで絞り込む">
        {filters.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            aria-pressed={filter === key}
            onClick={() => setFilter(key)}
            className={`min-h-10 rounded-full border px-4 py-2 text-sm transition ${filter === key ? "border-[#A85D4E] bg-[#A85D4E] text-white" : "border-[#DDD2C0] bg-[#FFFDF7] text-[#4A443E] hover:bg-[#F1EBDD]"}`}
          >
            {label}
          </button>
        ))}
      </div>

      {!loaded ? null : wishes.length === 0 ? (
        <div className="flex min-h-52 flex-col items-center justify-center rounded-2xl border border-dashed border-[#DDD2C0] bg-[#FFFDF7]/70 px-6 text-center">
          <p className="text-lg text-[#776D62]">まだ行きたいとこがありません</p>
          <p className="mt-2 text-sm text-[#9A8F80]">気になる場所を追加して、リストにためておきましょう。</p>
        </div>
      ) : visibleWishes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#DDD2C0] bg-[#FFFDF7]/70 px-6 py-12 text-center text-sm text-[#9A8F80]">
          この条件にあてはまる場所はありません。
        </div>
      ) : (
        <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleWishes.map((wish) => {
            const color = CATEGORY_COLORS[wish.category] ?? CATEGORY_COLORS["その他"];
            return (
              <article
                key={wish.id}
                className="min-w-0 rounded-2xl border border-[#DDD2C0] bg-[#FFFDF7] p-5 shadow-[0_3px_10px_rgba(74,68,62,0.05)]"
                style={{ borderLeftWidth: 6, borderLeftColor: color, opacity: wish.visited ? 0.68 : 1 }}
              >
                {editingId === wish.id ? (
                  <div className="min-w-0">
                    <h2 className="mb-4 text-lg font-medium">場所を編集</h2>
                    <WishForm initial={wish} onSave={(values) => saveWish(wish, values)} onCancel={() => setEditingId(null)} />
                  </div>
                ) : (
                  <>
                    <div className="mb-3 flex min-w-0 flex-wrap items-start justify-between gap-2">
                      <h2 className={`min-w-0 break-words text-lg font-medium ${wish.visited ? "text-[#9A8F80] line-through" : ""}`}>
                        {wish.name}
                      </h2>
                      <span className="shrink-0 rounded-full px-3 py-1 text-xs text-white" style={{ backgroundColor: color }}>
                        {wish.category}
                      </span>
                    </div>
                    {wish.area && <p className="mb-2 text-sm text-[#9A8F80]">{wish.area}</p>}
                    {wish.memo && <p className="mb-4 break-words whitespace-pre-wrap text-sm leading-relaxed text-[#4A443E]">{wish.memo}</p>}
                    <div className="mt-4 flex flex-wrap gap-2 border-t border-[#DDD2C0] pt-4">
                      <button
                        type="button"
                        aria-pressed={wish.visited}
                        onClick={() => toggleVisited(wish)}
                        className="min-h-10 rounded-xl border border-[#DDD2C0] px-3 py-2 text-sm text-[#4A443E] transition hover:bg-[#F1EBDD]"
                      >
                        {wish.visited ? "行った！を取り消す" : "行った！"}
                      </button>
                      <button type="button" onClick={() => { setEditingId(wish.id); setFormOpen(false); }} className="min-h-10 rounded-xl px-3 py-2 text-sm text-[#647F8C] transition hover:bg-[#F1EBDD]">
                        編集
                      </button>
                      <button type="button" onClick={() => removeWish(wish)} className="min-h-10 rounded-xl px-3 py-2 text-sm text-[#A85D4E] transition hover:bg-[#F1EBDD]">
                        削除
                      </button>
                    </div>
                  </>
                )}
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}

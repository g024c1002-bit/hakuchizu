"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import TripForm from "@/components/TripForm";
import { addTrip } from "@/lib/store";

export default function NewTripPage() {
  const router = useRouter();
  return (
    <main className="mx-auto min-h-[calc(100vh-73px)] max-w-2xl px-4 py-10 sm:px-6 sm:py-14">
      <Link href="/" className="inline-flex items-center gap-2 text-sm text-[#6E6455] transition hover:text-[#3E382F]">← 一覧に戻る</Link>
      <div className="mb-8 mt-7">
        <p className="mb-2 text-sm tracking-[0.16em] text-[#6E6455]">A NEW JOURNEY</p>
        <h1 className="text-3xl font-medium">新しい旅</h1>
        <p className="mt-3 text-sm text-[#6E6455]">旅のことを教えてください。</p>
      </div>
      <TripForm submitLabel="旅をつくる" onSubmit={(values) => {
        addTrip({ ...values, id: crypto.randomUUID(), createdAt: new Date().toISOString() });
        router.push("/");
        router.refresh();
      }} />
    </main>
  );
}

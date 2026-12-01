"use client";

import { useSession } from "next-auth/react";
import useSWR from "swr";
import { getMyPosts } from "@/actions/post";
import type { MyPost } from "@/types/post";
import BlogmuCard from "./blogmucard";

function ListBlogmu() {
  const { data: session, status } = useSession({ required: true });
  const email = session?.user?.email;

  const { data, error, isLoading, mutate } = useSWR<MyPost[]>(
    email ? ["my-posts", email] : null,
    () => getMyPosts(),
  );

  if (status === "loading" || isLoading) {
    return (
      <main className="py-20 flex items-center justify-center">Loading...</main>
    );
  }

  if (error || !data) {
    return (
      <main className="py-20 flex flex-col items-center justify-center gap-3">
        <p className="text-destructive">Gagal memuat blog.</p>
        <button className="text-sm underline" onClick={() => mutate()}>
          Coba lagi
        </button>
      </main>
    );
  }

  if (data.length === 0) {
    return (
      <main className="py-20 flex items-center justify-center">
        Tidak ada Blog
      </main>
    );
  }

  return (
    <div>
      {data.map((item) => (
        <BlogmuCard item={item} key={item.id} mutate={mutate} />
      ))}
    </div>
  );
}

export default ListBlogmu;

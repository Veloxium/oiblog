"use client";

import Image from "next/image";
import { Button } from "../ui/button";
import { useSession } from "next-auth/react";
import useSWR from "swr";
import timeAgo from "@/utils/timeAgo";
import { useState } from "react";
import { MoreHorizontal } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";

type CommentItem = {
  id: string;
  desc: string;
  createdAt: string;
  user?: {
    name?: string | null;
    image?: string | null;
    email?: string | null;
  } | null;
};

const fetcher = async (url: string) => {
  const res = await fetch(url);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message ?? "Gagal memuat komentar");
  }
  return data;
};

function Avatar({ src, name }: { src?: string | null; name?: string | null }) {
  return (
    <div className="relative flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-slate-300 text-sm font-medium text-slate-700">
      {src ? (
        <Image
          src={src}
          alt={name ?? "Pengguna"}
          fill
          sizes="32px"
          className="rounded-full object-cover"
        />
      ) : (
        <span>{(name?.[0] ?? "?").toUpperCase()}</span>
      )}
    </div>
  );
}

function Comment({ postSlug }: { postSlug: string }) {
  const { data: session, status } = useSession();
  const user = session?.user;
  const [desc, setDesc] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { data, error, mutate, isLoading } = useSWR<{
    comments: CommentItem[];
  }>(`/api/comments?postSlug=${encodeURIComponent(postSlug)}`, fetcher);
  const comments = data?.comments ?? [];

  const handleSubmit = async () => {
    const text = desc.trim();
    if (!text) {
      toast.error("Komentar tidak boleh kosong", { position: "top-right" });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ desc: text, postSlug }),
      });
      const result = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(result.message ?? "Gagal menambahkan komentar");
      }
      setDesc("");
      await mutate();
      toast.success(result.message ?? "Komentar ditambahkan", {
        position: "top-right",
      });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Terjadi kesalahan", {
        position: "top-right",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch("/api/comments", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const result = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(result.message ?? "Gagal menghapus komentar");
      }
      await mutate();
      toast.info(result.message ?? "Komentar dihapus", {
        position: "top-right",
      });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Terjadi kesalahan", {
        position: "top-right",
      });
    }
  };

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Komentar disalin", { position: "top-right" });
    } catch {
      toast.error("Gagal menyalin komentar", { position: "top-right" });
    }
  };

  return (
    <section className="flex flex-col gap-2 border-t-2 pt-6">
      <h2 className="text-xl font-bold">Komentar ({comments.length})</h2>

      {status === "authenticated" ? (
        <div className="flex gap-4 py-4">
          <Avatar src={user?.image} name={user?.name} />
          <div className="flex w-full flex-col gap-2">
            <textarea
              value={desc}
              name="desc"
              className="w-full rounded-md bg-slate-100 px-4 py-3 dark:text-black"
              rows={4}
              maxLength={1000}
              onChange={(e) => setDesc(e.target.value)}
              placeholder="Tulis komentar di sini..."
            />
            <Button
              variant={submitting ? "secondary" : "default"}
              disabled={submitting}
              onClick={handleSubmit}
            >
              {submitting ? "Posting..." : "Tambahkan Komentar"}
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex justify-center gap-4 rounded-md bg-slate-200 py-8 dark:bg-slate-800">
          <p>
            {status === "loading" ? "Memuat..." : "Login terlebih dahulu 😭"}
          </p>
        </div>
      )}

      {isLoading ? (
        <div className="my-4 flex justify-center rounded-md bg-slate-200 py-4 dark:bg-slate-800">
          <p>Loading...</p>
        </div>
      ) : error ? (
        <div className="my-4 flex justify-center rounded-md bg-red-100 py-4 text-red-700">
          <p>{error.message}</p>
        </div>
      ) : (
        comments.map((item) => (
          <div className="mt-1" key={item.id}>
            <div className="flex flex-col items-start rounded-md bg-slate-100 px-4 py-4 dark:bg-slate-800">
              <div className="flex w-full items-center justify-between">
                <div className="flex items-center gap-4">
                  <Avatar src={item.user?.image} name={item.user?.name} />
                  <div className="flex flex-col">
                    <p className="font-medium text-foreground">
                      {item.user?.name ?? "Anonim"}
                    </p>
                    <span className="text-sm text-gray-500">
                      {timeAgo(item.createdAt)}
                    </span>
                  </div>
                </div>

                <DropdownMenu>
                  <DropdownMenuTrigger aria-label="Opsi komentar">
                    <MoreHorizontal className="h-6 w-6" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem onClick={() => handleCopy(item.desc)}>
                      Copy
                    </DropdownMenuItem>
                    {user?.email && user.email === item.user?.email && (
                      <DropdownMenuItem
                        className="text-destructive"
                        onClick={() => handleDelete(item.id)}
                      >
                        Delete
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              <p className="mt-2 w-full whitespace-pre-wrap break-words text-justify text-base text-foreground md:text-lg">
                {item.desc}
              </p>
            </div>
          </div>
        ))
      )}
    </section>
  );
}

export default Comment;

"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { toast } from "sonner";
import { dateFormat } from "@/utils/dateformat";

type ArticleItem = {
  id: string;
  title: string;
  slug: string;
  desc: string;
  img?: string | null;
  createdAt?: string | Date;
  cat?: { title: string } | null;
};

/** Ubah HTML dari editor menjadi teks biasa untuk preview. */
const htmlToText = (html: string): string =>
  html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();

function CardArticle({
  item,
  priority = false,
}: {
  item: ArticleItem;
  priority?: boolean;
}) {
  const created = item.createdAt ? new Date(item.createdAt) : null;
  const date =
    created && !isNaN(created.getTime())
      ? dateFormat(created.toISOString().slice(0, 10))
      : "";

  const copyToClipboard = async (slug: string) => {
    const url = `${window.location.origin}/article/${slug}`;
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Link berhasil disalin", { position: "top-right" });
    } catch {
      toast.error("Gagal menyalin link", { position: "top-right" });
    }
  };

  return (
    <Card className="group relative flex flex-col justify-between shadow-md transition-shadow duration-300 hover:shadow-xl">
      <div>
        <div className="relative h-40 w-full overflow-hidden rounded-md bg-neutral-200 dark:bg-neutral-800">
          {item.img && (
            <Image
              src={item.img}
              alt={item.title}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
              priority={priority}
              className="rounded-md object-cover transition-all duration-300 ease-in-out group-hover:scale-105"
            />
          )}
        </div>
        <CardHeader>
          <CardDescription className="capitalize">
            {item.cat?.title ?? "Tanpa kategori"}
            {date && ` | ${date}`}
          </CardDescription>
          <CardTitle className="line-clamp-2 leading-normal">
            {/* Link ini diperluas ke seluruh kartu lewat ::after */}
            <Link
              href={`/article/${item.slug}`}
              className="after:absolute after:inset-0 after:z-0 after:content-['']"
            >
              {item.title}
            </Link>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="textdesc -mt-5 line-clamp-3">{htmlToText(item.desc)}</p>
        </CardContent>
      </div>
      <CardFooter>
        <div className="flex w-full items-center justify-end">
          <Button
            variant="default"
            aria-label="Salin link artikel"
            className="relative z-10"
            onClick={() => copyToClipboard(item.slug)}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
              className="h-6 w-6"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M7.217 10.907a2.25 2.25 0 1 0 0 2.186m0-2.186c.18.324.283.696.283 1.093s-.103.77-.283 1.093m0-2.186 9.566-5.314m-9.566 7.5 9.566 5.314m0 0a2.25 2.25 0 1 0 3.935 2.186 2.25 2.25 0 0 0-3.935-2.186Zm0-12.814a2.25 2.25 0 1 0 3.933-2.185 2.25 2.25 0 0 0-3.933 2.185Z"
              />
            </svg>
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}

export default CardArticle;

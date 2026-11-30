import { dateFormat } from "@/utils/dateformat";
import Image from "next/image";
import Link from "next/link";
import React from "react";

type CarouselItem = {
  slug: string;
  title: string;
  desc: string;
  img?: string | null;
  createdAt?: string | Date; // bisa string ISO atau objek Date
  cat?: { title: string } | null;
  user?: { name?: string | null } | null;
};

function CardCarousel({
  item,
  priority = false,
}: {
  item: CarouselItem;
  priority?: boolean;
}) {
  const categoryTitle = item.cat?.title ?? "Tanpa kategori";
  const authorName = item.user?.name ?? "Anonim";

  const date = item.createdAt
    ? dateFormat(new Date(item.createdAt).toISOString().slice(0, 10))
    : "";

  return (
    <Link href={`/article/${item.slug}`} className="group block cursor-pointer">
      <article className="relative flex h-[460px] items-end justify-start overflow-hidden rounded-md bg-neutral-800">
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

        <div className="relative z-10 flex h-full w-full flex-col justify-end rounded-lg bg-gradient-to-t from-black to-transparent to-30% px-6 py-4 transition-all duration-300 ease-in-out group-hover:to-85%">
          <p className="text-sm capitalize text-white">
            {categoryTitle}
            {date && ` | ${date}`}
          </p>
          <h2 className="line-clamp-2 text-3xl font-bold text-white">
            {item.title}
          </h2>
          <div
            dangerouslySetInnerHTML={{ __html: item.desc }}
            className="textdesccarousel line-clamp-3 text-lg text-white"
          />
          <p className="text-white">Oleh : {authorName}</p>
        </div>
      </article>
    </Link>
  );
}

export default CardCarousel;

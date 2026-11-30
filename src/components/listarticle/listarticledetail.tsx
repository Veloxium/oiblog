import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import Link from "next/link";
import Image from "next/image";
import { getNewestPosts } from "@/utils/posts";

const formatDate = (value: Date) =>
  value.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Makassar",
  });

async function ListArticleDetail({ excludeSlug }: { excludeSlug?: string }) {
  const posts = await getNewestPosts({ take: 4, excludeSlug });

  if (posts.length === 0) {
    return (
      <p className="mb-20 text-sm text-neutral-500">Belum ada blog lainnya.</p>
    );
  }

  return (
    <div className="mb-20 flex flex-col gap-6">
      {posts.map((item) => (
        <Link key={item.id} href={`/article/${item.slug}`} className="block">
          <Card className="group flex cursor-pointer flex-col justify-between hover:bg-slate-100 dark:hover:bg-slate-800">
            <div className="relative h-36 w-full overflow-hidden rounded-md bg-neutral-200 dark:bg-neutral-800">
              {item.img && (
                <Image
                  src={item.img}
                  alt={item.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 400px"
                  className="rounded-md object-cover transition-all duration-300 ease-in-out group-hover:scale-105"
                />
              )}
            </div>
            <CardHeader>
              <CardDescription className="capitalize">
                {item.cat?.title ?? "Tanpa kategori"} |{" "}
                {formatDate(item.createdAt)}
              </CardDescription>
              <CardTitle className="line-clamp-3 py-2">{item.title}</CardTitle>
            </CardHeader>
          </Card>
        </Link>
      ))}

      <Button asChild className="w-full">
        <Link href="/">Lihat Semua</Link>
      </Button>
    </div>
  );
}

export default ListArticleDetail;

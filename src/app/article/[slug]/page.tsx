import Comment from "@/components/comment/comment";
import DetailTag from "@/components/detailtag/detailtag";
import ListArticleDetail from "@/components/listarticle/listarticledetail";
import ProfileTag from "@/components/profiletag/profiletag";
import prisma from "@/utils/connect";
import { getPostBySlug } from "@/utils/posts";
import { Prisma } from "@prisma/client";
import { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

type Props = { params: { slug: string } };

const htmlToText = (html: string): string =>
  html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPostBySlug(params.slug);
  if (!post) return { title: "Blog tidak ditemukan" };

  const description = htmlToText(post.desc).slice(0, 160);
  return {
    title: post.title,
    description,
    openGraph: {
      title: post.title,
      description,
      type: "article",
      images: post.img ? [post.img] : undefined,
    },
  };
}

async function DetailPage({ params }: Props) {
  const slug = params.slug;

  let post;
  try {
    post = await prisma.post.update({
      where: { slug },
      data: { views: { increment: 1 } },
      include: {
        cat: { select: { title: true } },
        user: { select: { name: true, image: true, tagline: true } },
      },
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      notFound();
    }
    throw error;
  }

  return (
    <main>
      <div className="flex w-full flex-col gap-8 md:flex-row">
        <article className="flex w-full flex-col gap-4">
          <p className="text-lg font-bold capitalize">
            {post.cat?.title ?? "Tanpa kategori"}
          </p>

          {post.img && (
            <div className="relative h-96 w-full overflow-hidden rounded-md bg-neutral-200 dark:bg-neutral-800">
              <Image
                src={post.img}
                alt={post.title}
                fill
                sizes="(max-width: 768px) 100vw, 66vw"
                priority
                className="rounded-md object-cover"
              />
            </div>
          )}

          <DetailTag post={post} />

          <div>
            <h1 className="text-4xl font-bold">{post.title}</h1>

            <div className="mb-10 mt-8">
              <ProfileTag
                tagline={post.user?.tagline ?? ""}
                name={post.user?.name ?? "Anonim"}
                image={post.user?.image ?? ""}
              />
            </div>

            <div
              dangerouslySetInnerHTML={{ __html: post.desc }}
              className="textdesc text-justify text-base md:text-lg"
            />

            <div className="my-10">
              <Comment postSlug={slug} />
            </div>
          </div>
        </article>

        <aside className="flex w-full flex-col gap-4 md:w-[400px]">
          <p className="text-lg font-bold">Blog Lainnya</p>
          <div>
            <ListArticleDetail excludeSlug={slug} />
          </div>
        </aside>
      </div>
    </main>
  );
}

export default DetailPage;

import { prisma } from "@/lib/prisma";
import ListCarousel from "./listcarousel";

export const dynamic = "force-dynamic";

const getData = async () => {
  return prisma.post.findMany({
    orderBy: { createdAt: "desc" },
    take: 10,
    include: {
      cat: { select: { title: true } },
      user: { select: { name: true } },
    },
  });
};

async function MyCarousel() {
  const posts = await getData();

  return (
    <div>
      {posts.length > 0 ? (
        <ListCarousel items={posts} />
      ) : (
        <main className="py-20 flex items-center justify-center">
          Belum ada post.
        </main>
      )}
    </div>
  );
}

export default MyCarousel;

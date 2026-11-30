import MyPagination from "../pagination/mypagination";
import CardArticle from "./cardarticle";
import { getPosts, POST_PER_PAGE } from "@/utils/posts";

async function ListArticle({
  page,
  cat = "",
  search = "",
}: {
  page: number;
  cat?: string;
  search?: string;
}) {
  const {
    posts,
    count,
    page: currentPage,
  } = await getPosts({
    page,
    cat: cat || undefined,
    search: search || undefined,
  });

  const hasPrev = currentPage > 1;
  const hasNext = currentPage * POST_PER_PAGE < count;
  const totalPages = Math.ceil(count / POST_PER_PAGE);

  if (posts.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center text-neutral-500">
        Tidak ada blog yang ditemukan
      </div>
    );
  }

  return (
    <div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {posts.map((item) => (
          <CardArticle key={item.id} item={item} />
        ))}
      </div>

      <div className="mt-8">
        <MyPagination
          page={currentPage}
          totalPages={totalPages}
          cat={cat}
          search={search}
        />
      </div>
    </div>
  );
}

export default ListArticle;

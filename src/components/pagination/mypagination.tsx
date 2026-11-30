import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { cn } from "@/lib/utils";

type Props = {
  page: number;
  totalPages: number;
  cat?: string;
  search?: string;
};

/** Page numbers to show: first, last, current ±1, with "ellipsis" for gaps. */
const getPageItems = (page: number, totalPages: number) => {
  const pages = new Set<number>([1, totalPages, page - 1, page, page + 1]);
  const sorted = Array.from(pages)
    .filter((p) => p >= 1 && p <= totalPages)
    .sort((a, b) => a - b);

  const items: (number | "ellipsis")[] = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) items.push("ellipsis");
    items.push(p);
  });
  return items;
};

function MyPagination({ page, totalPages, cat, search }: Props) {
  // Only one page (or none): no pagination needed
  if (totalPages <= 1) return null;

  const currentPage = Math.min(Math.max(page, 1), totalPages);
  const hasPrev = currentPage > 1;
  const hasNext = currentPage < totalPages;

  const buildHref = (p: number) => {
    const params = new URLSearchParams();
    params.set("page", String(p));
    if (cat) params.set("cat", cat);
    if (search) params.set("search", search);
    return `?${params.toString()}`;
  };

  const disabledClass = "pointer-events-none opacity-50";

  return (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            href={hasPrev ? buildHref(currentPage - 1) : "#"}
            aria-disabled={!hasPrev}
            tabIndex={hasPrev ? undefined : -1}
            className={cn(!hasPrev && disabledClass)}
          />
        </PaginationItem>

        {getPageItems(currentPage, totalPages).map((item, i) =>
          item === "ellipsis" ? (
            <PaginationItem key={`ellipsis-${i}`}>
              <PaginationEllipsis />
            </PaginationItem>
          ) : (
            <PaginationItem key={item}>
              <PaginationLink
                href={buildHref(item)}
                isActive={item === currentPage}
              >
                {item}
              </PaginationLink>
            </PaginationItem>
          ),
        )}

        <PaginationItem>
          <PaginationNext
            href={hasNext ? buildHref(currentPage + 1) : "#"}
            aria-disabled={!hasNext}
            tabIndex={hasNext ? undefined : -1}
            className={cn(!hasNext && disabledClass)}
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}

export default MyPagination;

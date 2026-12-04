import type { Pagination } from "@/entities/pagination";
import { getNumber } from "./formatters";

const mapperPagination = (data: Record<string, unknown>): Pagination => {
  const total = getNumber(data.total);
  const page = Math.max(1, getNumber(data.page, 1));
  const pageSize = Math.max(1, getNumber(data.page_size, 10));
  const rawTotalPages = getNumber(data.total_pages);
  const computedPages = total > 0 ? Math.ceil(total / pageSize) : 1;

  return {
    total,
    totalPages: rawTotalPages > 0 ? rawTotalPages : computedPages,
    page,
    pageSize,
  };
};

export { mapperPagination };

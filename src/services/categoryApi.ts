import { apiRequest } from "../lib/api";

export interface CategoryPayload {
  name: string;
  slug: string;
  description?: string;
  parentCategoryId?: string | null;
  specifications: string[];
  status: "Active" | "Draft";
}

export interface CategoryApiItem {
  id: string;
  name: string;
  slug: string;
  description?: string;
  parentCategoryId?: string | null;
  specifications?: string[];
  status: "Active" | "Draft";
  products?: number;
  productCount?: number;
}

type CategoryRecord = Record<string, unknown>;

const isRecord = (value: unknown): value is CategoryRecord =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const categoryList = (response: unknown): CategoryApiItem[] => {
  let items: unknown = response;
  if (isRecord(response)) {
    items = response.data ?? response.categories;
  }

  if (!Array.isArray(items)) {
    throw new Error("The categories API returned an invalid response.");
  }

  return items.map((item: unknown) => {
    if (!isRecord(item)) {
      throw new Error("The categories API returned an invalid category.");
    }

    const id = item.id ?? item.categoryId;
    const name = item.name;
    const slug = item.slug;
    const status = item.status;
    if (
      (typeof id !== "string" && typeof id !== "number") ||
      typeof name !== "string" ||
      typeof slug !== "string" ||
      (status !== "Active" && status !== "Draft")
    ) {
      throw new Error("The categories API returned an invalid category.");
    }

    const parentCategoryId = item.parentCategoryId;
    const specifications = item.specifications;
    const products = item.products;
    const productCount = item.productCount;

    return {
      id: String(id),
      name,
      slug,
      description:
        typeof item.description === "string" ? item.description : undefined,
      parentCategoryId:
        typeof parentCategoryId === "string" ? parentCategoryId : null,
      specifications: Array.isArray(specifications)
        ? specifications.filter(
            (specification): specification is string =>
              typeof specification === "string"
          )
        : [],
      status,
      products: typeof products === "number" ? products : undefined,
      productCount:
        typeof productCount === "number" ? productCount : undefined,
    };
  });
};

export const categoryApi = {
  getAll: async () => categoryList(await apiRequest<unknown>("/api/admin/categories")),

  create: (data: CategoryPayload) =>
    apiRequest<unknown>("/api/admin/categories", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  update: (id: string, data: CategoryPayload) =>
    apiRequest<unknown>(`/api/admin/categories/${encodeURIComponent(id)}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  delete: (id: string) =>
    apiRequest<void>(`/api/admin/categories/${encodeURIComponent(id)}`, {
      method: "DELETE",
    }),
};

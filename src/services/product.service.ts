
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5239";

// Product types
export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  sellerId: string;
  sellerName?: string;
  categoryId: string;
  categoryName?: string;
  sku: string;
  priceInPaise: number;
  stock: number;
  images: string[];
  specifications: Record<string, string>;
  status: "Pending" | "Approved" | "Rejected" | "Active" | "Inactive";
  createdAt: string;
}

export interface ProductResponse {
  items?: Product[];
  data?: Product[];
  products?: Product[];
  totalCount?: number;
}

export interface UpdateProductRequest {
  name?: string;
  description?: string;
  categoryId?: string;
  sku?: string;
  priceInPaise?: number;
  stock?: number;
  images?: string[];
  specifications?: Record<string, string>;
  status?: string;
}

// Common API request handler
async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = localStorage.getItem("accessToken");

  const headers = new Headers(options.headers);

  headers.set("Accept", "application/json");

  if (!(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorText = await response.text();

    throw new Error(
      errorText || `API request failed with status ${response.status}`
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const contentType = response.headers.get("content-type");

  if (contentType?.includes("application/json")) {
    return response.json() as Promise<T>;
  }

  return undefined as T;
}

// Admin product API services
export const productService = {
  // Get all products
  getAll: async (): Promise<Product[]> => {
    const response = await apiRequest<Product[] | ProductResponse>(
      "/api/admin/products"
    );

    if (Array.isArray(response)) {
      return response;
    }

    return response.items ?? response.data ?? response.products ?? [];
  },

  // Get product by ID
  getById: (id: string): Promise<Product> => {
    return apiRequest<Product>(`/api/admin/products/${id}`);
  },

  // Update product
  update: (
    id: string,
    data: UpdateProductRequest
  ): Promise<Product> => {
    return apiRequest<Product>(`/api/admin/products/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  // Delete product
  delete: (id: string): Promise<void> => {
    return apiRequest<void>(`/api/admin/products/${id}`, {
      method: "DELETE",
    });
  },

  // Update product status
  updateStatus: (
    id: string,
    status: string
  ): Promise<Product> => {
    return apiRequest<Product>(`/api/admin/products/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
  },
};

export default productService;

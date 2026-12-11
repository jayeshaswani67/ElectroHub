
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5239";

// Order status types
export type OrderStatus =
  | "Pending"
  | "Confirmed"
  | "Processing"
  | "Shipped"
  | "Delivered"
  | "Cancelled"
  | "Returned";

export type PaymentStatus =
  | "Pending"
  | "Paid"
  | "Failed"
  | "Refunded";

// Order item
export interface OrderItem {
  productId: string;
  productName: string;
  sellerId: string;
  quantity: number;
  unitPriceInPaise: number;
  totalPriceInPaise?: number;
}

// Order
export interface Order {
  id: string;
  orderNumber: string;
  buyerId: string;
  buyerName?: string;
  buyerEmail?: string;
  items: OrderItem[];
  totalAmountInPaise: number;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  paymentMethod?: string;
  shippingAddress?: string;
  createdAt: string;
  updatedAt?: string;
}

// Update order status payload
export interface UpdateOrderStatusRequest {
  orderStatus: OrderStatus;
}

// API request helper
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
    const error = await response.text();

    throw new Error(
      error || `API request failed with status ${response.status}`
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

// Order service
const orderService = {
  // Get all orders (Admin)
  getAllOrders: async (): Promise<Order[]> => {
    return apiRequest<Order[]>("/api/admin/orders");
  },

  // Get order by ID (Admin)
  getOrderById: async (id: string): Promise<Order> => {
    return apiRequest<Order>(`/api/admin/orders/${id}`);
  },

  // Update order status (only if this route exists in your backend)
  updateOrderStatus: async (
    id: string,
    data: UpdateOrderStatusRequest
  ): Promise<Order> => {
    return apiRequest<Order>(`/api/admin/orders/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  },
};

export default orderService;

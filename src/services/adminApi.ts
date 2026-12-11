
import { apiRequest } from "../lib/api";

// Dashboard
export const getAdminDashboard = () =>
  apiRequest<unknown>("/api/admin/dashboard");

// Categories
export const getCategories = () =>
  apiRequest<any[]>("/api/admin/categories");

export const createCategory = (data: any) =>
  apiRequest<any>("/api/admin/categories", {
    method: "POST",
    body: JSON.stringify(data),
  });

export const updateCategory = (id: string, data: any) =>
  apiRequest<any>(`/api/admin/categories/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });

export const deleteCategory = (id: string) =>
  apiRequest<void>(`/api/admin/categories/${id}`, {
    method: "DELETE",
  });

// Products
export const getAdminProducts = () =>
  apiRequest<unknown>("/api/admin/products");

// Orders
export const getAdminOrders = () =>
  apiRequest<unknown>("/api/admin/orders");

export const getAdminOrderById = (id: string) =>
  apiRequest<any>(`/api/admin/orders/${id}`);

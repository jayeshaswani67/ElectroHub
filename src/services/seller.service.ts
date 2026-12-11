import { apiRequest } from "../lib/api";

export type SellerUpdate = {
  status?: "Pending" | "Active" | "Suspended" | "Rejected";
  commission?: number;
  rejectionReason?: string;
};

export const getSellers = () => apiRequest<unknown>("/api/admin/sellers");

export const getSellerById = (id: string) =>
  apiRequest<unknown>(`/api/admin/sellers/${encodeURIComponent(id)}`);

export const updateSeller = (id: string, data: SellerUpdate) =>
  apiRequest<void>(`/api/admin/sellers/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
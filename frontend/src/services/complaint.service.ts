import { apiRequest } from "./api";
import type { ApiResponse } from "./loan.service";

export type Complaint = {
  message: string;
  complaintStatus: string;
};

export const complaintService = {
  getComplaints: () => apiRequest<ApiResponse<Complaint[]>>("/api/main/complaint"),
  createComplaint: (complaintMessage: string) =>
    apiRequest<ApiResponse<Complaint>>("/api/main/file-complaint", {
      method: "POST",
      body: JSON.stringify({ complaintMessage }),
    }),
};

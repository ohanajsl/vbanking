import { apiRequest } from "./api";
import type { ApiResponse } from "./loan.service";

export const accountService = {
  changePassword: (currentPassword: string, newPassword: string) =>
    apiRequest<ApiResponse<null>>("/api/account/password", {
      method: "PATCH",
      body: JSON.stringify({ currentPassword, newPassword }),
    }),
  deleteAccount: (password: string) =>
    apiRequest<ApiResponse<null>>("/api/account/delete-account", {
      method: "DELETE",
      body: JSON.stringify({ password }),
    }),
};

import { apiRequest } from "./api";

export type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
};

export type Loan = {
  loanId: string;
  loanStatus: string;
  principal: string;
  balance: string;
  rollOverRate: string;
  givenAt: string | null;
  dueDate: string | null;
  daysRemaining: number | null;
  rolloverPeriodsApplied: number;
  lastRolloverAt: string | null;
  nextRolloverAt: string | null;
};

export type Savings = {
  saving: string;
};

export type DashboardSummary = {
  totalSavings: string;
  payout: string;
};

export type LoanRequest = {
  id: string;
  amount: string;
  loanRequestStatus: string;
  appliedAt: string | null;
};

export type Repayment = {
  repaymentsId: string;
  amount: string;
  paidAt: string | null;
  createdAt: string;
  status: string;
};

export type LoanPolicy = {
  rollOverRate: string;
  loanSettingId: string;
};

export type GroupStatisticsLoan = {
  loanId: string;
  status: string;
  principal: string;
  balance: string;
  dueDate: string | null;
  daysRemaining: number | null;
};

export type GroupStatisticsMember = {
  id: string;
  name: string;
  savings: string;
  payout: string;
  loan: GroupStatisticsLoan | null;
};

export type GroupStatistics = {
  totalMembers: number;
  totalSavings: string;
  totalCashpot: string;
  totalPayout: string;
  outstandingLoanBalance: string;
  activeLoanCount: number;
  overdueLoanCount: number;
  defaultedLoanCount: number;
  users: GroupStatisticsMember[];
};

export const loanService = {
  getLoan: () => apiRequest<ApiResponse<Loan>>("/api/main/loan"),
  getAllLoanTotal: () => apiRequest<ApiResponse<string>>("/api/main/loans/total"),
  getSavings: () => apiRequest<ApiResponse<Savings | null>>("/api/main/savings"),
  getTotalSavings: () => apiRequest<ApiResponse<string>>("/api/main/savings/total"),
  getPayout: () => apiRequest<ApiResponse<string>>("/api/main/payout"),
  getDashboardSummary: () =>
    apiRequest<ApiResponse<DashboardSummary>>("/api/main/dashboard-summary"),
  getPolicies: () => apiRequest<ApiResponse<LoanPolicy[]>>("/api/main/loan-policies"),
  getRepayments: () => apiRequest<ApiResponse<Repayment[]>>("/api/main/repayments"),
  getLoanRequest: () => apiRequest<ApiResponse<LoanRequest | null>>("/api/main/loan-request"),
  getGroupStatistics: () => apiRequest<ApiResponse<GroupStatistics>>("/api/main/statistics"),
  requestLoan: (amount: number) =>
    apiRequest<ApiResponse<LoanRequest>>("/api/main/loan-request", {
      method: "POST",
      body: JSON.stringify({ amount }),
    }),
  cancelLoanRequest: () =>
    apiRequest<ApiResponse<LoanRequest[]>>("/api/main/cancel-loan", {
      method: "PATCH",
    }),
};

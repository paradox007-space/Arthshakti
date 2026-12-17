/**
 * ArthShakti Enterprise API Service
 * Handles authenticated communication with the Spring Boot backend.
 * Never stores or exposes third-party AI keys in the frontend.
 */

import type {
  BudgetCategory,
  FinancialAccount,
  PaymentMethod,
  SavingsGoal,
  Transaction,
  TransactionStatus,
  TransactionType,
} from '../types';

const TOKEN_KEY = 'arthshakti_jwt_token';
const API_BASE = import.meta.env.VITE_API_URL || '/api';

export class ApiError extends Error {
  public readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export interface ChatMessageDto {
  role: 'user' | 'assistant';
  content: string;
}

export interface MetricDto {
  label: string;
  value: string;
  color?: string;
}

export interface DataCardDto {
  title: string;
  metrics: MetricDto[];
}

export interface AiChatResponse {
  reply: string;
  dataCard?: DataCardDto;
  toolsExecuted: string[];
  provider: string;
  responseTimeMs: number;
}

export interface CategorySummaryDto {
  category: string;
  totalAmount: number;
  percentage: number;
  transactionCount: number;
}

export interface ReportSummaryDto {
  userId: string;
  userName: string;
  startDate?: string;
  endDate?: string;
  totalIncome: number;
  totalExpense: number;
  netSavings: number;
  savingsRate: number;
  totalTransactions: number;
  categorySummaries: CategorySummaryDto[];
}

export interface AuthResponse {
  token: string;
  tokenType: string;
  userId: string;
  email: string;
  fullName: string;
  role: 'USER' | 'ADMIN';
}

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  role: 'USER' | 'ADMIN';
  phone?: string;
}

export interface AccountDto {
  id: string;
  name: string;
  bankName: string;
  accountNumberMasked: string;
  accountType: FinancialAccount['accountType'];
  balance: number;
  lastSynced: string;
  syncStatus: FinancialAccount['syncStatus'];
  mock?: boolean;
  isMock?: boolean;
}

export interface CreateAccountRequest {
  name: string;
  bankName: string;
  accountNumber: string;
  accountType: FinancialAccount['accountType'];
  balance: number;
}

export interface TransactionDto {
  id: string;
  date: string;
  description: string;
  merchant?: string;
  amount: number;
  type: TransactionType;
  category: string;
  account: string;
  paymentMethod: PaymentMethod;
  status: TransactionStatus;
  imported?: boolean;
  isImported?: boolean;
  notes?: string;
  createdAt?: string;
}

export type TransactionRecord = Transaction & { createdAt?: string };

export interface CreateTransactionRequest {
  description: string;
  merchant?: string;
  amount: number;
  type: TransactionType;
  category: string;
  account: string;
  accountId?: string;
  paymentMethod?: PaymentMethod;
  notes?: string;
}

export interface TransactionFilterParams {
  type?: string;
  category?: string;
  startDate?: string;
  endDate?: string;
  search?: string;
  limit?: number;
}

export interface BudgetDto {
  id: string;
  categoryName: string;
  allocatedAmount: number;
  spentAmount: number;
  remainingAmount: number;
  utilizationPct: number;
  monthYear: string;
  status: string;
  color: string;
  iconName: string;
}

export interface CreateBudgetRequest {
  categoryName: string;
  allocatedAmount: number;
  monthYear?: string;
}

export interface SavingsGoalDto {
  id: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  progressPct: number;
  deadline: string;
  category: string;
}

export interface CreateGoalRequest {
  title: string;
  targetAmount: number;
  currentAmount?: number;
  deadline?: string;
  category?: string;
}

export class ApiService {
  private static token: string | null = localStorage.getItem(TOKEN_KEY);

  public static getToken(): string | null {
    if (!this.token) {
      this.token = localStorage.getItem(TOKEN_KEY);
    }
    return this.token;
  }

  public static setToken(token: string | null) {
    this.token = token;
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  }

  private static async extractErrorMessage(res: Response, fallback: string): Promise<string> {
    try {
      const text = await res.text();
      if (!text) return fallback;
      try {
        const json = JSON.parse(text);
        return json.message || json.error || fallback;
      } catch {
        return text;
      }
    } catch {
      return fallback;
    }
  }

  /**
   * Returns the current stored JWT token if present, without performing any automatic demo login.
   */
  public static async ensureAuth(): Promise<string> {
    return this.getToken() || '';
  }

  public static async login(email: string, password: string): Promise<AuthResponse> {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    if (!res.ok) {
      const msg = await this.extractErrorMessage(res, 'Invalid email or password');
      throw new Error(msg);
    }

    const data: AuthResponse = await res.json();
    this.setToken(data.token);
    return data;
  }

  public static async register(
    fullName: string,
    email: string,
    password: string,
    phone?: string
  ): Promise<AuthResponse> {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fullName, email, password, phone })
    });

    if (!res.ok) {
      const msg = await this.extractErrorMessage(res, 'Registration failed');
      throw new Error(msg);
    }

    const data: AuthResponse = await res.json();
    this.setToken(data.token);
    return data;
  }

  public static async getCurrentUser(): Promise<AuthUser> {
    const token = this.getToken();
    if (!token) {
      throw new Error('No authentication token found');
    }

    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    if (!res.ok) {
      if (res.status === 401 || res.status === 403) {
        this.setToken(null);
      }
      const msg = await this.extractErrorMessage(res, 'Session expired or invalid');
      throw new Error(msg);
    }

    return await res.json();
  }

  public static async logout(): Promise<void> {
    const token = this.getToken();
    try {
      if (token) {
        await fetch(`${API_BASE}/auth/logout`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
      }
    } catch {
      // Clear local session even if backend is unreachable
    } finally {
      this.setToken(null);
    }
  }

  private static async authFetch(path: string, init: RequestInit = {}): Promise<Response> {
    const token = this.getToken();
    const headers: Record<string, string> = {
      ...(init.headers as Record<string, string> | undefined),
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    };

    const res = await fetch(`${API_BASE}${path}`, { ...init, headers });
    if (res.status === 401) {
      this.setToken(null);
    }
    return res;
  }

  private static async requestJson<T>(path: string, init: RequestInit = {}, fallbackError = 'Request failed'): Promise<T> {
    const res = await this.authFetch(path, init);
    if (!res.ok) {
      const msg = await this.extractErrorMessage(res, `${fallbackError} (${res.status})`);
      throw new ApiError(res.status, msg);
    }
    return (await res.json()) as T;
  }

  private static async requestVoid(path: string, init: RequestInit = {}, fallbackError = 'Request failed'): Promise<void> {
    const res = await this.authFetch(path, init);
    if (!res.ok) {
      const msg = await this.extractErrorMessage(res, `${fallbackError} (${res.status})`);
      throw new ApiError(res.status, msg);
    }
  }

  public static mapAccountDto(dto: AccountDto): FinancialAccount {
    return {
      id: dto.id,
      name: dto.name,
      bankName: dto.bankName,
      accountNumberMasked: dto.accountNumberMasked,
      accountType: dto.accountType,
      balance: Number(dto.balance ?? 0),
      lastSynced: dto.lastSynced || 'Just now',
      syncStatus: dto.syncStatus || 'SYNCED',
      isMock: Boolean(dto.mock ?? dto.isMock ?? false),
    };
  }

  public static mapTransactionDto(dto: TransactionDto): TransactionRecord {
    return {
      id: dto.id,
      date: dto.date,
      description: dto.description,
      merchant: dto.merchant || undefined,
      amount: Number(dto.amount ?? 0),
      type: dto.type,
      category: dto.category,
      account: dto.account,
      paymentMethod: dto.paymentMethod,
      status: dto.status,
      isImported: Boolean(dto.imported ?? dto.isImported ?? false),
      notes: dto.notes || undefined,
      createdAt: dto.createdAt,
    };
  }

  public static mapBudgetDto(dto: BudgetDto): BudgetCategory {
    return {
      id: dto.id,
      name: dto.categoryName,
      allocated: Number(dto.allocatedAmount ?? 0),
      spent: Number(dto.spentAmount ?? 0),
      iconName: dto.iconName || 'Wallet',
      color: dto.color || 'var(--brand-red)',
    };
  }

  public static mapSavingsGoalDto(dto: SavingsGoalDto): SavingsGoal {
    return {
      id: dto.id,
      title: dto.title,
      targetAmount: Number(dto.targetAmount ?? 0),
      currentAmount: Number(dto.currentAmount ?? 0),
      deadline: dto.deadline || '',
      category: dto.category || 'General',
    };
  }

  public static async getAccounts(): Promise<FinancialAccount[]> {
    const dtos = await this.requestJson<AccountDto[]>('/accounts', {}, 'Failed to load accounts');
    return dtos.map((d) => this.mapAccountDto(d));
  }

  public static async createAccount(request: CreateAccountRequest): Promise<FinancialAccount> {
    const dto = await this.requestJson<AccountDto>(
      '/accounts',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
      },
      'Failed to create account'
    );
    return this.mapAccountDto(dto);
  }

  public static async syncAccount(id: string): Promise<FinancialAccount> {
    const dto = await this.requestJson<AccountDto>(
      `/accounts/${encodeURIComponent(id)}/sync`,
      { method: 'POST' },
      'Failed to sync account'
    );
    return this.mapAccountDto(dto);
  }

  public static async deleteAccount(id: string): Promise<void> {
    await this.requestVoid(
      `/accounts/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      'Failed to delete account'
    );
  }

  public static async getTransactions(params: TransactionFilterParams = {}): Promise<TransactionRecord[]> {
    const query = new URLSearchParams();
    if (params.type && params.type !== 'ALL') query.append('type', params.type);
    if (params.category && params.category !== 'ALL') query.append('category', params.category);
    if (params.startDate) query.append('startDate', params.startDate);
    if (params.endDate) query.append('endDate', params.endDate);
    if (params.search) query.append('search', params.search);
    if (params.limit !== undefined) query.append('limit', String(params.limit));

    const qs = query.toString();
    const dtos = await this.requestJson<TransactionDto[]>(
      `/transactions${qs ? `?${qs}` : ''}`,
      {},
      'Failed to load transactions'
    );
    return dtos.map((d) => this.mapTransactionDto(d));
  }

  public static async getTransactionById(id: string): Promise<TransactionRecord> {
    const dto = await this.requestJson<TransactionDto>(
      `/transactions/${encodeURIComponent(id)}`,
      {},
      'Failed to load transaction'
    );
    return this.mapTransactionDto(dto);
  }

  public static async createTransaction(request: CreateTransactionRequest): Promise<TransactionRecord> {
    const dto = await this.requestJson<TransactionDto>(
      '/transactions',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
      },
      'Failed to create transaction'
    );
    return this.mapTransactionDto(dto);
  }

  public static async updateTransaction(id: string, request: CreateTransactionRequest): Promise<TransactionRecord> {
    const dto = await this.requestJson<TransactionDto>(
      `/transactions/${encodeURIComponent(id)}`,
      {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
      },
      'Failed to update transaction'
    );
    return this.mapTransactionDto(dto);
  }

  public static async deleteTransaction(id: string): Promise<void> {
    await this.requestVoid(
      `/transactions/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      'Failed to delete transaction'
    );
  }

  public static async getBudgets(monthYear?: string): Promise<BudgetCategory[]> {
    const qs = monthYear ? `?monthYear=${encodeURIComponent(monthYear)}` : '';
    const dtos = await this.requestJson<BudgetDto[]>(
      `/budgets${qs}`,
      {},
      'Failed to load budgets'
    );
    return dtos.map((d) => this.mapBudgetDto(d));
  }

  public static async createOrUpdateBudget(request: CreateBudgetRequest): Promise<BudgetCategory> {
    const dto = await this.requestJson<BudgetDto>(
      '/budgets',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
      },
      'Failed to save budget'
    );
    return this.mapBudgetDto(dto);
  }

  public static async deleteBudget(id: string): Promise<void> {
    await this.requestVoid(
      `/budgets/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      'Failed to delete budget'
    );
  }

  public static async getGoals(): Promise<SavingsGoal[]> {
    const dtos = await this.requestJson<SavingsGoalDto[]>('/goals', {}, 'Failed to load savings goals');
    return dtos.map((d) => this.mapSavingsGoalDto(d));
  }

  public static async createGoal(request: CreateGoalRequest): Promise<SavingsGoal> {
    const dto = await this.requestJson<SavingsGoalDto>(
      '/goals',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
      },
      'Failed to create savings goal'
    );
    return this.mapSavingsGoalDto(dto);
  }

  public static async contributeToGoal(id: string, amount: number): Promise<SavingsGoal> {
    const dto = await this.requestJson<SavingsGoalDto>(
      `/goals/${encodeURIComponent(id)}/contribute`,
      {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount }),
      },
      'Failed to contribute to savings goal'
    );
    return this.mapSavingsGoalDto(dto);
  }

  public static async deleteGoal(id: string): Promise<void> {
    await this.requestVoid(
      `/goals/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      'Failed to delete savings goal'
    );
  }

  /**
   * Send chat prompt to Arth AI server endpoint.
   */
  public static async chatWithArthAI(message: string, history: ChatMessageDto[] = []): Promise<AiChatResponse> {
    return await this.requestJson<AiChatResponse>(
      '/ai/chat',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, history }),
      },
      'Arth AI Service Error'
    );
  }

  /**
   * Fetch aggregated financial report summary with category rollups and totals.
   */
  public static async getReportSummary(params: {
    startDate?: string;
    endDate?: string;
    category?: string;
    type?: string;
  } = {}): Promise<ReportSummaryDto> {
    const query = new URLSearchParams();
    if (params.startDate) query.append('startDate', params.startDate);
    if (params.endDate) query.append('endDate', params.endDate);
    if (params.category && params.category !== 'ALL') query.append('category', params.category);
    if (params.type && params.type !== 'ALL') query.append('type', params.type);

    const qs = query.toString();
    return await this.requestJson<ReportSummaryDto>(
      `/reports/summary${qs ? `?${qs}` : ''}`,
      {},
      'Report summary failed'
    );
  }

  /**
   * Export authorized ledger data as Excel (.xlsx) generated on backend.
   */
  public static async downloadExcelReport(params: {
    startDate?: string;
    endDate?: string;
    category?: string;
    type?: string;
  }): Promise<void> {
    const token = await this.ensureAuth();
    const query = new URLSearchParams();
    if (params.startDate) query.append('startDate', params.startDate);
    if (params.endDate) query.append('endDate', params.endDate);
    if (params.category && params.category !== 'ALL') query.append('category', params.category);
    if (params.type && params.type !== 'ALL') query.append('type', params.type);

    const res = await fetch(`${API_BASE}/reports/export/excel?${query.toString()}`, {
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      }
    });

    if (!res.ok) {
      throw new Error(`Excel export failed (${res.status}): ${await res.text() || res.statusText}`);
    }

    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ArthShakti_Financial_Statement_${params.startDate || 'all'}_${params.endDate || 'present'}.xlsx`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  }

  /**
   * Export authorized ledger data as PDF statement generated on backend.
   */
  public static async downloadPdfReport(params: {
    startDate?: string;
    endDate?: string;
    category?: string;
    type?: string;
  }): Promise<void> {
    const token = await this.ensureAuth();
    const query = new URLSearchParams();
    if (params.startDate) query.append('startDate', params.startDate);
    if (params.endDate) query.append('endDate', params.endDate);
    if (params.category && params.category !== 'ALL') query.append('category', params.category);
    if (params.type && params.type !== 'ALL') query.append('type', params.type);

    const res = await fetch(`${API_BASE}/reports/export/pdf?${query.toString()}`, {
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      }
    });

    if (!res.ok) {
      throw new Error(`PDF export failed (${res.status}): ${await res.text() || res.statusText}`);
    }

    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ArthShakti_Financial_Statement_${params.startDate || 'all'}_${params.endDate || 'present'}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  }
}

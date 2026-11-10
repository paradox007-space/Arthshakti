/**
 * ArthShakti Enterprise API Service
 * Handles authenticated communication with the Spring Boot backend.
 * Never stores or exposes third-party AI keys in the frontend.
 */

const TOKEN_KEY = 'arthshakti_jwt_token';
const API_BASE = import.meta.env.VITE_API_URL || '/api';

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

  /**
   * Ensures an active authenticated session.
   * If token is not present, performs transparent demo login.
   */
  public static async ensureAuth(): Promise<string> {
    const existing = this.getToken();
    if (existing) return existing;

    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'ujjwaldubey29aug@gmail.com',
          password: 'DemoPass@2026'
        })
      });

      if (res.ok) {
        const data = await res.json();
        this.setToken(data.token);
        return data.token;
      }
    } catch {
      // Backend might be offline during standalone frontend runs
    }
    return '';
  }

  /**
   * Send chat prompt to Arth AI server endpoint.
   */
  public static async chatWithArthAI(message: string, history: ChatMessageDto[] = []): Promise<AiChatResponse> {
    const token = await this.ensureAuth();

    const res = await fetch(`${API_BASE}/ai/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      body: JSON.stringify({ message, history })
    });

    if (!res.ok) {
      const errorText = await res.text();
      throw new Error(`Arth AI Service Error (${res.status}): ${errorText || res.statusText}`);
    }

    return await res.json();
  }

  /**
   * Fetch aggregated financial report summary with category rollups and totals.
   */
  public static async getReportSummary(params: {
    startDate?: string;
    endDate?: string;
    category?: string;
    type?: string;
  }): Promise<ReportSummaryDto> {
    const token = await this.ensureAuth();
    const query = new URLSearchParams();
    if (params.startDate) query.append('startDate', params.startDate);
    if (params.endDate) query.append('endDate', params.endDate);
    if (params.category && params.category !== 'ALL') query.append('category', params.category);
    if (params.type && params.type !== 'ALL') query.append('type', params.type);

    const res = await fetch(`${API_BASE}/reports/summary?${query.toString()}`, {
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      }
    });

    if (!res.ok) {
      throw new Error(`Report summary failed: ${res.statusText}`);
    }

    return await res.json();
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

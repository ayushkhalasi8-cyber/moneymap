export type View = 'dashboard' | 'transactions' | 'budgets' | 'reports' | 'bills' | 'notifications' | 'ai-assistant';
export type Theme = 'light' | 'dark';

export enum TransactionType {
  INCOME = 'income',
  EXPENSE = 'expense',
}

export interface Transaction {
  id: string;
  type: TransactionType;
  category: string;
  amount: number;
  date: string; // ISO string
  description: string;
  receipt?: string; // base64 encoded image
}

export interface Budget {
  category: string;
  limit: number;
  rollover: boolean;
}

export interface Category {
  id: string;
  name: string;
  icon: React.FC<{className?: string}>;
  color: string;
}

export interface Bill {
  id: string;
  name: string;
  amount: number;
  dueDate: string; // YYYY-MM-DD
  isRecurring: boolean;
  status: 'paid' | 'unpaid';
  category: string;
}

export interface AppState {
  transactions: Transaction[];
  budgets: Budget[];
  bills: Bill[];
}

export type AppAction =
  | { type: 'ADD_TRANSACTION'; payload: Transaction }
  | { type: 'UPDATE_TRANSACTION'; payload: Transaction }
  | { type: 'DELETE_TRANSACTION'; payload: string }
  | { type: 'UPDATE_BUDGET'; payload: Budget }
  | { type: 'SET_STATE'; payload: AppState }
  | { type: 'ADD_BILL'; payload: Bill }
  | { type: 'UPDATE_BILL'; payload: Bill }
  | { type: 'DELETE_BILL'; payload: string }
  | { type: 'MARK_BILL_PAID'; payload: string }; // payload is billId
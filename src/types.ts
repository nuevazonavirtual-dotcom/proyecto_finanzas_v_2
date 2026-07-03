/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Transaction {
  id: string;
  amount: number;
  category: string;
  description: string;
  date: string;
  icon: string;
  type: 'income' | 'expense';
  paymentMethod: string;
  createdAt?: any;
}

export interface Category {
  id: string;
  name: string;
  group: string;
  type: 'income' | 'expense';
  icon: string;
  color: string;
  bg: string;
}

export interface DailySpending {
  day: number;
  amount: number;
}

export interface CategoryData {
  name: string;
  value: number;
  color: string;
  percentage: number;
  amount: number;
}

export interface Goal {
  id: string;
  title: string;
  current: number;
  target: number;
  icon: string;
}

export interface UpcomingPayment {
  id: string;
  title: string;
  category: string;
  amount: number;
  date: string;
  icon: string;
  logoUrl?: string;
}

export interface BudgetItem {
  id: string;
  description: string;
  amount: number;
  date: string;
}

export interface BudgetDetails {
  monthlyIncome: { total: number; items: BudgetItem[] };
  fixedExpenses: { total: number; items: BudgetItem[] };
  savings: { total: number; items: BudgetItem[] };
  debts: { total: number; items: BudgetItem[] };
}

export interface BudgetData {
  monthlyBudget: number;
  totalSpent: number;
  availableBalance: number;
  daysRemaining: number;
  spendingPercentage: number;
  dailySpending: DailySpending[];
  recentTransactions: Transaction[];
  categoryDistribution: CategoryData[];
  savingsGoals: Goal[];
  upcomingPayments: UpcomingPayment[];
  financialHealthScore: number;
}

export interface User {
  name: string;
  age: number;
  occupation: string;
  monthly_income: number;
  monthly_spending: number;
  savings: number;
  savings_rate: number;
  financial_health_score: number;
}

export interface HealthScoreBreakdown {
  overall: number;
  savings_rate: number;
  spending_control: number;
  emergency_fund: number;
  goal_progress: number;
  financial_consistency: number;
}

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  date: string;
  merchant: string;
}

export interface Goal {
  id: string;
  name: string;
  category: string;
  target_amount: number;
  current_savings: number;
  target_date: string;
  recommended_contribution: number;
}

export interface Notification {
  id: string;
  type: 'alert' | 'reminder' | 'savings' | 'positive' | 'life_event';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}

export interface AgentStatus {
  name: string;
  status: string;
  last_activity: string;
  task: string;
  result: string;
}

export interface WorkflowStep {
  agent: string;
  task: string;
  status?: string;
  result?: string;
}

export interface ChatResponse {
  response: string;
  workflow: WorkflowStep[];
  agents: string[];
}

export interface LifeEventResult {
  recommendation: string;
  workflow: WorkflowStep[];
  agents: string[];
}

export interface CategorySpending {
  category: string;
  amount: number;
  percentage: number;
}

export interface ReportData {
  user: User;
  health: HealthScoreBreakdown;
  goals: Goal[];
  monthly_summary: {
    income: number;
    spending: number;
    savings: number;
    savings_rate: number;
  };
  top_categories: CategorySpending[];
  ai_insight: string;
  recommendations: string[];
}

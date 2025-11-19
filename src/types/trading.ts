
export interface TraderProfile {
  id: number;
  user_id: number;
  full_name?: string;
  avatar_url?: string;
  bio?: string;
  initial_capital: number;
  current_capital: number;
  risk_percentage: number;
  max_daily_loss?: number;
  max_weekly_loss?: number;
  preferred_timezone: string;
  theme_preference: string;
  notification_enabled: boolean;
  created_at: string;
  updated_at: string;
}

export interface Asset {
  id: number;
  symbol: string;
  name: string;
  asset_type: 'stock' | 'forex' | 'crypto' | 'futures' | 'options' | 'commodity';
  exchange?: string;
  description?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface StrategyCategory {
  id: number;
  user_id: number;
  name: string;
  description?: string;
  color: string;
  created_at: string;
  updated_at: string;
}

export interface Trade {
  id: number;
  user_id: number;
  asset_id: number;
  asset_symbol?: string;
  asset_name?: string;
  screenshot_url?: string | null;
  strategy_category_id?: number;
  trade_type: 'long' | 'short';
  quantity: number;
  entry_price: number;
  exit_price?: number;
  stop_loss?: number;
  take_profit?: number;
  entry_date: string;
  exit_date?: string;
  status: 'open' | 'closed' | 'cancelled';
  profit_loss?: number;
  profit_loss_percentage?: number;
  commission: number;
  fees: number;
  notes?: string;
  tags?: string[];
  risk_reward_ratio?: number;
  position_size_percentage?: number;
  created_at: string;
  updated_at: string;
}

export interface TradeScreenshot {
  id: number;
  user_id: number;
  trade_id: number;
  file_url: string;
  file_name?: string;
  file_size?: number;
  screenshot_type?: 'entry' | 'exit' | 'chart' | 'order' | 'other';
  description?: string;
  uploaded_at: string;
  created_at: string;
  updated_at: string;
}

export interface DailyNote {
  id: number;
  user_id: number;
  note_date: string;
  market_conditions?: string;
  emotional_state?: string;
  lessons_learned?: string;
  strategies_tested?: string;
  general_notes?: string;
  mood_rating?: number;
  created_at: string;
  updated_at: string;
}

export interface Goal {
  id: number;
  user_id: number;
  title: string;
  description?: string;
  goal_type?: 'profit' | 'win_rate' | 'trades_count' | 'consistency' | 'custom';
  target_value: number;
  current_value: number;
  period_type?: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly';
  start_date: string;
  end_date: string;
  status: 'active' | 'completed' | 'failed' | 'cancelled';
  achieved_at?: string;
  created_at: string;
  updated_at: string;
}

export interface DashboardStats {
  total_trades: number;
  open_trades: number;
  closed_trades: number;
  total_profit_loss: number;
  win_rate: number;
  profit_factor: number;
  average_win: number;
  average_loss: number;
  largest_win: number;
  largest_loss: number;
  current_capital: number;
  total_return_percentage: number;
}

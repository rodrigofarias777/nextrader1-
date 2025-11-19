
-- Tabela de perfis de traders
CREATE TABLE IF NOT EXISTS trader_profiles (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL UNIQUE,
  full_name VARCHAR(255),
  avatar_url TEXT,
  bio TEXT,
  initial_capital DECIMAL(15, 2) NOT NULL DEFAULT 10000,
  current_capital DECIMAL(15, 2) NOT NULL DEFAULT 10000,
  risk_percentage DECIMAL(5, 2) NOT NULL DEFAULT 2.00,
  max_daily_loss DECIMAL(15, 2),
  max_weekly_loss DECIMAL(15, 2),
  preferred_timezone VARCHAR(50) NOT NULL DEFAULT 'UTC',
  theme_preference VARCHAR(20) NOT NULL DEFAULT 'light',
  notification_enabled BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Tabela de ativos
CREATE TABLE IF NOT EXISTS assets (
  id SERIAL PRIMARY KEY,
  symbol VARCHAR(20) NOT NULL UNIQUE,
  name VARCHAR(255) NOT NULL,
  asset_type VARCHAR(50) NOT NULL,
  exchange VARCHAR(100),
  description TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Tabela de categorias de estratégias
CREATE TABLE IF NOT EXISTS strategy_categories (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  color VARCHAR(7) NOT NULL DEFAULT '#6366f1',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Tabela de trades
CREATE TABLE IF NOT EXISTS trades (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL,
  asset_id INTEGER NOT NULL REFERENCES assets(id),
  strategy_category_id INTEGER REFERENCES strategy_categories(id),
  trade_type VARCHAR(10) NOT NULL,
  quantity DECIMAL(15, 8) NOT NULL,
  entry_price DECIMAL(15, 8) NOT NULL,
  exit_price DECIMAL(15, 8),
  stop_loss DECIMAL(15, 8),
  take_profit DECIMAL(15, 8),
  entry_date TIMESTAMP NOT NULL,
  exit_date TIMESTAMP,
  status VARCHAR(20) NOT NULL DEFAULT 'open',
  profit_loss DECIMAL(15, 2),
  profit_loss_percentage DECIMAL(10, 4),
  commission DECIMAL(15, 2) NOT NULL DEFAULT 0,
  fees DECIMAL(15, 2) NOT NULL DEFAULT 0,
  notes TEXT,
  tags TEXT[],
  risk_reward_ratio DECIMAL(10, 2),
  position_size_percentage DECIMAL(5, 2),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Tabela de screenshots de trades
CREATE TABLE IF NOT EXISTS trade_screenshots (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL,
  trade_id INTEGER NOT NULL REFERENCES trades(id) ON DELETE CASCADE,
  file_url TEXT NOT NULL,
  file_name VARCHAR(255),
  file_size INTEGER,
  screenshot_type VARCHAR(20),
  description TEXT,
  uploaded_at TIMESTAMP DEFAULT NOW(),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Tabela de notas diárias
CREATE TABLE IF NOT EXISTS daily_notes (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL,
  note_date DATE NOT NULL,
  market_conditions TEXT,
  emotional_state TEXT,
  lessons_learned TEXT,
  strategies_tested TEXT,
  general_notes TEXT,
  mood_rating INTEGER CHECK (mood_rating >= 1 AND mood_rating <= 5),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, note_date)
);

-- Tabela de metas
CREATE TABLE IF NOT EXISTS goals (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  goal_type VARCHAR(50),
  target_value DECIMAL(15, 2) NOT NULL,
  current_value DECIMAL(15, 2) NOT NULL DEFAULT 0,
  period_type VARCHAR(20),
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'active',
  achieved_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Índices para melhor performance
CREATE INDEX IF NOT EXISTS idx_trader_profiles_user_id ON trader_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_assets_symbol ON assets(symbol);
CREATE INDEX IF NOT EXISTS idx_assets_type ON assets(asset_type);
CREATE INDEX IF NOT EXISTS idx_strategy_categories_user_id ON strategy_categories(user_id);
CREATE INDEX IF NOT EXISTS idx_trades_user_id ON trades(user_id);
CREATE INDEX IF NOT EXISTS idx_trades_asset_id ON trades(asset_id);
CREATE INDEX IF NOT EXISTS idx_trades_status ON trades(status);
CREATE INDEX IF NOT EXISTS idx_trades_entry_date ON trades(entry_date);
CREATE INDEX IF NOT EXISTS idx_trade_screenshots_trade_id ON trade_screenshots(trade_id);
CREATE INDEX IF NOT EXISTS idx_trade_screenshots_user_id ON trade_screenshots(user_id);
CREATE INDEX IF NOT EXISTS idx_daily_notes_user_id ON daily_notes(user_id);
CREATE INDEX IF NOT EXISTS idx_daily_notes_date ON daily_notes(note_date);
CREATE INDEX IF NOT EXISTS idx_goals_user_id ON goals(user_id);
CREATE INDEX IF NOT EXISTS idx_goals_status ON goals(status);

-- Inserir alguns ativos padrão
INSERT INTO assets (symbol, name, asset_type, exchange, is_active)
VALUES 
  ('BTCUSD', 'Bitcoin', 'crypto', 'Binance', true),
  ('ETHUSD', 'Ethereum', 'crypto', 'Binance', true),
  ('EURUSD', 'Euro/Dólar', 'forex', 'Forex', true),
  ('GBPUSD', 'Libra/Dólar', 'forex', 'Forex', true),
  ('PETR4', 'Petrobras PN', 'stock', 'B3', true),
  ('VALE3', 'Vale ON', 'stock', 'B3', true),
  ('WINFUT', 'Mini Índice Futuro', 'futures', 'B3', true),
  ('WDOFUT', 'Mini Dólar Futuro', 'futures', 'B3', true)
ON CONFLICT (symbol) DO NOTHING;

-- Comentários nas tabelas
COMMENT ON TABLE trader_profiles IS 'Perfis dos traders com configurações e preferências';
COMMENT ON TABLE assets IS 'Ativos disponíveis para negociação';
COMMENT ON TABLE strategy_categories IS 'Categorias de estratégias personalizadas por usuário';
COMMENT ON TABLE trades IS 'Registro de todas as operações realizadas';
COMMENT ON TABLE trade_screenshots IS 'Screenshots anexados às operações';
COMMENT ON TABLE daily_notes IS 'Diário de notas e reflexões diárias';
COMMENT ON TABLE goals IS 'Metas e objetivos dos traders';

COMMENT ON COLUMN trades.trade_type IS 'Tipo da operação: long ou short';
COMMENT ON COLUMN trades.status IS 'Status da operação: open, closed, cancelled';
COMMENT ON COLUMN trades.profit_loss IS 'Lucro ou prejuízo em valor absoluto';
COMMENT ON COLUMN trades.profit_loss_percentage IS 'Lucro ou prejuízo em percentual';
COMMENT ON COLUMN daily_notes.mood_rating IS 'Avaliação do humor de 1 a 5';
COMMENT ON COLUMN goals.status IS 'Status da meta: active, completed, failed, cancelled';

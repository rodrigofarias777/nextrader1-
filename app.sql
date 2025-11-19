
-- Tabela de perfis de trader (extensão do usuário)
CREATE TABLE trader_profiles (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    full_name VARCHAR(200),
    avatar_url TEXT,
    bio TEXT,
    initial_capital DECIMAL(15, 2) DEFAULT 0,
    current_capital DECIMAL(15, 2) DEFAULT 0,
    risk_percentage DECIMAL(5, 2) DEFAULT 2.00,
    max_daily_loss DECIMAL(15, 2),
    max_weekly_loss DECIMAL(15, 2),
    preferred_timezone VARCHAR(50) DEFAULT 'UTC',
    theme_preference VARCHAR(20) DEFAULT 'light',
    notification_enabled BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Inserir perfil padrão para o admin
INSERT INTO trader_profiles (user_id, full_name) VALUES (1, 'Administrator');

-- Tabela de ativos negociados
CREATE TABLE assets (
    id BIGSERIAL PRIMARY KEY,
    symbol VARCHAR(20) NOT NULL UNIQUE,
    name VARCHAR(200) NOT NULL,
    asset_type VARCHAR(50) NOT NULL CHECK (asset_type IN ('stock', 'forex', 'crypto', 'futures', 'options', 'commodity')),
    exchange VARCHAR(100),
    description TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de categorias de estratégia
CREATE TABLE strategy_categories (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    color VARCHAR(7) DEFAULT '#6366f1',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Tabela principal de trades
CREATE TABLE trades (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    asset_id BIGINT NOT NULL,
    strategy_category_id BIGINT,
    trade_type VARCHAR(20) NOT NULL CHECK (trade_type IN ('long', 'short')),
    quantity DECIMAL(15, 4) NOT NULL,
    entry_price DECIMAL(15, 4) NOT NULL,
    exit_price DECIMAL(15, 4),
    stop_loss DECIMAL(15, 4),
    take_profit DECIMAL(15, 4),
    entry_date TIMESTAMP WITH TIME ZONE NOT NULL,
    exit_date TIMESTAMP WITH TIME ZONE,
    status VARCHAR(20) DEFAULT 'open' CHECK (status IN ('open', 'closed', 'cancelled')),
    profit_loss DECIMAL(15, 2),
    profit_loss_percentage DECIMAL(8, 4),
    commission DECIMAL(10, 2) DEFAULT 0,
    fees DECIMAL(10, 2) DEFAULT 0,
    notes TEXT,
    tags TEXT[],
    risk_reward_ratio DECIMAL(5, 2),
    position_size_percentage DECIMAL(5, 2),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de screenshots dos trades
CREATE TABLE trade_screenshots (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    trade_id BIGINT NOT NULL,
    file_url TEXT NOT NULL,
    file_name VARCHAR(255),
    file_size BIGINT,
    screenshot_type VARCHAR(50) CHECK (screenshot_type IN ('entry', 'exit', 'chart', 'order', 'other')),
    description TEXT,
    uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de notas diárias
CREATE TABLE daily_notes (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    note_date DATE NOT NULL,
    market_conditions TEXT,
    emotional_state VARCHAR(50),
    lessons_learned TEXT,
    strategies_tested TEXT,
    general_notes TEXT,
    mood_rating INTEGER CHECK (mood_rating >= 1 AND mood_rating <= 5),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, note_date)
);

-- Tabela de metas
CREATE TABLE goals (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    goal_type VARCHAR(50) CHECK (goal_type IN ('profit', 'win_rate', 'trades_count', 'consistency', 'custom')),
    target_value DECIMAL(15, 2),
    current_value DECIMAL(15, 2) DEFAULT 0,
    period_type VARCHAR(20) CHECK (period_type IN ('daily', 'weekly', 'monthly', 'quarterly', 'yearly')),
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'completed', 'failed', 'cancelled')),
    achieved_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de conquistas (gamificação)
CREATE TABLE achievements (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    icon_url TEXT,
    achievement_type VARCHAR(50),
    requirement_value INTEGER,
    points INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de conquistas dos usuários
CREATE TABLE user_achievements (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    achievement_id BIGINT NOT NULL,
    achieved_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, achievement_id)
);

-- Tabela de planos de assinatura
CREATE TABLE subscription_plans (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    billing_period VARCHAR(20) CHECK (billing_period IN ('monthly', 'yearly')),
    max_trades_per_month INTEGER,
    features JSONB,
    stripe_price_id VARCHAR(255),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de assinaturas dos usuários
CREATE TABLE user_subscriptions (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    plan_id BIGINT NOT NULL,
    stripe_subscription_id VARCHAR(255),
    stripe_customer_id VARCHAR(255),
    status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'cancelled', 'expired', 'past_due', 'trialing')),
    current_period_start TIMESTAMP WITH TIME ZONE,
    current_period_end TIMESTAMP WITH TIME ZONE,
    cancel_at_period_end BOOLEAN DEFAULT false,
    cancelled_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de histórico de pagamentos
CREATE TABLE payment_history (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    subscription_id BIGINT,
    stripe_payment_intent_id VARCHAR(255),
    amount DECIMAL(10, 2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    status VARCHAR(50) CHECK (status IN ('succeeded', 'pending', 'failed', 'refunded')),
    payment_method VARCHAR(50),
    paid_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de configurações de alerta
CREATE TABLE alert_settings (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    alert_type VARCHAR(50) NOT NULL,
    is_enabled BOOLEAN DEFAULT true,
    threshold_value DECIMAL(15, 2),
    notification_method VARCHAR(50) CHECK (notification_method IN ('email', 'push', 'both')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, alert_type)
);

-- Habilitar RLS em todas as tabelas relacionadas ao usuário
ALTER TABLE trader_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE strategy_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE trades ENABLE ROW LEVEL SECURITY;
ALTER TABLE trade_screenshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE alert_settings ENABLE ROW LEVEL SECURITY;

-- Políticas RLS para trader_profiles
CREATE POLICY trader_profiles_select_policy ON trader_profiles
    FOR SELECT USING (user_id = uid());

CREATE POLICY trader_profiles_insert_policy ON trader_profiles
    FOR INSERT WITH CHECK (user_id = uid());

CREATE POLICY trader_profiles_update_policy ON trader_profiles
    FOR UPDATE USING (user_id = uid()) WITH CHECK (user_id = uid());

CREATE POLICY trader_profiles_delete_policy ON trader_profiles
    FOR DELETE USING (user_id = uid());

-- Políticas RLS para strategy_categories
CREATE POLICY strategy_categories_select_policy ON strategy_categories
    FOR SELECT USING (user_id = uid());

CREATE POLICY strategy_categories_insert_policy ON strategy_categories
    FOR INSERT WITH CHECK (user_id = uid());

CREATE POLICY strategy_categories_update_policy ON strategy_categories
    FOR UPDATE USING (user_id = uid()) WITH CHECK (user_id = uid());

CREATE POLICY strategy_categories_delete_policy ON strategy_categories
    FOR DELETE USING (user_id = uid());

-- Políticas RLS para trades
CREATE POLICY trades_select_policy ON trades
    FOR SELECT USING (user_id = uid());

CREATE POLICY trades_insert_policy ON trades
    FOR INSERT WITH CHECK (user_id = uid());

CREATE POLICY trades_update_policy ON trades
    FOR UPDATE USING (user_id = uid()) WITH CHECK (user_id = uid());

CREATE POLICY trades_delete_policy ON trades
    FOR DELETE USING (user_id = uid());

-- Políticas RLS para trade_screenshots
CREATE POLICY trade_screenshots_select_policy ON trade_screenshots
    FOR SELECT USING (user_id = uid());

CREATE POLICY trade_screenshots_insert_policy ON trade_screenshots
    FOR INSERT WITH CHECK (user_id = uid());

CREATE POLICY trade_screenshots_update_policy ON trade_screenshots
    FOR UPDATE USING (user_id = uid()) WITH CHECK (user_id = uid());

CREATE POLICY trade_screenshots_delete_policy ON trade_screenshots
    FOR DELETE USING (user_id = uid());

-- Políticas RLS para daily_notes
CREATE POLICY daily_notes_select_policy ON daily_notes
    FOR SELECT USING (user_id = uid());

CREATE POLICY daily_notes_insert_policy ON daily_notes
    FOR INSERT WITH CHECK (user_id = uid());

CREATE POLICY daily_notes_update_policy ON daily_notes
    FOR UPDATE USING (user_id = uid()) WITH CHECK (user_id = uid());

CREATE POLICY daily_notes_delete_policy ON daily_notes
    FOR DELETE USING (user_id = uid());

-- Políticas RLS para goals
CREATE POLICY goals_select_policy ON goals
    FOR SELECT USING (user_id = uid());

CREATE POLICY goals_insert_policy ON goals
    FOR INSERT WITH CHECK (user_id = uid());

CREATE POLICY goals_update_policy ON goals
    FOR UPDATE USING (user_id = uid()) WITH CHECK (user_id = uid());

CREATE POLICY goals_delete_policy ON goals
    FOR DELETE USING (user_id = uid());

-- Políticas RLS para user_achievements
CREATE POLICY user_achievements_select_policy ON user_achievements
    FOR SELECT USING (user_id = uid());

CREATE POLICY user_achievements_insert_policy ON user_achievements
    FOR INSERT WITH CHECK (user_id = uid());

CREATE POLICY user_achievements_update_policy ON user_achievements
    FOR UPDATE USING (user_id = uid()) WITH CHECK (user_id = uid());

CREATE POLICY user_achievements_delete_policy ON user_achievements
    FOR DELETE USING (user_id = uid());

-- Políticas RLS para user_subscriptions
CREATE POLICY user_subscriptions_select_policy ON user_subscriptions
    FOR SELECT USING (user_id = uid());

CREATE POLICY user_subscriptions_insert_policy ON user_subscriptions
    FOR INSERT WITH CHECK (user_id = uid());

CREATE POLICY user_subscriptions_update_policy ON user_subscriptions
    FOR UPDATE USING (user_id = uid()) WITH CHECK (user_id = uid());

CREATE POLICY user_subscriptions_delete_policy ON user_subscriptions
    FOR DELETE USING (user_id = uid());

-- Políticas RLS para payment_history
CREATE POLICY payment_history_select_policy ON payment_history
    FOR SELECT USING (user_id = uid());

CREATE POLICY payment_history_insert_policy ON payment_history
    FOR INSERT WITH CHECK (user_id = uid());

CREATE POLICY payment_history_update_policy ON payment_history
    FOR UPDATE USING (user_id = uid()) WITH CHECK (user_id = uid());

CREATE POLICY payment_history_delete_policy ON payment_history
    FOR DELETE USING (user_id = uid());

-- Políticas RLS para alert_settings
CREATE POLICY alert_settings_select_policy ON alert_settings
    FOR SELECT USING (user_id = uid());

CREATE POLICY alert_settings_insert_policy ON alert_settings
    FOR INSERT WITH CHECK (user_id = uid());

CREATE POLICY alert_settings_update_policy ON alert_settings
    FOR UPDATE USING (user_id = uid()) WITH CHECK (user_id = uid());

CREATE POLICY alert_settings_delete_policy ON alert_settings
    FOR DELETE USING (user_id = uid());

-- Criar índices para melhorar performance
CREATE INDEX idx_trader_profiles_user_id ON trader_profiles(user_id);
CREATE INDEX idx_strategy_categories_user_id ON strategy_categories(user_id);
CREATE INDEX idx_trades_user_id ON trades(user_id);
CREATE INDEX idx_trades_asset_id ON trades(asset_id);
CREATE INDEX idx_trades_status ON trades(status);
CREATE INDEX idx_trades_entry_date ON trades(entry_date);
CREATE INDEX idx_trade_screenshots_user_id ON trade_screenshots(user_id);
CREATE INDEX idx_trade_screenshots_trade_id ON trade_screenshots(trade_id);
CREATE INDEX idx_daily_notes_user_id ON daily_notes(user_id);
CREATE INDEX idx_daily_notes_note_date ON daily_notes(note_date);
CREATE INDEX idx_goals_user_id ON goals(user_id);
CREATE INDEX idx_goals_status ON goals(status);
CREATE INDEX idx_user_achievements_user_id ON user_achievements(user_id);
CREATE INDEX idx_user_subscriptions_user_id ON user_subscriptions(user_id);
CREATE INDEX idx_user_subscriptions_status ON user_subscriptions(status);
CREATE INDEX idx_payment_history_user_id ON payment_history(user_id);
CREATE INDEX idx_alert_settings_user_id ON alert_settings(user_id);

-- Dados de exemplo para ativos (sem RLS, dados compartilhados)
INSERT INTO assets (symbol, name, asset_type, exchange) VALUES
('AAPL', 'Apple Inc.', 'stock', 'NASDAQ'),
('GOOGL', 'Alphabet Inc.', 'stock', 'NASDAQ'),
('MSFT', 'Microsoft Corporation', 'stock', 'NASDAQ'),
('TSLA', 'Tesla Inc.', 'stock', 'NASDAQ'),
('AMZN', 'Amazon.com Inc.', 'stock', 'NASDAQ'),
('EUR/USD', 'Euro / US Dollar', 'forex', 'Forex'),
('GBP/USD', 'British Pound / US Dollar', 'forex', 'Forex'),
('USD/JPY', 'US Dollar / Japanese Yen', 'forex', 'Forex'),
('BTC/USD', 'Bitcoin / US Dollar', 'crypto', 'Crypto'),
('ETH/USD', 'Ethereum / US Dollar', 'crypto', 'Crypto'),
('ES', 'E-mini S&P 500', 'futures', 'CME'),
('NQ', 'E-mini NASDAQ-100', 'futures', 'CME'),
('GC', 'Gold Futures', 'commodity', 'COMEX'),
('CL', 'Crude Oil Futures', 'commodity', 'NYMEX');

-- Dados de exemplo para planos de assinatura (sem RLS, dados compartilhados)
INSERT INTO subscription_plans (name, description, price, billing_period, max_trades_per_month, features) VALUES
('Free', 'Plano gratuito com funcionalidades básicas', 0.00, 'monthly', 10, 
 '{"dashboard": true, "basic_analytics": true, "trade_limit": 10, "screenshots": 1}'::jsonb),
('Pro', 'Plano profissional com análises avançadas', 29.99, 'monthly', NULL, 
 '{"dashboard": true, "advanced_analytics": true, "unlimited_trades": true, "screenshots": 5, "export_data": true, "custom_strategies": true}'::jsonb),
('Premium', 'Plano premium com todos os recursos', 79.99, 'monthly', NULL, 
 '{"dashboard": true, "advanced_analytics": true, "unlimited_trades": true, "screenshots": "unlimited", "export_data": true, "custom_strategies": true, "priority_support": true, "ai_insights": true, "api_access": true}'::jsonb);

-- Dados de exemplo para conquistas (sem RLS, dados compartilhados)
INSERT INTO achievements (name, description, icon_url, achievement_type, requirement_value, points) VALUES
('First Trade', 'Registre sua primeira operação', 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=100', 'trades_count', 1, 10),
('10 Trades', 'Complete 10 operações', 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=100', 'trades_count', 10, 50),
('50 Trades', 'Complete 50 operações', 'https://images.unsplash.com/photo-1642790106117-e829e14a795f?w=100', 'trades_count', 50, 100),
('First Profit', 'Obtenha seu primeiro lucro', 'https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?w=100', 'profit', 1, 25),
('Consistent Trader', 'Mantenha 5 dias consecutivos de lucro', 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=100', 'consistency', 5, 150),
('Risk Manager', 'Complete 20 trades sem exceder 2% de risco', 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=100', 'risk_management', 20, 200),
('Goal Achiever', 'Alcance sua primeira meta', 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=100', 'goals', 1, 100),
('Profitable Month', 'Termine um mês com lucro', 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=100', 'monthly_profit', 1, 300);

-- Adicionar campos necessários para integração completa com Stripe
ALTER TABLE subscription_plans 
ADD COLUMN IF NOT EXISTS stripe_product_id VARCHAR(255),
ADD COLUMN IF NOT EXISTS trial_period_days INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS sort_order INTEGER DEFAULT 0;

-- Criar índice para melhor performance
CREATE INDEX IF NOT EXISTS idx_subscription_plans_stripe_price_id 
ON subscription_plans(stripe_price_id);

-- Adicionar campos para rastreamento de webhooks da Stripe
ALTER TABLE user_subscriptions
ADD COLUMN IF NOT EXISTS trial_start TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS trial_end TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS metadata JSONB DEFAULT '{}'::jsonb;

-- Criar tabela para eventos de webhook da Stripe
CREATE TABLE IF NOT EXISTS stripe_webhook_events (
    id BIGSERIAL PRIMARY KEY,
    stripe_event_id VARCHAR(255) UNIQUE NOT NULL,
    event_type VARCHAR(100) NOT NULL,
    payload JSONB NOT NULL,
    processed BOOLEAN DEFAULT false,
    processing_error TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    processed_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_stripe_webhook_events_type ON stripe_webhook_events(event_type);
CREATE INDEX idx_stripe_webhook_events_processed ON stripe_webhook_events(processed);

-- Atualizar planos existentes com dados de exemplo (você deve substituir pelos IDs reais da Stripe)
UPDATE subscription_plans 
SET 
    stripe_product_id = 'prod_' || LOWER(REPLACE(name, ' ', '_')),
    sort_order = CASE 
        WHEN name = 'Free' THEN 1
        WHEN name = 'Pro' THEN 2
        WHEN name = 'Premium' THEN 3
        ELSE 99
    END
WHERE stripe_product_id IS NULL;

-- Comentários para documentação
COMMENT ON TABLE stripe_webhook_events IS 'Armazena eventos de webhook da Stripe para processamento e auditoria';
COMMENT ON COLUMN subscription_plans.stripe_product_id IS 'ID do produto no Stripe';
COMMENT ON COLUMN subscription_plans.stripe_price_id IS 'ID do preço no Stripe (usado para criar checkout sessions)';
COMMENT ON COLUMN subscription_plans.trial_period_days IS 'Número de dias de trial gratuito';
COMMENT ON COLUMN user_subscriptions.metadata IS 'Dados adicionais da assinatura em formato JSON';

-- Remover tabelas relacionadas a planos e assinaturas
DROP TABLE IF EXISTS payment_history CASCADE;
DROP TABLE IF EXISTS user_subscriptions CASCADE;
DROP TABLE IF EXISTS subscription_plans CASCADE;
DROP TABLE IF EXISTS stripe_webhook_events CASCADE;

-- As demais tabelas do sistema de trading permanecem intactas:
-- - trades (operações)
-- - trade_screenshots (screenshots das operações)
-- - trader_profiles (perfis dos traders)
-- - assets (ativos negociados)
-- - strategy_categories (categorias de estratégias)
-- - daily_notes (notas diárias)
-- - goals (metas)
-- - achievements (conquistas)
-- - user_achievements (conquistas dos usuários)
-- - alert_settings (configurações de alertas)

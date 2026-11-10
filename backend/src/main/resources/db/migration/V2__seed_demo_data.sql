-- ArthShakti Seed Data
-- Demo User & Demo Admin with BCrypt hashed passwords

-- 1. Users
-- Demo User Password: DemoPass@2026 ($2a$10$dXJ3SW6G7P50lGmMkkmwe.20cQQubK3.HZWzG3YB1tlRy.fqvM/BG)
-- Demo Admin Password: AdminSecure@2026 ($2a$10$dXJ3SW6G7P50lGmMkkmwe.20cQQubK3.HZWzG3YB1tlRy.fqvM/BG)
INSERT INTO users (id, email, password_hash, full_name, role, phone, status)
VALUES 
('usr_001', 'vikram.sharma@arthshakti.in', '$2a$10$dXJ3SW6G7P50lGmMkkmwe.20cQQubK3.HZWzG3YB1tlRy.fqvM/BG', 'Vikram Sharma', 'USER', '+91 98765 43210', 'ACTIVE'),
('adm_001', 'admin@arthshakti.in', '$2a$10$dXJ3SW6G7P50lGmMkkmwe.20cQQubK3.HZWzG3YB1tlRy.fqvM/BG', 'Priya Sen (Admin)', 'ADMIN', '+91 99887 76655', 'ACTIVE');

-- 2. Financial Accounts
INSERT INTO financial_accounts (id, user_id, name, bank_name, account_number_masked, account_type, balance, last_synced, sync_status, is_mock)
VALUES
('acc_01', 'usr_001', 'HDFC Corporate Salary', 'HDFC Bank', '•••• 4892', 'SALARY', 215450.00, '2 mins ago', 'SYNCED', TRUE),
('acc_02', 'usr_001', 'ICICI Emergency Savings', 'ICICI Bank', '•••• 9104', 'SAVINGS', 141339.00, '15 mins ago', 'SYNCED', TRUE),
('acc_03', 'usr_001', 'Zerodha Mutual Funds & Equity', 'Zerodha Broking Ltd', '•••• 7721', 'INVESTMENT', 100000.00, 'Today, 09:30 AM', 'SYNCED', TRUE);

-- 3. Categories
INSERT INTO categories (id, user_id, name, color, icon_name)
VALUES
('cat_01', 'usr_001', 'Food & Dining', '#ec4899', 'Utensils'),
('cat_02', 'usr_001', 'Shopping & Apparel', '#8b5cf6', 'ShoppingBag'),
('cat_03', 'usr_001', 'Utilities & Subscriptions', '#00f2fe', 'Zap'),
('cat_04', 'usr_001', 'Travel & Mobility', '#38bdf8', 'Car'),
('cat_05', 'usr_001', 'Healthcare & Wellness', '#10b981', 'HeartPulse'),
('cat_06', 'usr_001', 'Salary & Compensation', '#10b981', 'DollarSign'),
('cat_07', 'usr_001', 'Investment & Capital', '#a855f7', 'TrendingUp');

-- 4. Budgets
INSERT INTO budgets (id, user_id, category_name, allocated_amount, month_year)
VALUES
('b_01', 'usr_001', 'Food & Dining', 28000.00, '2026-10'),
('b_02', 'usr_001', 'Shopping & Apparel', 20000.00, '2026-10'),
('b_03', 'usr_001', 'Utilities & Subscriptions', 15000.00, '2026-10'),
('b_04', 'usr_001', 'Travel & Mobility', 12000.00, '2026-10'),
('b_05', 'usr_001', 'Healthcare & Wellness', 10000.00, '2026-10');

-- 5. Savings Goals
INSERT INTO savings_goals (id, user_id, title, target_amount, current_amount, deadline, category)
VALUES
('g_01', 'usr_001', 'Emergency Rainy Day Fund', 300000.00, 240000.00, 'Dec 2026', 'Security'),
('g_02', 'usr_001', 'Tata Nexon EV Down-payment', 400000.00, 160000.00, 'Jul 2027', 'Vehicle'),
('g_03', 'usr_001', 'Annual Family Vacation (Himachal)', 100000.00, 75000.00, 'May 2027', 'Leisure');

-- 6. Transactions
INSERT INTO transactions (id, user_id, account_id, account_name, description, merchant, amount, type, category, payment_method, status, is_imported, notes)
VALUES
('tx_101', 'usr_001', 'acc_01', 'HDFC Corporate Salary', 'Swiggy Gourmet Dinner Delivery', 'Swiggy', 1420.00, 'EXPENSE', 'Food & Dining', 'UPI', 'VERIFIED', TRUE, 'Dinner with family'),
('tx_102', 'usr_001', 'acc_01', 'HDFC Corporate Salary', 'DMart Supermarket Grocery Restock', 'DMart', 4850.00, 'EXPENSE', 'Shopping', 'DEBIT_CARD', 'VERIFIED', TRUE, 'Monthly grocery basket'),
('tx_103', 'usr_001', 'acc_02', 'ICICI Emergency Savings', 'BESCOM Electricity Bill Payment', 'BESCOM Portal', 2340.00, 'EXPENSE', 'Utilities & Bills', 'NET_BANKING', 'VERIFIED', TRUE, 'Quarterly power bill'),
('tx_104', 'usr_001', 'acc_01', 'HDFC Corporate Salary', 'TCS Monthly Professional Salary Credit', 'Tata Consultancy Services', 125000.00, 'INCOME', 'Salary', 'NET_BANKING', 'VERIFIED', TRUE, 'Direct salary deposit'),
('tx_105', 'usr_001', 'acc_01', 'HDFC Corporate Salary', 'Zerodha Coin Nifty 50 Index SIP', 'Zerodha Broking Ltd', 20000.00, 'EXPENSE', 'Investment', 'AUTO_DEBIT', 'VERIFIED', TRUE, 'Monthly index fund accumulation'),
('tx_106', 'usr_001', 'acc_01', 'HDFC Corporate Salary', 'Uber Premier Airport Ride', 'Uber India', 1250.00, 'EXPENSE', 'Travel & Commute', 'UPI', 'VERIFIED', TRUE, 'Airport drop'),
('tx_107', 'usr_001', 'acc_01', 'HDFC Corporate Salary', 'Cult.fit Annual Fitness Pass', 'Curefit Healthcare', 5611.00, 'EXPENSE', 'Healthcare & Fitness', 'CREDIT_CARD', 'VERIFIED', FALSE, 'Annual gym & yoga');

-- 7. Audit Logs
INSERT INTO audit_logs (id, user_id, actor, event, severity, ip_address)
VALUES
('log_01', 'usr_001', 'system_scheduler', 'Bank Feed Synchronization: Reconciled 7 ledger entries', 'INFO', '127.0.0.1'),
('log_02', 'adm_001', 'priya.sen@arthshakti.in', 'Admin Session: Role permission boundary check', 'INFO', '127.0.0.1');

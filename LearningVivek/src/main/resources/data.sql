insert into users (id, username, password, full_name, created_at)
values
    (1, 'demo_user', '$2y$10$01FgDuE7rrxUlpT8CpPUjO3NbKCS1ix4WtSyKnlcZuFQsBU0c/VMO', 'Demo User', now() - interval '20 day'),
    (2, 'priya_ops', '$2y$10$01FgDuE7rrxUlpT8CpPUjO3NbKCS1ix4WtSyKnlcZuFQsBU0c/VMO', 'Priya Operations', now() - interval '15 day')
on conflict (id) do nothing;

insert into accounts (id, user_id, account_number, sort_code, account_type, balance, created_at)
values
    (101, 1, '10000101', '12-34-56', 'SAVINGS', 186500.75, now() - interval '18 day'),
    (102, 1, '10000102', '12-34-56', 'CURRENT', 48500.00, now() - interval '17 day'),
    (201, 2, '10000201', '45-67-89', 'SAVINGS', 91000.20, now() - interval '11 day')
on conflict (id) do nothing;

insert into transactions (id, source_account_id, destination_account_id, account_id, amount, type, status, created_at, description)
values
    (10001, null, null, 101, 200000.00, 'DEPOSIT', 'SUCCESS', now() - interval '10 day', 'Initial funding'),
    (10002, 101, 201, 101, 52000.00, 'TRANSFER', 'SUCCESS', now() - interval '9 day', 'Partner settlement'),
    (10003, null, null, 102, 50000.00, 'DEPOSIT', 'SUCCESS', now() - interval '8 day', 'Cash deposit'),
    (10004, 102, 101, 102, 12000.00, 'TRANSFER', 'SUCCESS', now() - interval '7 day', 'Liquidity move'),
    (10005, null, null, 101, 7000.00, 'WITHDRAW', 'SUCCESS', now() - interval '6 day', 'ATM withdrawal'),
    (10006, 101, 201, 101, 62000.00, 'TRANSFER', 'SUCCESS', now() - interval '3 day', 'Vendor payout'),
    (10007, 101, 201, 101, 1600.00, 'TRANSFER', 'SUCCESS', now() - interval '2 day 03:15:00', 'Night transfer'),
    (10008, null, null, 201, 9000.00, 'DEPOSIT', 'SUCCESS', now() - interval '1 day', 'Reversal credit')
on conflict (id) do nothing;

insert into fraud_alerts (id, transaction_id, account_id, rule_name, explanation, created_at)
values
    (501, 10002, 101, 'LargeAmountRule', 'This transfer amount is unusually high for the account profile and should be reviewed.', now() - interval '9 day'),
    (502, 10006, 101, 'LargeAmountRule', 'A second high-value transfer in a short period indicates elevated fraud risk.', now() - interval '3 day'),
    (503, 10007, 101, 'OddHourRule', 'A transaction was initiated during unusual hours, which can indicate account misuse.', now() - interval '2 day 03:15:00')
on conflict (id) do nothing;

insert into audit_log (id, transaction_id, message, created_at)
values
    (9001, 10002, 'Transfer processed', now() - interval '9 day'),
    (9002, 10004, 'Transfer processed', now() - interval '7 day'),
    (9003, 10006, 'Transfer processed', now() - interval '3 day'),
    (9004, 10007, 'Transfer processed', now() - interval '2 day 03:15:00')
on conflict (id) do nothing;

insert into investments (id, user_id, instrument_type, instrument_name, units, invested_amount, current_value, created_at)
values
    (7001, 1, 'MUTUAL_FUND', 'Vivek Growth Equity Fund', 140.5000, 45000.00, 48420.00, now() - interval '80 day'),
    (7002, 1, 'STOCK', 'NeoBank Tech Basket', 62.0000, 31000.00, 35620.00, now() - interval '52 day'),
    (7003, 2, 'BOND', 'India Secure Bond 2029', 95.0000, 50000.00, 52200.00, now() - interval '44 day')
on conflict (id) do nothing;

insert into cards (id, user_id, account_id, card_type, status, last_four, available_limit, created_at, status_updated_at)
values
    (8101, 1, 101, 'VISA_PLATINUM', 'ACTIVE', '8921', 320000.00, now() - interval '60 day', now() - interval '60 day'),
    (8102, 1, 102, 'MASTER_WORLD', 'ACTIVE', '1145', 185000.00, now() - interval '50 day', now() - interval '50 day'),
    (8103, 2, 201, 'VISA_SIGNATURE', 'ACTIVE', '7362', 210000.00, now() - interval '30 day', now() - interval '30 day')
on conflict (id) do nothing;

insert into bill_payments (id, user_id, account_id, biller_name, category, amount, status, due_date, paid_at)
values
    (8201, 1, 101, 'Airtel Broadband', 'INTERNET', 1299.00, 'PAID', current_date - 10, now() - interval '9 day'),
    (8202, 1, 102, 'BESCOM Electricity', 'UTILITY', 3650.00, 'DUE', current_date + 4, null),
    (8203, 2, 201, 'Water Board', 'UTILITY', 890.00, 'DUE', current_date + 6, null)
on conflict (id) do nothing;

insert into savings_goals (id, user_id, goal_name, target_amount, current_amount, target_date, status, created_at)
values
    (8301, 1, 'Europe Vacation', 300000.00, 82500.00, current_date + 320, 'IN_PROGRESS', now() - interval '40 day'),
    (8302, 1, 'Emergency Reserve', 500000.00, 260000.00, current_date + 600, 'IN_PROGRESS', now() - interval '120 day'),
    (8303, 2, 'Home Down Payment', 1200000.00, 305000.00, current_date + 850, 'IN_PROGRESS', now() - interval '70 day')
on conflict (id) do nothing;

insert into loan_offers (id, user_id, product_name, interest_rate, eligible_amount, tenure_months, status, created_at)
values
    (8401, 1, 'Personal Flexi Loan', 11.250, 750000.00, 60, 'PRE_APPROVED', now() - interval '5 day'),
    (8402, 1, 'Car Loan Prime', 9.100, 1250000.00, 84, 'ELIGIBLE', now() - interval '5 day'),
    (8403, 2, 'Business Growth Loan', 10.850, 2500000.00, 72, 'ELIGIBLE', now() - interval '5 day')
on conflict (id) do nothing;

select setval('users_id_seq', (select coalesce(max(id), 1) from users), true);
select setval('accounts_id_seq', (select coalesce(max(id), 1) from accounts), true);
select setval('transactions_id_seq', (select coalesce(max(id), 1) from transactions), true);
select setval('fraud_alerts_id_seq', (select coalesce(max(id), 1) from fraud_alerts), true);
select setval('audit_log_id_seq', (select coalesce(max(id), 1) from audit_log), true);
select setval('investments_id_seq', (select coalesce(max(id), 1) from investments), true);
select setval('cards_id_seq', (select coalesce(max(id), 1) from cards), true);
select setval('bill_payments_id_seq', (select coalesce(max(id), 1) from bill_payments), true);
select setval('savings_goals_id_seq', (select coalesce(max(id), 1) from savings_goals), true);
select setval('loan_offers_id_seq', (select coalesce(max(id), 1) from loan_offers), true);

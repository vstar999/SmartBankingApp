create table if not exists users (
    id bigserial primary key,
    username varchar(100) not null unique,
    password varchar(255) not null,
    full_name varchar(150) not null,
    created_at timestamp not null default current_timestamp
);

create table if not exists accounts (
    id bigserial primary key,
    user_id bigint not null references users(id),
    account_number varchar(30) not null unique,
    sort_code varchar(12) not null default '00-00-00',
    account_type varchar(20) not null,
    balance numeric(19,2) not null default 0,
    created_at timestamp not null default current_timestamp
);

alter table accounts add column if not exists sort_code varchar(12);
update accounts set sort_code = '00-00-00' where sort_code is null;
alter table accounts alter column sort_code set not null;
update accounts
set account_number = lpad((10000000 + id)::text, 8, '0')
where account_number !~ '^[0-9]+$';

create table if not exists transactions (
    id bigserial primary key,
    source_account_id bigint references accounts(id),
    destination_account_id bigint references accounts(id),
    account_id bigint references accounts(id),
    amount numeric(19,2) not null,
    type varchar(20) not null,
    status varchar(20) not null,
    created_at timestamp not null default current_timestamp,
    description varchar(255)
);

create table if not exists audit_log (
    id bigserial primary key,
    transaction_id bigint not null,
    message varchar(255) not null,
    created_at timestamp not null default current_timestamp
);

create table if not exists fraud_alerts (
    id bigserial primary key,
    transaction_id bigint not null references transactions(id),
    account_id bigint not null references accounts(id),
    rule_name varchar(80) not null,
    explanation varchar(500) not null,
    created_at timestamp not null default current_timestamp
);

create table if not exists investments (
    id bigserial primary key,
    user_id bigint not null references users(id),
    instrument_type varchar(30) not null,
    instrument_name varchar(120) not null,
    units numeric(19,4) not null,
    invested_amount numeric(19,2) not null,
    current_value numeric(19,2) not null,
    created_at timestamp not null default current_timestamp
);

create table if not exists cards (
    id bigserial primary key,
    user_id bigint not null references users(id),
    account_id bigint not null references accounts(id),
    card_type varchar(30) not null,
    status varchar(20) not null,
    last_four varchar(4) not null,
    available_limit numeric(19,2) not null,
    created_at timestamp not null default current_timestamp,
    status_updated_at timestamp not null default current_timestamp
);

alter table cards add column if not exists status_updated_at timestamp;
update cards set status_updated_at = created_at where status_updated_at is null;
alter table cards alter column status_updated_at set not null;

create table if not exists bill_payments (
    id bigserial primary key,
    user_id bigint not null references users(id),
    account_id bigint not null references accounts(id),
    biller_name varchar(120) not null,
    category varchar(40) not null,
    amount numeric(19,2) not null,
    status varchar(20) not null,
    due_date date not null,
    paid_at timestamp
);

alter table bill_payments add column if not exists account_id bigint references accounts(id);
update bill_payments bp
set account_id = (
    select min(a.id)
    from accounts a
    where a.user_id = bp.user_id
)
where bp.account_id is null;
alter table bill_payments alter column account_id set not null;

create table if not exists savings_goals (
    id bigserial primary key,
    user_id bigint not null references users(id),
    goal_name varchar(120) not null,
    target_amount numeric(19,2) not null,
    current_amount numeric(19,2) not null,
    target_date date not null,
    status varchar(20) not null,
    created_at timestamp not null default current_timestamp
);

create table if not exists loan_offers (
    id bigserial primary key,
    user_id bigint not null references users(id),
    product_name varchar(120) not null,
    interest_rate numeric(6,3) not null,
    eligible_amount numeric(19,2) not null,
    tenure_months integer not null,
    status varchar(20) not null,
    created_at timestamp not null default current_timestamp
);

create table if not exists idempotency_records (
    id bigserial primary key,
    operation varchar(120) not null,
    idempotency_key varchar(160) not null,
    request_hash varchar(64) not null,
    response_body text not null,
    created_at timestamp not null default current_timestamp,
    unique(operation, idempotency_key)
);

create table if not exists recurring_payments (
    id bigserial primary key,
    user_id bigint not null references users(id),
    account_id bigint not null references accounts(id),
    biller_name varchar(120) not null,
    category varchar(40) not null,
    amount numeric(19,2) not null,
    frequency varchar(20) not null,
    status varchar(20) not null,
    next_run_date date not null,
    end_date date,
    max_debit_cap numeric(19,2),
    total_debited numeric(19,2) not null default 0,
    last_run_at timestamp,
    total_executions integer not null default 0,
    created_at timestamp not null default current_timestamp
);

create table if not exists beneficiaries (
    id bigserial primary key,
    user_id bigint not null references users(id),
    nickname varchar(80) not null,
    destination_account_id bigint references accounts(id),
    destination_account_number varchar(30),
    bank_name varchar(120) not null,
    sort_code varchar(20),
    status varchar(20) not null default 'PENDING',
    activated_at timestamp not null default current_timestamp,
    daily_limit numeric(19,2) not null default 25000,
    total_transferred_today numeric(19,2) not null default 0,
    last_transfer_date date,
    created_at timestamp not null default current_timestamp,
    unique(user_id, destination_account_id)
);

alter table beneficiaries add column if not exists status varchar(20);
update beneficiaries set status = 'ACTIVE' where status is null;
alter table beneficiaries alter column status set not null;
alter table beneficiaries add column if not exists activated_at timestamp;
update beneficiaries set activated_at = created_at where activated_at is null;
alter table beneficiaries alter column activated_at set not null;
alter table beneficiaries add column if not exists daily_limit numeric(19,2);
update beneficiaries set daily_limit = 25000 where daily_limit is null;
alter table beneficiaries alter column daily_limit set not null;
alter table beneficiaries add column if not exists total_transferred_today numeric(19,2);
update beneficiaries set total_transferred_today = 0 where total_transferred_today is null;
alter table beneficiaries alter column total_transferred_today set not null;
alter table beneficiaries add column if not exists last_transfer_date date;
alter table beneficiaries add column if not exists destination_account_number varchar(30);
alter table beneficiaries alter column destination_account_id drop not null;

alter table recurring_payments add column if not exists end_date date;
alter table recurring_payments add column if not exists max_debit_cap numeric(19,2);
alter table recurring_payments add column if not exists total_debited numeric(19,2);
update recurring_payments set total_debited = 0 where total_debited is null;
alter table recurring_payments alter column total_debited set not null;

create index if not exists idx_accounts_user_id on accounts(user_id);
create index if not exists idx_transactions_account_id on transactions(account_id);
create index if not exists idx_transactions_created_at on transactions(created_at);
create index if not exists idx_transactions_source_created on transactions(source_account_id, created_at);
create index if not exists idx_fraud_alerts_account_id on fraud_alerts(account_id);
create index if not exists idx_investments_user_id on investments(user_id);
create index if not exists idx_cards_user_id on cards(user_id);
create index if not exists idx_bill_payments_user_id on bill_payments(user_id);
create index if not exists idx_savings_goals_user_id on savings_goals(user_id);
create index if not exists idx_loan_offers_user_id on loan_offers(user_id);
create index if not exists idx_recurring_payments_user_id on recurring_payments(user_id);
create index if not exists idx_recurring_payments_due on recurring_payments(status, next_run_date);
create index if not exists idx_beneficiaries_user_id on beneficiaries(user_id);
create index if not exists idx_idempotency_records_created_at on idempotency_records(created_at);

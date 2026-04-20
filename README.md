# Vivek Bank - Core Banking Platform

Vivek Bank is a full-stack digital banking application built with Spring Boot and React. It simulates modern banking workflows such as authentication, account management, transfers, beneficiaries, cards, bill payments, savings goals, investments, fraud monitoring, and loan eligibility.

## What This App Does

- Provides secure login/signup with JWT and Google OAuth.
- Lets users create and manage bank accounts (1 Savings + 1 Current per user).
- Supports money transfer:
  - Manual transfer by destination account number
  - Transfer via saved beneficiaries (internal and external payees)
- Includes beneficiary controls:
  - Cooling period for internal payees
  - External payees can be configured for instant activation
  - Daily limit and daily usage tracking
- Tracks transactions and statements with pagination and filters.
- Handles cards, card spend history, bill payments, recurring/auto-pay instructions, investments, and savings goals.
- Calculates credit score and live loan eligibility (check-only flow).
- Runs fraud rules and stores fraud alerts with explanation support.
- Publishes transaction events for audit and notification listeners.
- Adds idempotency protection for critical operations to prevent duplicate processing.

## Tech Stack

### Backend (`LearningVivek`)

- Java 17
- Spring Boot 3.4
- Spring Web, Data JPA, Security, OAuth2 Client, Cache, Validation
- PostgreSQL
- JWT (`jjwt`)
- Event-driven processing (`ApplicationEventPublisher`, `@EventListener`)
- Concurrency controls (`ExecutorService`, `ConcurrentHashMap`, `ReentrantLock`)

### Frontend (`Frontend`)

- React 18 + Vite
- React Router
- Context API
- Fetch API wrapper with retries and idempotency key support
- CSS Modules

## Architecture Summary

- Layered design: Controller -> Service -> Repository -> Database
- Domain models separated from API DTOs
- Service interfaces with implementation classes (`*Service` + `*ServiceImpl`)
- Fraud strategy pattern (`FraudRule` implementations + `FraudRuleEngine`)
- Observer/event pattern (`TransactionEvent`, audit/notification listeners)

## Project Structure

```text
BankingTransactionApp/
  LearningVivek/               # Spring Boot backend
    src/main/java/com/smartledger/
      controller/
      service/
      repository/
      domain/
      api/
    src/main/resources/
      application.properties
      schema.sql
      data.sql
    run.sh
  Frontend/                    # React frontend
    src/
      pages/
      api.js
      context/
      styles/
```

## Prerequisites

- JDK 17 or above
- Node.js 18 or above
- npm
- PostgreSQL (local or remote)

## Database Setup

Create database:

```sql
CREATE DATABASE vivekbank_db;
```

By default, backend uses:

- DB URL: `jdbc:postgresql://localhost:5432/vivekbank_db`
- Username: `postgres`
- Password: `postgres`

Schema/data initialization is currently enabled via:

- `spring.sql.init.mode=always`

## Run the Application

### 1) Start Backend

```bash
cd LearningVivek
./run.sh
```

Backend URL: `http://localhost:8080`

### 2) Start Frontend

```bash
cd Frontend
npm install
npm run dev -- --host
```

Frontend URL: `http://localhost:5173`

## Build Commands

### Backend compile

```bash
cd LearningVivek
./mvnw -DskipTests compile
```

### Frontend production build

```bash
cd Frontend
npm run build
```

## Key Configuration (Environment Variables)

Backend reads these from environment (fallback values defined in `application.properties`):

- `SPRING_DATASOURCE_URL`
- `DATABASE_USERNAME`
- `DATABASE_PASSWORD`
- `JWT_SECRET`
- `JWT_EXPIRATION_MILLIS`
- `APP_EXECUTOR_POOL_SIZE`
- `APP_RECURRING_FIXED_DELAY_MS`
- `APP_BENEFICIARY_COOLING_MINUTES`
- `APP_BENEFICIARY_EXTERNAL_COOLING_MINUTES`
- `APP_BENEFICIARY_DEFAULT_DAILY_LIMIT`
- `APP_FRONTEND_URL`
- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`
- `OPENAI_API_KEY`
- `OPENAI_API_URL`

## If You Share This Code With Someone

Before handover or deployment, update these items:

1. Change secrets and credentials (`JWT_SECRET`, OAuth secrets, DB password).
2. Move all sensitive values to environment variables or secret manager.
3. Restrict CORS origin (`APP_FRONTEND_URL`) to actual frontend domain.
4. Review `spring.sql.init.mode=always`; for production use migration tooling (Flyway/Liquibase preferred).
5. Validate Google OAuth redirect URI against deployment URL.
6. Set production logging, monitoring, and backup policies.

## Notes

- Internal beneficiary transfers require destination account to exist in Vivek Bank.
- External beneficiary flow supports non-internal account numbers and uses configurable cooldown (default currently `0` minutes).
- Idempotency is enabled on critical money-movement APIs; clients should send unique `X-Idempotency-Key` per request attempt.

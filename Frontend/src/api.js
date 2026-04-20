const API_BASE_URL = "http://localhost:8080";
const IDEMPOTENCY_HEADER = "X-Idempotency-Key";
const NETWORK_RETRY_ATTEMPTS = 2;

function createIdempotencyKey(operation) {
  const randomPart = Math.random().toString(36).slice(2, 10);
  return `${operation}-${Date.now()}-${randomPart}`;
}

async function request(path, method = "GET", body, token, options = {}) {
  const { idempotencyKey, retryOnNetworkError = false } = options;
  const headers = {
    "Content-Type": "application/json"
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  if (idempotencyKey) {
    headers[IDEMPOTENCY_HEADER] = idempotencyKey;
  }

  let networkError;
  const attempts = retryOnNetworkError ? NETWORK_RETRY_ATTEMPTS : 1;
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      const response = await fetch(`${API_BASE_URL}${path}`, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined
      });
      if (!response.ok) {
        const errorPayload = await response.json().catch(() => ({}));
        throw new Error(errorPayload.error || "Request failed");
      }
      if (response.status === 204) {
        return null;
      }
      const contentType = response.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) {
        return null;
      }
      return response.json();
    } catch (error) {
      networkError = error;
      if (attempt === attempts - 1) {
        throw networkError;
      }
    }
  }
  throw networkError || new Error("Request failed");
}

export const api = {
  register: (payload) => request("/api/auth/register", "POST", payload),
  login: (payload) => request("/api/auth/login", "POST", payload),
  logout: (payload, token) => request("/api/auth/logout", "POST", payload, token),
  createAccount: (payload, token) => request("/api/accounts", "POST", payload, token),
  getAccountsByUser: (userId, token) => request(`/api/accounts/user/${userId}?page=0&size=100`, "GET", undefined, token),
  transfer: (payload, token) =>
    request("/api/transactions/transfer", "POST", payload, token, {
      idempotencyKey: createIdempotencyKey("transfer"),
      retryOnNetworkError: true
    }),
  transferToBeneficiary: (payload, token) =>
    request("/api/transactions/transfer/beneficiary", "POST", payload, token, {
      idempotencyKey: createIdempotencyKey("transfer-beneficiary"),
      retryOnNetworkError: true
    }),
  createBeneficiary: (payload, token) => request("/api/beneficiaries", "POST", payload, token),
  getBeneficiariesByUser: (userId, page, size, token) =>
    request(`/api/beneficiaries/user/${userId}?page=${page}&size=${size}`, "GET", undefined, token),
  deleteBeneficiary: (beneficiaryId, userId, token) =>
    request(`/api/beneficiaries/${beneficiaryId}?userId=${userId}`, "DELETE", undefined, token),
  deposit: (payload, token) => request("/api/transactions/deposit", "POST", payload, token),
  withdraw: (payload, token) => request("/api/transactions/withdraw", "POST", payload, token),
  getStatement: (accountId, query, token) => request(`/api/statements/${accountId}?${query}`, "GET", undefined, token),
  getUserStatement: (userId, query, token) => request(`/api/statements/user/${userId}?${query}`, "GET", undefined, token),
  getFraudAlerts: (accountId, token) => request(`/api/fraud-alerts/${accountId}?page=0&size=50`, "GET", undefined, token),
  buyInvestment: (payload, token) =>
    request("/api/investments/buy", "POST", payload, token, {
      idempotencyKey: createIdempotencyKey("investment-buy"),
      retryOnNetworkError: true
    }),
  getInvestmentsByUser: (userId, page, size, token) =>
    request(`/api/investments/user/${userId}?page=${page}&size=${size}`, "GET", undefined, token),
  createVirtualCard: (payload, token) => request("/api/cards/virtual", "POST", payload, token),
  getCardsByUser: (userId, page, size, token) => request(`/api/cards/user/${userId}?page=${page}&size=${size}`, "GET", undefined, token),
  getCardAuditTrail: (cardId, userId, token) => request(`/api/cards/${cardId}/audit-trail?userId=${userId}`, "GET", undefined, token),
  getCardTransactions: (cardId, userId, page, size, merchant, from, to, token) => {
    const query = new URLSearchParams({
      userId: String(userId),
      page: String(page),
      size: String(size)
    });
    if (merchant) {
      query.set("merchant", merchant);
    }
    if (from) {
      query.set("from", from);
    }
    if (to) {
      query.set("to", to);
    }
    return request(`/api/cards/${cardId}/transactions?${query.toString()}`, "GET", undefined, token);
  },
  updateCardStatus: (cardId, payload, token) => request(`/api/cards/${cardId}/status`, "POST", payload, token),
  simulateCardSpend: (cardId, payload, token) => request(`/api/cards/${cardId}/spend`, "POST", payload, token),
  payBill: (payload, token) =>
    request("/api/payments/pay", "POST", payload, token, {
      idempotencyKey: createIdempotencyKey("bill-pay"),
      retryOnNetworkError: true
    }),
  getPaymentsByUser: (userId, page, size, token) =>
    request(`/api/payments/user/${userId}?page=${page}&size=${size}`, "GET", undefined, token),
  createRecurringPayment: (payload, token) => request("/api/recurring-payments", "POST", payload, token),
  getRecurringPaymentsByUser: (userId, page, size, token) =>
    request(`/api/recurring-payments/user/${userId}?page=${page}&size=${size}`, "GET", undefined, token),
  updateRecurringPaymentStatus: (recurringPaymentId, payload, token) =>
    request(`/api/recurring-payments/${recurringPaymentId}/status`, "POST", payload, token),
  executeRecurringPayment: (recurringPaymentId, userId, token) =>
    request(`/api/recurring-payments/${recurringPaymentId}/execute?userId=${userId}`, "POST", undefined, token),
  skipNextRecurringPayment: (recurringPaymentId, userId, token) =>
    request(`/api/recurring-payments/${recurringPaymentId}/skip-next?userId=${userId}`, "POST", undefined, token),
  processDueRecurringPayments: (userId, token) =>
    request(`/api/recurring-payments/process-due?userId=${userId}`, "POST", undefined, token),
  createGoal: (payload, token) => request("/api/goals", "POST", payload, token),
  contributeGoal: (goalId, payload, token) =>
    request(`/api/goals/${goalId}/contribute`, "POST", payload, token, {
      idempotencyKey: createIdempotencyKey("goal-contribute"),
      retryOnNetworkError: true
    }),
  getGoalsByUser: (userId, page, size, token) => request(`/api/goals/user/${userId}?page=${page}&size=${size}`, "GET", undefined, token),
  getLoanOffers: (userId, page, size, token) => request(`/api/loans/offers/${userId}?page=${page}&size=${size}`, "GET", undefined, token),
  applyLoanOffer: (offerId, payload, token) => request(`/api/loans/offers/${offerId}/apply`, "POST", payload, token),
  getCreditScore: (userId, token) => request(`/api/loans/credit-score/${userId}`, "GET", undefined, token),
  checkLoanEligibility: (userId, requestedAmount, token) =>
    request(`/api/loans/eligibility/${userId}?requestedAmount=${requestedAmount}`, "GET", undefined, token)
};

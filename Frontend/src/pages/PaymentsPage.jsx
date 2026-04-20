import { useEffect, useState } from "react";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";
import styles from "../styles/Page.module.css";
import { formatDateTimeGB, formatGBP } from "../utils/format";

export default function PaymentsPage() {
  const { token, user } = useAuth();
  const [accounts, setAccounts] = useState([]);
  const [payments, setPayments] = useState([]);
  const [recurringPayments, setRecurringPayments] = useState([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busyRecurringId, setBusyRecurringId] = useState(null);
  const [form, setForm] = useState({
    accountId: "",
    billerName: "",
    category: "UTILITY",
    amount: ""
  });
  const [recurringForm, setRecurringForm] = useState({
    accountId: "",
    billerName: "",
    category: "UTILITY",
    amount: "",
    frequency: "MONTHLY",
    nextRunDate: new Date().toISOString().slice(0, 10),
    endDate: "",
    maxDebitCap: ""
  });

  const loadData = async () => {
    const [paymentsResponse, accountsResponse, recurringResponse] = await Promise.all([
      api.getPaymentsByUser(user.id, 0, 20, token),
      api.getAccountsByUser(user.id, token),
      api.getRecurringPaymentsByUser(user.id, 0, 20, token)
    ]);
    setPayments(paymentsResponse.content);
    setAccounts(accountsResponse.content);
    setRecurringPayments(recurringResponse.content);
    if (!form.accountId && accountsResponse.content.length > 0) {
      setForm((prev) => ({ ...prev, accountId: String(accountsResponse.content[0].id) }));
    }
    if (!recurringForm.accountId && accountsResponse.content.length > 0) {
      setRecurringForm((prev) => ({ ...prev, accountId: String(accountsResponse.content[0].id) }));
    }
  };

  useEffect(() => {
    loadData().catch((loadError) => setError(loadError.message));
  }, [token, user]);

  const payBill = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    try {
      await api.payBill(
        {
          userId: user.id,
          accountId: Number(form.accountId),
          billerName: form.billerName,
          category: form.category,
          amount: Number(form.amount)
        },
        token
      );
      setSuccess("Bill paid successfully");
      setForm((prev) => ({ ...prev, billerName: "", category: "UTILITY", amount: "" }));
      await loadData();
    } catch (payError) {
      setError(payError.message);
    }
  };

  const createRecurring = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    try {
      await api.createRecurringPayment(
        {
          userId: user.id,
          accountId: Number(recurringForm.accountId),
          billerName: recurringForm.billerName,
          category: recurringForm.category,
          amount: Number(recurringForm.amount),
          frequency: recurringForm.frequency,
          nextRunDate: recurringForm.nextRunDate,
          endDate: recurringForm.endDate || undefined,
          maxDebitCap: recurringForm.maxDebitCap ? Number(recurringForm.maxDebitCap) : undefined
        },
        token
      );
      setSuccess("AutoPay rule created successfully");
      setRecurringForm((prev) => ({
        ...prev,
        billerName: "",
        category: "UTILITY",
        amount: "",
        frequency: "MONTHLY",
        endDate: "",
        maxDebitCap: ""
      }));
      await loadData();
    } catch (createError) {
      setError(createError.message);
    }
  };

  const changeRecurringStatus = async (recurringPaymentId, status) => {
    setError("");
    setSuccess("");
    setBusyRecurringId(recurringPaymentId);
    try {
      await api.updateRecurringPaymentStatus(recurringPaymentId, { userId: user.id, status }, token);
      setSuccess(`AutoPay rule ${status === "ACTIVE" ? "resumed" : "paused"}`);
      await loadData();
    } catch (statusError) {
      setError(statusError.message);
    } finally {
      setBusyRecurringId(null);
    }
  };

  const executeRecurringNow = async (recurringPaymentId) => {
    setError("");
    setSuccess("");
    setBusyRecurringId(recurringPaymentId);
    try {
      await api.executeRecurringPayment(recurringPaymentId, user.id, token);
      setSuccess("AutoPay rule executed and bill paid");
      await loadData();
    } catch (executeError) {
      setError(executeError.message);
    } finally {
      setBusyRecurringId(null);
    }
  };

  const skipNextCycle = async (recurringPaymentId) => {
    setError("");
    setSuccess("");
    setBusyRecurringId(recurringPaymentId);
    try {
      await api.skipNextRecurringPayment(recurringPaymentId, user.id, token);
      setSuccess("Next cycle skipped for selected AutoPay rule");
      await loadData();
    } catch (skipError) {
      setError(skipError.message);
    } finally {
      setBusyRecurringId(null);
    }
  };

  const runDueRecurring = async () => {
    setError("");
    setSuccess("");
    try {
      const response = await api.processDueRecurringPayments(user.id, token);
      setSuccess(`${response.processedCount} due AutoPay rule(s) executed`);
      await loadData();
    } catch (processError) {
      setError(processError.message);
    }
  };

  return (
    <section className={styles.page}>
      <h2>Bill Payments</h2>
      {error && <p className={styles.error}>{error}</p>}
      {success && <p className={styles.success}>{success}</p>}
      <article className={styles.card}>
        <h3 className={styles.miniTitle}>Pay New Bill</h3>
        <form className={styles.form} onSubmit={payBill}>
          <select
            value={form.accountId}
            onChange={(event) => setForm((prev) => ({ ...prev, accountId: event.target.value }))}
            required
          >
            <option value="">Select Account</option>
            {accounts.map((account) => (
              <option key={account.id} value={account.id}>
                {account.accountNumber} | {formatGBP(account.balance)}
              </option>
            ))}
          </select>
          <input
            placeholder="Biller Name"
            value={form.billerName}
            onChange={(event) => setForm((prev) => ({ ...prev, billerName: event.target.value }))}
            required
          />
          <select value={form.category} onChange={(event) => setForm((prev) => ({ ...prev, category: event.target.value }))}>
            <option value="UTILITY">UTILITY</option>
            <option value="INTERNET">INTERNET</option>
            <option value="INSURANCE">INSURANCE</option>
            <option value="SUBSCRIPTION">SUBSCRIPTION</option>
          </select>
          <input
            type="number"
            min="0.01"
            step="0.01"
            placeholder="Amount"
            value={form.amount}
            onChange={(event) => setForm((prev) => ({ ...prev, amount: event.target.value }))}
            required
          />
          <button type="submit">Pay Bill</button>
        </form>
      </article>
      <article className={styles.card}>
        <div className={styles.accountTop}>
          <h3 className={styles.miniTitle}>Standing Instruction (AutoPay)</h3>
          <button type="button" onClick={runDueRecurring}>
            Run Due AutoPay
          </button>
        </div>
        <form className={styles.form} onSubmit={createRecurring}>
          <select
            value={recurringForm.accountId}
            onChange={(event) => setRecurringForm((prev) => ({ ...prev, accountId: event.target.value }))}
            required
          >
            <option value="">Select Funding Account</option>
            {accounts.map((account) => (
              <option key={account.id} value={account.id}>
                {account.accountNumber} | {formatGBP(account.balance)}
              </option>
            ))}
          </select>
          <input
            placeholder="Biller Name"
            value={recurringForm.billerName}
            onChange={(event) => setRecurringForm((prev) => ({ ...prev, billerName: event.target.value }))}
            required
          />
          <select value={recurringForm.category} onChange={(event) => setRecurringForm((prev) => ({ ...prev, category: event.target.value }))}>
            <option value="UTILITY">UTILITY</option>
            <option value="INTERNET">INTERNET</option>
            <option value="INSURANCE">INSURANCE</option>
            <option value="SUBSCRIPTION">SUBSCRIPTION</option>
          </select>
          <input
            type="number"
            min="0.01"
            step="0.01"
            placeholder="Amount"
            value={recurringForm.amount}
            onChange={(event) => setRecurringForm((prev) => ({ ...prev, amount: event.target.value }))}
            required
          />
          <select value={recurringForm.frequency} onChange={(event) => setRecurringForm((prev) => ({ ...prev, frequency: event.target.value }))}>
            <option value="WEEKLY">WEEKLY</option>
            <option value="MONTHLY">MONTHLY</option>
          </select>
          <input
            type="date"
            value={recurringForm.nextRunDate}
            onChange={(event) => setRecurringForm((prev) => ({ ...prev, nextRunDate: event.target.value }))}
            required
          />
          <input
            type="date"
            value={recurringForm.endDate}
            onChange={(event) => setRecurringForm((prev) => ({ ...prev, endDate: event.target.value }))}
          />
          <input
            type="number"
            min="0.01"
            step="0.01"
            placeholder="Max Debit Cap (Optional)"
            value={recurringForm.maxDebitCap}
            onChange={(event) => setRecurringForm((prev) => ({ ...prev, maxDebitCap: event.target.value }))}
          />
          <button type="submit">Create AutoPay Rule</button>
        </form>
      </article>
      <h3 className={styles.miniTitle}>Active AutoPay Rules</h3>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Biller</th>
            <th>Amount</th>
            <th>Frequency</th>
            <th>Status</th>
            <th>Next Run</th>
            <th>End Date</th>
            <th>Debit Cap</th>
            <th>Total Debited</th>
            <th>Last Run</th>
            <th>Executions</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {recurringPayments.map((rule) => (
            <tr key={rule.id}>
              <td>{rule.billerName}</td>
              <td>{formatGBP(rule.amount)}</td>
              <td>{rule.frequency}</td>
              <td>{rule.status}</td>
              <td>{rule.nextRunDate}</td>
              <td>{rule.endDate || "-"}</td>
              <td>{rule.maxDebitCap ? formatGBP(rule.maxDebitCap) : "-"}</td>
              <td>{formatGBP(rule.totalDebited)}</td>
              <td>{rule.lastRunAt ? formatDateTimeGB(rule.lastRunAt) : "-"}</td>
              <td>{rule.totalExecutions}</td>
              <td>
                <div className={styles.pillRow}>
                  <button
                    type="button"
                    disabled={busyRecurringId === rule.id || rule.status !== "ACTIVE"}
                    onClick={() => executeRecurringNow(rule.id)}
                  >
                    Execute Now
                  </button>
                  <button
                    type="button"
                    disabled={busyRecurringId === rule.id || rule.status !== "ACTIVE"}
                    onClick={() => skipNextCycle(rule.id)}
                  >
                    Skip Next
                  </button>
                  {rule.status === "ACTIVE" ? (
                    <button
                      type="button"
                      disabled={busyRecurringId === rule.id}
                      onClick={() => changeRecurringStatus(rule.id, "PAUSED")}
                    >
                      Pause
                    </button>
                  ) : rule.status === "PAUSED" ? (
                    <button
                      type="button"
                      disabled={busyRecurringId === rule.id}
                      onClick={() => changeRecurringStatus(rule.id, "ACTIVE")}
                    >
                      Resume
                    </button>
                  ) : (
                    <span className={`${styles.statusBadge} ${styles.statusPending}`}>Completed</span>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Biller</th>
            <th>Category</th>
            <th>Amount</th>
            <th>Status</th>
            <th>Due Date</th>
            <th>Paid At</th>
          </tr>
        </thead>
        <tbody>
          {payments.map((payment) => (
            <tr key={payment.id}>
              <td>{payment.billerName}</td>
              <td>{payment.category}</td>
              <td>{formatGBP(payment.amount)}</td>
              <td>{payment.status}</td>
              <td>{payment.dueDate}</td>
              <td>{payment.paidAt || "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

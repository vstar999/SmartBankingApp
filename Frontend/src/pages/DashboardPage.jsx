import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";
import styles from "../styles/Page.module.css";
import { formatDateTimeGB, formatGBP } from "../utils/format";

export default function DashboardPage() {
  const { token, user } = useAuth();
  const [accounts, setAccounts] = useState([]);
  const [creditScore, setCreditScore] = useState(null);
  const [accountType, setAccountType] = useState("SAVINGS");
  const [cashAction, setCashAction] = useState("DEPOSIT");
  const [cashAccountId, setCashAccountId] = useState("");
  const [cashAmount, setCashAmount] = useState("");
  const [feedback, setFeedback] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadAccounts = async () => {
    const response = await api.getAccountsByUser(user.id, token);
    setAccounts(response.content);
    if (response.content.length > 0 && !cashAccountId) {
      setCashAccountId(String(response.content[0].id));
    }
  };

  const loadCreditScore = async () => {
    const response = await api.getCreditScore(user.id, token);
    setCreditScore(response);
  };

  useEffect(() => {
    Promise.all([loadAccounts(), loadCreditScore()]).catch((loadError) => setError(loadError.message));
  }, [token, user, cashAccountId]);

  const totalBalance = accounts.reduce((sum, account) => sum + Number(account.balance || 0), 0);
  const savingsCount = accounts.filter((account) => account.accountType === "SAVINGS").length;
  const currentCount = accounts.filter((account) => account.accountType === "CURRENT").length;
  const averageBalance = accounts.length > 0 ? totalBalance / accounts.length : 0;
  const highestBalanceAccount = accounts.reduce((best, current) => {
    if (!best) {
      return current;
    }
    return Number(current.balance || 0) > Number(best.balance || 0) ? current : best;
  }, null);
  const creditScorePercent = creditScore?.score ? Math.round((creditScore.score / 900) * 100) : 0;
  const badgeClassByTone = {
    SUCCESS: `${styles.statusBadge} ${styles.statusSuccess}`,
    WARNING: `${styles.statusBadge} ${styles.statusPending}`,
    NEUTRAL: `${styles.statusBadge} ${styles.statusPending}`
  };
  const creditBadgeClass = badgeClassByTone[creditScore?.badgeTone] || badgeClassByTone.NEUTRAL;

  const createAccount = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    setFeedback("");
    try {
      await api.createAccount({ userId: user.id, accountType }, token);
      setFeedback(`${accountType} account created`);
      await loadAccounts();
      await loadCreditScore();
    } catch (createError) {
      setError(createError.message);
    } finally {
      setLoading(false);
    }
  };

  const runCashAction = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    setFeedback("");
    const payload = { accountId: Number(cashAccountId), amount: Number(cashAmount) };
    try {
      if (cashAction === "DEPOSIT") {
        await api.deposit(payload, token);
        setFeedback("Deposit completed");
      } else {
        await api.withdraw(payload, token);
        setFeedback("Withdrawal completed");
      }
      setCashAmount("");
      await loadAccounts();
      await loadCreditScore();
    } catch (cashError) {
      setError(cashError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className={styles.page}>
      <h2>Dashboard</h2>
      <div className={styles.hero}>
        <article className={styles.statCard}>
          <p className={styles.statLabel}>Total Balance</p>
          <p className={styles.statValue}>{formatGBP(totalBalance)}</p>
        </article>
        <article className={styles.statCard}>
          <p className={styles.statLabel}>Total Accounts</p>
          <p className={styles.statValue}>{accounts.length}</p>
        </article>
        <article className={styles.statCard}>
          <p className={styles.statLabel}>Savings Accounts</p>
          <p className={styles.statValue}>{savingsCount}</p>
        </article>
        <article className={styles.statCard}>
          <p className={styles.statLabel}>Current Accounts</p>
          <p className={styles.statValue}>{currentCount}</p>
        </article>
      </div>
      <div className={styles.pillRow}>
        <Link className={styles.pillLink} to="/cards">
          Cards
        </Link>
        <Link className={styles.pillLink} to="/payments">
          Bill Payments
        </Link>
        <Link className={styles.pillLink} to="/goals">
          Savings Goals
        </Link>
        <Link className={styles.pillLink} to="/loans">
          Loans
        </Link>
        <Link className={styles.pillLink} to="/investments">
          Investments
        </Link>
        <Link className={styles.pillLink} to="/transfer">
          Transfer
        </Link>
        <Link className={styles.pillLink} to="/statement">
          Statement
        </Link>
        <Link className={styles.pillLink} to="/fraud-alerts">
          Fraud Alerts
        </Link>
      </div>
      <div className={styles.featureHub}>
        <Link to="/transfer" className={styles.featureCard}>
          <h4>Money Transfer</h4>
          <p>Send money instantly between accounts with fraud checks.</p>
        </Link>
        <Link to="/payments" className={styles.featureCard}>
          <h4>Bill Payments</h4>
          <p>Pay utilities and subscriptions from selected accounts.</p>
        </Link>
        <Link to="/cards" className={styles.featureCard}>
          <h4>Cards</h4>
          <p>Create and manage virtual cards with spending limits.</p>
        </Link>
        <Link to="/investments" className={styles.featureCard}>
          <h4>Investments</h4>
          <p>Track portfolio and place investment orders in-app.</p>
        </Link>
        <Link to="/command-center" className={styles.featureCard}>
          <h4>Executive Command Center</h4>
          <p>Institutional risk, liquidity, and governance analytics in one board-ready view.</p>
        </Link>
      </div>
      <div className={styles.gridThree}>
        <article className={styles.card}>
          <h3 className={styles.miniTitle}>Portfolio Health</h3>
          <p>
            <strong>Average Balance:</strong> {formatGBP(averageBalance)}
          </p>
          <p>
            <strong>Highest Balance Account:</strong>{" "}
            {highestBalanceAccount ? `${highestBalanceAccount.accountNumber} (${formatGBP(highestBalanceAccount.balance)})` : "-"}
          </p>
          <div className={styles.pillRow}>
            <span className={styles.pill}>Liquidity monitored</span>
            <span className={styles.pill}>Cross-product ready</span>
          </div>
        </article>
        <article className={styles.card}>
          <h3 className={styles.miniTitle}>Operations Pulse</h3>
          <p>Settlement and payment rails are operating within normal thresholds.</p>
          <div className={styles.pillRow}>
            <span className={`${styles.statusBadge} ${styles.statusSuccess}`}>Payments Core Healthy</span>
            <span className={`${styles.statusBadge} ${styles.statusSuccess}`}>Fraud Rules Active</span>
            <span className={`${styles.statusBadge} ${styles.statusSuccess}`}>Audit Stream Online</span>
          </div>
          <p className={styles.statLabel}>Refreshed at {formatDateTimeGB(new Date().toISOString())}</p>
        </article>
        <article className={styles.card}>
          <h3 className={styles.miniTitle}>Workspace Guidance</h3>
          <p>Run payments from dedicated funding accounts and keep transfer beneficiaries pre-verified.</p>
          <div className={styles.pillRow}>
            <Link className={styles.pillLink} to="/transfer">
              Manage Payees
            </Link>
            <Link className={styles.pillLink} to="/payments">
              Review AutoPay
            </Link>
          </div>
        </article>
        <article className={styles.card}>
          <h3 className={styles.miniTitle}>Credit Score Snapshot</h3>
          <p className={styles.statLabel}>{creditScore?.scoreAvailable ? "Live score" : "Profile building"}</p>
          <span className={creditBadgeClass}>{creditScore?.bandLabel || "History required"}</span>
          <h3>{creditScore?.scoreAvailable ? `${creditScore.score}/900` : "Locked"}</h3>
          <div className={styles.progressTrack} style={{ background: creditScore?.meterTrackColor || "#e2e8f0" }}>
            <div
              className={styles.progressFill}
              style={{ width: `${creditScorePercent}%`, background: creditScore?.meterFillGradient || "linear-gradient(90deg, #94a3b8, #64748b)" }}
            />
          </div>
          <p>{creditScore?.availabilityReason || "Credit data will appear once profile is initialized."}</p>
          <div className={styles.pillRow}>
            <span className={styles.pill}>Age: {creditScore?.accountAgeDays ?? 0} days</span>
            <span className={styles.pill}>Txns: {creditScore?.totalTransactions ?? 0}</span>
            <span className={styles.pill}>Cap: {formatGBP(creditScore?.maxEligibleLoanAmount ?? 0)}</span>
          </div>
          <Link className={styles.pillLink} to="/loans">
            Open detailed credit view
          </Link>
        </article>
      </div>
      {error && <p className={styles.error}>{error}</p>}
      {feedback && <p className={styles.success}>{feedback}</p>}
      <div className={styles.gridTwo}>
        <div>
          <h3 className={styles.miniTitle}>Your Accounts</h3>
          {accounts.length === 0 && <p className={styles.empty}>No accounts yet. Create your first account.</p>}
          {accounts.map((account) => (
            <article key={account.id} className={styles.accountCard}>
              <div className={styles.accountTop}>
                <div>
                  <strong>{account.accountNumber}</strong>
                  <p>Account ID: {account.id}</p>
                  <p>Sort Code: {account.sortCode || "-"}</p>
                </div>
                <span className={styles.badge}>{account.accountType}</span>
              </div>
              <h3>{formatGBP(account.balance)}</h3>
            </article>
          ))}
        </div>
        <div>
          <article className={styles.card}>
            <h3 className={styles.miniTitle}>Create Account</h3>
            <form className={styles.form} onSubmit={createAccount}>
              <select value={accountType} onChange={(event) => setAccountType(event.target.value)}>
                <option value="SAVINGS">SAVINGS</option>
                <option value="CURRENT">CURRENT</option>
              </select>
              <button type="submit" disabled={loading}>
                Open Account
              </button>
            </form>
          </article>
          <article className={styles.card}>
            <h3 className={styles.miniTitle}>Quick Cash Action</h3>
            <form className={styles.form} onSubmit={runCashAction}>
              <select value={cashAction} onChange={(event) => setCashAction(event.target.value)}>
                <option value="DEPOSIT">Deposit</option>
                <option value="WITHDRAW">Withdraw</option>
              </select>
              <select value={cashAccountId} onChange={(event) => setCashAccountId(event.target.value)} required>
                <option value="">Select Account</option>
                {accounts.map((account) => (
                  <option key={account.id} value={account.id}>
                    {account.id} - {account.accountNumber} ({account.sortCode || "00-00-00"})
                  </option>
                ))}
              </select>
              <input
                type="number"
                value={cashAmount}
                step="0.01"
                min="0.01"
                placeholder="Amount"
                onChange={(event) => setCashAmount(event.target.value)}
                required
              />
              <button type="submit" disabled={loading}>
                Process
              </button>
            </form>
            <div className={styles.pillRow}>
              <span className={styles.pill}>Instant posting</span>
              <span className={styles.pill}>Fraud checks active</span>
              <span className={styles.pill}>Event-based audit logging</span>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

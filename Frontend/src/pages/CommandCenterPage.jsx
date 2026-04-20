import { useEffect, useMemo, useState } from "react";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";
import styles from "../styles/Page.module.css";
import { formatDateTimeGB, formatGBP } from "../utils/format";

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

export default function CommandCenterPage() {
  const { token, user } = useAuth();
  const [accounts, setAccounts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [fraudAlerts, setFraudAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [stressOutflowPct, setStressOutflowPct] = useState(12);
  const [stressFraudSpikePct, setStressFraudSpikePct] = useState(25);
  const [stressRevenueDipPct, setStressRevenueDipPct] = useState(8);

  useEffect(() => {
    async function loadCommandCenterData() {
      setError("");
      setLoading(true);
      try {
        const accountsResponse = await api.getAccountsByUser(user.id, token);
        const loadedAccounts = accountsResponse.content || [];
        setAccounts(loadedAccounts);

        const statementQuery = new URLSearchParams({ page: "0", size: "300" }).toString();
        const statementResponse = await api.getUserStatement(user.id, statementQuery, token);
        setTransactions(statementResponse.content || []);

        const alertResponses = await Promise.all(
          loadedAccounts.map((account) => api.getFraudAlerts(account.id, token).catch(() => ({ content: [] })))
        );
        const mergedAlerts = alertResponses.flatMap((response) => response.content || []);
        setFraudAlerts(mergedAlerts);
      } catch (loadError) {
        setError(loadError.message);
      } finally {
        setLoading(false);
      }
    }
    loadCommandCenterData();
  }, [token, user]);

  const analytics = useMemo(() => {
    const now = Date.now();
    const windowStart = now - THIRTY_DAYS_MS;
    const accountBalances = accounts.map((account) => Number(account.balance || 0));
    const totalLiquidity = accountBalances.reduce((sum, balance) => sum + balance, 0);
    const savingsLiquidity = accounts
      .filter((account) => account.accountType === "SAVINGS")
      .reduce((sum, account) => sum + Number(account.balance || 0), 0);
    const currentLiquidity = accounts
      .filter((account) => account.accountType === "CURRENT")
      .reduce((sum, account) => sum + Number(account.balance || 0), 0);
    const recentTransactions = transactions.filter((item) => {
      const createdAt = new Date(item.createdAt).getTime();
      return Number.isFinite(createdAt) && createdAt >= windowStart;
    });
    const inflow = recentTransactions
      .filter((item) => item.type === "DEPOSIT")
      .reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const outflow = recentTransactions
      .filter((item) => item.type === "WITHDRAW" || item.type === "TRANSFER")
      .reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const netFlow = inflow - outflow;
    const fraudAlertCount = fraudAlerts.length;
    const transactionCount = Math.max(recentTransactions.length, 1);
    const fraudAlertRate = fraudAlertCount / transactionCount;
    const topAccount = accounts.reduce((best, current) => {
      if (!best) {
        return current;
      }
      return Number(current.balance || 0) > Number(best.balance || 0) ? current : best;
    }, null);
    const concentrationRatio = topAccount && totalLiquidity > 0 ? Number(topAccount.balance || 0) / totalLiquidity : 0;
    const riskIndex = Math.min(
      100,
      Math.round(fraudAlertRate * 100 * 2 + concentrationRatio * 100 * 0.5 + (outflow > inflow ? 18 : 6))
    );
    const highValueTransactions = [...recentTransactions]
      .filter((item) => Number(item.amount || 0) >= 10000)
      .sort((left, right) => new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime())
      .slice(0, 10);
    return {
      totalLiquidity,
      savingsLiquidity,
      currentLiquidity,
      inflow,
      outflow,
      netFlow,
      fraudAlertCount,
      riskIndex,
      concentrationRatio,
      topAccount,
      highValueTransactions
    };
  }, [accounts, transactions, fraudAlerts]);

  const stressView = useMemo(() => {
    const stressedOutflow = analytics.outflow * (1 + stressOutflowPct / 100);
    const stressedInflow = analytics.inflow * (1 - stressRevenueDipPct / 100);
    const stressedNetFlow = stressedInflow - stressedOutflow;
    const stressedFraudAlerts = Math.round(analytics.fraudAlertCount * (1 + stressFraudSpikePct / 100));
    const projectedLiquidity = analytics.totalLiquidity + stressedNetFlow;
    const stressRisk = Math.min(
      100,
      Math.round(analytics.riskIndex + stressOutflowPct * 0.7 + stressFraudSpikePct * 0.4 + stressRevenueDipPct * 0.3)
    );
    return { stressedOutflow, stressedInflow, stressedNetFlow, stressedFraudAlerts, projectedLiquidity, stressRisk };
  }, [analytics, stressOutflowPct, stressFraudSpikePct, stressRevenueDipPct]);

  const exportBoardSnapshot = () => {
    const lines = [
      "Vivek Bank - Executive Command Center Snapshot",
      `Generated: ${new Date().toLocaleString("en-GB")}`,
      "",
      `Total Liquidity: ${formatGBP(analytics.totalLiquidity)}`,
      `Savings Liquidity: ${formatGBP(analytics.savingsLiquidity)}`,
      `Current Liquidity: ${formatGBP(analytics.currentLiquidity)}`,
      `30D Inflow: ${formatGBP(analytics.inflow)}`,
      `30D Outflow: ${formatGBP(analytics.outflow)}`,
      `30D Net Flow: ${formatGBP(analytics.netFlow)}`,
      `Fraud Alerts: ${analytics.fraudAlertCount}`,
      `Risk Index: ${analytics.riskIndex}/100`,
      `Top Exposure Account: ${analytics.topAccount ? analytics.topAccount.accountNumber : "-"}`,
      `Concentration Ratio: ${(analytics.concentrationRatio * 100).toFixed(2)}%`,
      "",
      "Stress Scenario",
      `Outflow Shock: +${stressOutflowPct}%`,
      `Fraud Spike: +${stressFraudSpikePct}%`,
      `Revenue Dip: -${stressRevenueDipPct}%`,
      `Projected Liquidity: ${formatGBP(stressView.projectedLiquidity)}`,
      `Stress Risk Index: ${stressView.stressRisk}/100`
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `executive-command-center-${Date.now()}.txt`);
    link.click();
  };

  return (
    <section className={styles.page}>
      <h2>Executive Command Center</h2>
      <p className={styles.statLabel}>Institutional visibility into liquidity, operational risk, and control posture.</p>
      {error && <p className={styles.error}>{error}</p>}
      <div className={styles.hero}>
        <article className={styles.statCard}>
          <p className={styles.statLabel}>Total Liquidity</p>
          <p className={styles.statValue}>{formatGBP(analytics.totalLiquidity)}</p>
        </article>
        <article className={styles.statCard}>
          <p className={styles.statLabel}>30D Net Flow</p>
          <p className={styles.statValue}>{formatGBP(analytics.netFlow)}</p>
        </article>
        <article className={styles.statCard}>
          <p className={styles.statLabel}>Fraud Alert Count</p>
          <p className={styles.statValue}>{analytics.fraudAlertCount}</p>
        </article>
        <article className={styles.statCard}>
          <p className={styles.statLabel}>Risk Index</p>
          <p className={styles.statValue}>{analytics.riskIndex}/100</p>
        </article>
      </div>
      <div className={styles.gridTwo}>
        <article className={styles.card}>
          <h3 className={styles.miniTitle}>Liquidity and Exposure View</h3>
          <p>
            <strong>Savings Liquidity:</strong> {formatGBP(analytics.savingsLiquidity)}
          </p>
          <p>
            <strong>Current Liquidity:</strong> {formatGBP(analytics.currentLiquidity)}
          </p>
          <p>
            <strong>30D Gross Inflow:</strong> {formatGBP(analytics.inflow)}
          </p>
          <p>
            <strong>30D Gross Outflow:</strong> {formatGBP(analytics.outflow)}
          </p>
          <p>
            <strong>Top Exposure Account:</strong>{" "}
            {analytics.topAccount ? `${analytics.topAccount.accountNumber} (${formatGBP(analytics.topAccount.balance)})` : "-"}
          </p>
          <p>
            <strong>Concentration Ratio:</strong> {(analytics.concentrationRatio * 100).toFixed(2)}%
          </p>
          <div className={styles.pillRow}>
            <span className={styles.pill}>Cross-account supervision</span>
            <span className={styles.pill}>Funding concentration watch</span>
          </div>
        </article>
        <article className={styles.card}>
          <h3 className={styles.miniTitle}>Stress Simulator</h3>
          <div className={styles.form}>
            <label>
              Outflow Shock +{stressOutflowPct}%
              <input
                type="range"
                min="0"
                max="40"
                step="1"
                value={stressOutflowPct}
                onChange={(event) => setStressOutflowPct(Number(event.target.value))}
              />
            </label>
            <label>
              Fraud Spike +{stressFraudSpikePct}%
              <input
                type="range"
                min="0"
                max="80"
                step="1"
                value={stressFraudSpikePct}
                onChange={(event) => setStressFraudSpikePct(Number(event.target.value))}
              />
            </label>
            <label>
              Revenue Dip -{stressRevenueDipPct}%
              <input
                type="range"
                min="0"
                max="30"
                step="1"
                value={stressRevenueDipPct}
                onChange={(event) => setStressRevenueDipPct(Number(event.target.value))}
              />
            </label>
          </div>
          <div className={styles.pillRow}>
            <span className={styles.pill}>Projected Liquidity: {formatGBP(stressView.projectedLiquidity)}</span>
            <span className={styles.pill}>Stress Risk Index: {stressView.stressRisk}/100</span>
            <span className={styles.pill}>Projected Fraud Alerts: {stressView.stressedFraudAlerts}</span>
          </div>
          <button type="button" onClick={exportBoardSnapshot} disabled={loading}>
            Export Board Snapshot
          </button>
        </article>
      </div>
      <article className={styles.card}>
        <h3 className={styles.miniTitle}>Governance Checklist</h3>
        <div className={styles.pillRow}>
          <span className={`${styles.statusBadge} ${styles.statusSuccess}`}>Core Payments Engine Healthy</span>
          <span className={`${styles.statusBadge} ${styles.statusSuccess}`}>Fraud Rules Evaluating Live Traffic</span>
          <span className={`${styles.statusBadge} ${styles.statusSuccess}`}>Audit Event Pipeline Active</span>
          <span className={`${styles.statusBadge} ${styles.statusSuccess}`}>Beneficiary Controls Enabled</span>
        </div>
        <p className={styles.statLabel}>Last refreshed: {formatDateTimeGB(new Date().toISOString())}</p>
      </article>
      <article className={styles.card}>
        <h3 className={styles.miniTitle}>High-Value Activity (Last 30 Days)</h3>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Transaction ID</th>
              <th>Type</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Created At</th>
            </tr>
          </thead>
          <tbody>
            {analytics.highValueTransactions.map((item) => (
              <tr key={item.transactionId}>
                <td>{item.transactionId}</td>
                <td>{item.type}</td>
                <td>{formatGBP(item.amount)}</td>
                <td>{item.status}</td>
                <td>{formatDateTimeGB(item.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && analytics.highValueTransactions.length === 0 && (
          <p className={styles.empty}>No high-value transactions in the current 30-day window.</p>
        )}
      </article>
    </section>
  );
}

import { useEffect, useMemo, useState } from "react";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";
import styles from "../styles/Page.module.css";
import { formatGBP } from "../utils/format";

export default function InvestmentsPage() {
  const { token, user } = useAuth();
  const [accounts, setAccounts] = useState([]);
  const [page, setPage] = useState(0);
  const [portfolio, setPortfolio] = useState([]);
  const [meta, setMeta] = useState({ totalPages: 0, totalElements: 0 });
  const [form, setForm] = useState({
    instrumentType: "MUTUAL_FUND",
    accountId: "",
    instrumentName: "",
    units: "",
    investedAmount: ""
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadPortfolio = async (targetPage = page) => {
    setError("");
    setLoading(true);
    try {
      const response = await api.getInvestmentsByUser(user.id, targetPage, 8, token);
      setPortfolio(response.content);
      setMeta({ totalPages: response.totalPages, totalElements: response.totalElements });
      setPage(targetPage);
    } catch (fetchError) {
      setError(fetchError.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    api
      .getAccountsByUser(user.id, token)
      .then((response) => {
        setAccounts(response.content);
        if (response.content.length > 0) {
          setForm((prev) => ({ ...prev, accountId: String(response.content[0].id) }));
        }
      })
      .catch((loadError) => setError(loadError.message));
    loadPortfolio(0).catch(() => {});
  }, [token, user]);

  const totals = useMemo(
    () =>
      portfolio.reduce(
        (accumulator, item) => ({
          invested: accumulator.invested + Number(item.investedAmount || 0),
          current: accumulator.current + Number(item.currentValue || 0)
        }),
        { invested: 0, current: 0 }
      ),
    [portfolio]
  );

  const buyInvestment = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      await api.buyInvestment(
        {
          userId: user.id,
          accountId: Number(form.accountId),
          instrumentType: form.instrumentType,
          instrumentName: form.instrumentName,
          units: Number(form.units),
          investedAmount: Number(form.investedAmount)
        },
        token
      );
      setForm((prev) => ({ ...prev, instrumentType: "MUTUAL_FUND", instrumentName: "", units: "", investedAmount: "" }));
      setSuccess("Investment order placed");
      await loadPortfolio(0);
    } catch (buyError) {
      setError(buyError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className={styles.page}>
      <h2>Investments</h2>
      <div className={styles.hero}>
        <article className={styles.statCard}>
          <p className={styles.statLabel}>Portfolio Positions</p>
          <p className={styles.statValue}>{meta.totalElements}</p>
        </article>
        <article className={styles.statCard}>
          <p className={styles.statLabel}>Invested Value</p>
          <p className={styles.statValue}>{formatGBP(totals.invested)}</p>
        </article>
        <article className={styles.statCard}>
          <p className={styles.statLabel}>Current Value</p>
          <p className={styles.statValue}>{formatGBP(totals.current)}</p>
        </article>
      </div>
      {error && <p className={styles.error}>{error}</p>}
      {success && <p className={styles.success}>{success}</p>}
      <article className={styles.card}>
        <h3 className={styles.miniTitle}>Buy Investment</h3>
        <form className={styles.form} onSubmit={buyInvestment}>
          <select
            value={form.accountId}
            onChange={(event) => setForm((prev) => ({ ...prev, accountId: event.target.value }))}
            required
          >
            <option value="">Funding Account</option>
            {accounts.map((account) => (
              <option key={account.id} value={account.id}>
                {account.id} - {account.accountNumber} ({formatGBP(account.balance)})
              </option>
            ))}
          </select>
          <select
            value={form.instrumentType}
            onChange={(event) => setForm((prev) => ({ ...prev, instrumentType: event.target.value }))}
          >
            <option value="MUTUAL_FUND">Mutual Fund</option>
            <option value="STOCK">Stock</option>
            <option value="BOND">Bond</option>
            <option value="ETF">ETF</option>
          </select>
          <input
            value={form.instrumentName}
            placeholder="Instrument Name"
            onChange={(event) => setForm((prev) => ({ ...prev, instrumentName: event.target.value }))}
            required
          />
          <input
            type="number"
            min="0.0001"
            step="0.0001"
            placeholder="Units"
            value={form.units}
            onChange={(event) => setForm((prev) => ({ ...prev, units: event.target.value }))}
            required
          />
          <input
            type="number"
            min="0.01"
            step="0.01"
            placeholder="Price per unit"
            value={form.investedAmount}
            onChange={(event) => setForm((prev) => ({ ...prev, investedAmount: event.target.value }))}
            required
          />
          <button type="submit" disabled={loading}>
            {loading ? "Placing..." : "Buy"}
          </button>
        </form>
      </article>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Name</th>
            <th>Type</th>
            <th>Units</th>
            <th>Invested</th>
            <th>Current</th>
            <th>Created</th>
          </tr>
        </thead>
        <tbody>
          {portfolio.map((item) => (
            <tr key={item.id}>
              <td>{item.instrumentName}</td>
              <td>{item.instrumentType}</td>
              <td>{item.units}</td>
              <td>{formatGBP(item.investedAmount)}</td>
              <td>{formatGBP(item.currentValue)}</td>
              <td>{item.createdAt}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className={styles.filters}>
        <button type="button" onClick={() => loadPortfolio(Math.max(0, page - 1))} disabled={page === 0 || loading}>
          Previous
        </button>
        <button
          type="button"
          onClick={() => loadPortfolio(page + 1)}
          disabled={loading || page + 1 >= meta.totalPages}
        >
          Next
        </button>
      </div>
    </section>
  );
}

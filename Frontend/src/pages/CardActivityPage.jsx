import { useEffect, useState } from "react";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";
import styles from "../styles/Page.module.css";
import { formatDateTimeGB, formatGBP } from "../utils/format";

export default function CardActivityPage() {
  const { token, user } = useAuth();
  const [cards, setCards] = useState([]);
  const [selectedCardId, setSelectedCardId] = useState("");
  const [merchant, setMerchant] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState({ totalPages: 0, totalElements: 0 });
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .getCardsByUser(user.id, 0, 50, token)
      .then((response) => {
        setCards(response.content);
        if (response.content.length > 0) {
          setSelectedCardId(String(response.content[0].id));
        }
      })
      .catch((loadError) => setError(loadError.message));
  }, [token, user]);

  const loadHistory = async (targetPage = page) => {
    if (!selectedCardId) {
      return;
    }
    setError("");
    setLoading(true);
    try {
      const response = await api.getCardTransactions(
        Number(selectedCardId),
        user.id,
        targetPage,
        20,
        merchant.trim(),
        from,
        to,
        token
      );
      setRows(response.content);
      setMeta({ totalPages: response.totalPages, totalElements: response.totalElements });
      setPage(targetPage);
    } catch (historyError) {
      setError(historyError.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!selectedCardId) {
      return;
    }
    loadHistory(0).catch(() => {});
  }, [selectedCardId]);

  useEffect(() => {
    if (!autoRefresh || !selectedCardId) {
      return undefined;
    }
    const timer = window.setInterval(() => {
      loadHistory(page).catch(() => {});
    }, 7000);
    return () => window.clearInterval(timer);
  }, [autoRefresh, selectedCardId, page, merchant, from, to]);

  const exportCsv = () => {
    if (rows.length === 0) {
      return;
    }
    const lines = [
      "transactionId,amount,status,description,createdAt",
      ...rows.map((row) => {
        const description = String(row.description || "").replaceAll('"', '""');
        return `${row.transactionId},${row.amount},${row.status},"${description}",${row.createdAt}`;
      })
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `card-activity-${selectedCardId || "all"}-page-${page + 1}.csv`);
    link.click();
  };

  const statusClass = (status) => {
    if (status === "SUCCESS") {
      return `${styles.statusBadge} ${styles.statusSuccess}`;
    }
    return `${styles.statusBadge} ${styles.statusPending}`;
  };

  return (
    <section className={styles.page}>
      <h2>Card Spend History</h2>
      <p className={styles.statLabel}>Track real-time card transactions with merchant filters and sorted timestamps.</p>
      <div className={styles.filters}>
        <select value={selectedCardId} onChange={(event) => setSelectedCardId(event.target.value)}>
          <option value="">Select card</option>
          {cards.map((card) => (
            <option key={card.id} value={card.id}>
              ****{card.lastFour} - {card.cardType}
            </option>
          ))}
        </select>
        <input value={merchant} placeholder="Search merchant" onChange={(event) => setMerchant(event.target.value)} />
        <input type="date" value={from} onChange={(event) => setFrom(event.target.value)} />
        <input type="date" value={to} onChange={(event) => setTo(event.target.value)} />
        <button type="button" onClick={() => loadHistory(0)} disabled={loading || !selectedCardId}>
          {loading ? "Loading..." : "Apply Filters"}
        </button>
        <button type="button" onClick={exportCsv} disabled={rows.length === 0}>
          Export CSV
        </button>
        <button type="button" onClick={() => setAutoRefresh((prev) => !prev)} disabled={!selectedCardId}>
          Auto Refresh: {autoRefresh ? "On" : "Off"}
        </button>
      </div>
      {error && <p className={styles.error}>{error}</p>}
      <div className={styles.pillRow}>
        <span className={styles.pill}>Transactions: {meta.totalElements}</span>
        <span className={styles.pill}>Page: {page + 1}</span>
      </div>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>ID</th>
            <th>Amount</th>
            <th>Status</th>
            <th>Merchant / Description</th>
            <th>Date and Time</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.transactionId}>
              <td>{row.transactionId}</td>
              <td>{formatGBP(row.amount)}</td>
              <td>
                <span className={statusClass(row.status)}>{row.status}</span>
              </td>
              <td>{row.description}</td>
              <td>
                {formatDateTimeGB(row.createdAt)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className={styles.filters}>
        <button type="button" onClick={() => loadHistory(Math.max(0, page - 1))} disabled={loading || page === 0}>
          Previous
        </button>
        <button type="button" onClick={() => loadHistory(page + 1)} disabled={loading || page + 1 >= meta.totalPages}>
          Next
        </button>
      </div>
    </section>
  );
}

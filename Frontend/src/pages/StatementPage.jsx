import { useEffect, useMemo, useState } from "react";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";
import styles from "../styles/Page.module.css";
import { formatDateTimeGB, formatGBP } from "../utils/format";

export default function StatementPage() {
  const { token, user } = useAuth();
  const [accounts, setAccounts] = useState([]);
  const [selectedAccountId, setSelectedAccountId] = useState("ALL");
  const [page, setPage] = useState(0);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [meta, setMeta] = useState({ totalPages: 0, totalElements: 0 });
  const [rows, setRows] = useState([]);
  const [sortOrder, setSortOrder] = useState("DESC");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadAccounts() {
      const response = await api.getAccountsByUser(user.id, token);
      setAccounts(response.content);
      if (response.content.length > 0 && !selectedAccountId) {
        setSelectedAccountId(String(response.content[0].id));
      }
    }
    loadAccounts().catch((loadError) => setError(loadError.message));
  }, [token, user, selectedAccountId]);

  const loadStatement = async (targetPage = page) => {
    if (!selectedAccountId) {
      return;
    }
    setError("");
    setLoading(true);
    try {
      const query = new URLSearchParams({
        page: String(targetPage),
        size: "20",
        ...(from ? { from } : {}),
        ...(to ? { to } : {})
      }).toString();
      const response =
        selectedAccountId === "ALL"
          ? await api.getUserStatement(user.id, query, token)
          : await api.getStatement(Number(selectedAccountId), query, token);
      setRows(response.content);
      setMeta({ totalPages: response.totalPages, totalElements: response.totalElements });
      setPage(targetPage);
    } catch (statementError) {
      setError(statementError.message);
    } finally {
      setLoading(false);
    }
  };

  const sortedRows = useMemo(() => {
    const ordered = [...rows].sort((a, b) => {
      const left = new Date(a.createdAt).getTime();
      const right = new Date(b.createdAt).getTime();
      return sortOrder === "DESC" ? right - left : left - right;
    });
    return ordered;
  }, [rows, sortOrder]);

  const formatDateTime = (value) => {
    return formatDateTimeGB(value);
  };

  const exportCsv = () => {
    const lines = [
      "transactionId,type,amount,status,createdAt",
      ...rows.map(
        (row) =>
          `${row.transactionId},${row.type},${row.amount},${row.status},${String(row.createdAt).replace(",", " ")}`
      )
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `statement-${selectedAccountId}-page-${page + 1}.csv`);
    link.click();
  };

  return (
    <section className={styles.page}>
      <h2>Transaction Statement</h2>
      <p className={styles.statLabel}>Review paginated activity and export statements for compliance checks.</p>
      <div className={styles.filters}>
        <select
          value={selectedAccountId}
          onChange={(event) => {
            setSelectedAccountId(event.target.value);
            setPage(0);
          }}
        >
          <option value="ALL">All Accounts</option>
          {accounts.map((account) => (
            <option key={account.id} value={account.id}>
              {account.id} - {account.accountNumber}
            </option>
          ))}
        </select>
        <input type="date" value={from} onChange={(event) => setFrom(event.target.value)} />
        <input type="date" value={to} onChange={(event) => setTo(event.target.value)} />
        <button onClick={() => loadStatement(0)} disabled={loading}>
          {loading ? "Loading..." : "Load"}
        </button>
        <button type="button" onClick={() => setSortOrder((prev) => (prev === "DESC" ? "ASC" : "DESC"))}>
          Sort: {sortOrder === "DESC" ? "Newest First" : "Oldest First"}
        </button>
        <button onClick={exportCsv} type="button" disabled={rows.length === 0}>
          Export CSV
        </button>
      </div>
      {error && <p className={styles.error}>{error}</p>}
      <div className={styles.pillRow}>
        <span className={styles.pill}>Rows: {meta.totalElements}</span>
        <span className={styles.pill}>Page: {page + 1}</span>
        <span className={styles.pill}>Total pages: {meta.totalPages}</span>
      </div>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>ID</th>
            <th>Type</th>
            <th>Amount</th>
            <th>Status</th>
            <th>Time</th>
          </tr>
        </thead>
        <tbody>
          {sortedRows.map((item) => (
            <tr key={item.transactionId}>
              <td>{item.transactionId}</td>
              <td>{item.type}</td>
              <td>{formatGBP(item.amount)}</td>
              <td>{item.status}</td>
              <td>{formatDateTime(item.createdAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className={styles.filters}>
        <button type="button" onClick={() => loadStatement(Math.max(0, page - 1))} disabled={page === 0 || loading}>
          Previous
        </button>
        <button
          type="button"
          onClick={() => loadStatement(page + 1)}
          disabled={loading || page + 1 >= meta.totalPages}
        >
          Next
        </button>
      </div>
    </section>
  );
}

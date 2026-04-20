import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";
import styles from "../styles/Page.module.css";
import { formatDateTimeGB, formatGBP } from "../utils/format";

export default function CardsPage() {
  const { token, user } = useAuth();
  const [accounts, setAccounts] = useState([]);
  const [cards, setCards] = useState([]);
  const [form, setForm] = useState({ accountId: "", cardType: "VISA_PLATINUM" });
  const [spendForm, setSpendForm] = useState({ cardId: "", merchant: "", amount: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busyCardId, setBusyCardId] = useState(null);
  const [selectedCard, setSelectedCard] = useState(null);
  const [showSensitiveDetails, setShowSensitiveDetails] = useState(false);
  const [auditTrail, setAuditTrail] = useState(null);
  const [auditLoading, setAuditLoading] = useState(false);

  const loadData = async () => {
    const [accountsResponse, cardsResponse] = await Promise.all([
      api.getAccountsByUser(user.id, token),
      api.getCardsByUser(user.id, 0, 20, token)
    ]);
    setAccounts(accountsResponse.content);
    setCards(cardsResponse.content);
    if (!form.accountId && accountsResponse.content.length > 0) {
      setForm((prev) => ({ ...prev, accountId: String(accountsResponse.content[0].id) }));
    }
    if (cardsResponse.content.length > 0 && !spendForm.cardId) {
      setSpendForm((prev) => ({ ...prev, cardId: String(cardsResponse.content[0].id) }));
    }
  };

  useEffect(() => {
    loadData().catch((loadError) => setError(loadError.message));
    const timer = window.setInterval(() => {
      loadData().catch(() => {});
    }, 8000);
    return () => window.clearInterval(timer);
  }, [token, user]);

  const createCard = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    try {
      await api.createVirtualCard(
        {
          userId: user.id,
          accountId: Number(form.accountId),
          cardType: form.cardType
        },
        token
      );
      setSuccess("Virtual card issued");
      await loadData();
    } catch (createError) {
      setError(createError.message);
    }
  };

  const openDetails = async (card) => {
    setSelectedCard(card);
    setShowSensitiveDetails(false);
    setAuditTrail(null);
    setAuditLoading(true);
    try {
      const response = await api.getCardAuditTrail(card.id, user.id, token);
      setAuditTrail(response);
    } catch (_err) {
      setError("Unable to load card audit trail right now");
    } finally {
      setAuditLoading(false);
    }
  };

  const maskMiddle = (value, keepStart = 2, keepEnd = 2) => {
    if (!value) {
      return "-";
    }
    if (value.length <= keepStart + keepEnd) {
      return value;
    }
    const start = value.slice(0, keepStart);
    const end = value.slice(-keepEnd);
    return `${start}${"*".repeat(Math.max(4, value.length - keepStart - keepEnd))}${end}`;
  };

  const copyBankDetails = async () => {
    if (!selectedCard) {
      return;
    }
    const payload = [
      `Account Number: ${selectedCard.accountNumber}`,
      `Sort Code: ${selectedCard.sortCode}`,
      `IBAN: ${selectedCard.iban}`,
      `BIC/SWIFT: ${selectedCard.bicSwift}`,
      `Branch: ${selectedCard.branchName}, ${selectedCard.branchCity}, ${selectedCard.branchCountry}`,
      `Currency: ${selectedCard.currency}`
    ].join("\n");
    try {
      await navigator.clipboard.writeText(payload);
      setSuccess("Card-linked UK bank details copied");
    } catch (_error) {
      setError("Unable to copy details on this browser");
    }
  };

  const downloadBankSnippet = () => {
    if (!selectedCard) {
      return;
    }
    const lines = [
      "Vivek Bank - UK Card Linked Account Details",
      `Generated At: ${new Date().toLocaleString("en-GB")}`,
      "",
      `Card: **** **** **** ${selectedCard.lastFour}`,
      `Account Number: ${selectedCard.accountNumber}`,
      `Sort Code: ${selectedCard.sortCode}`,
      `IBAN: ${selectedCard.iban}`,
      `BIC/SWIFT: ${selectedCard.bicSwift}`,
      `Branch: ${selectedCard.branchName}, ${selectedCard.branchCity}, ${selectedCard.branchCountry}`,
      `Currency: ${selectedCard.currency}`,
      `Status: ${selectedCard.status}`,
      `Available Limit: ${formatGBP(selectedCard.availableLimit)}`
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `uk-bank-details-${selectedCard.lastFour}.txt`);
    link.click();
  };

  const updateStatus = async (cardId, status) => {
    setError("");
    setSuccess("");
    setBusyCardId(cardId);
    try {
      await api.updateCardStatus(cardId, { userId: user.id, status }, token);
      setSuccess(`Card status updated to ${status}`);
      await loadData();
    } catch (statusError) {
      setError(statusError.message);
    } finally {
      setBusyCardId(null);
    }
  };

  const submitCardSpend = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    setBusyCardId(Number(spendForm.cardId));
    try {
      await api.simulateCardSpend(
        Number(spendForm.cardId),
        {
          userId: user.id,
          merchant: spendForm.merchant,
          amount: Number(spendForm.amount)
        },
        token
      );
      setSuccess("Card payment posted in real time");
      setSpendForm((prev) => ({ ...prev, merchant: "", amount: "" }));
      await loadData();
    } catch (spendError) {
      setError(spendError.message);
    } finally {
      setBusyCardId(null);
    }
  };

  return (
    <section className={styles.page}>
      <h2>Cards and Wallets</h2>
      <div className={styles.pillRow}>
        <Link className={styles.pillLink} to="/cards/activity">
          View Card Spend History
        </Link>
      </div>
      {error && <p className={styles.error}>{error}</p>}
      {success && <p className={styles.success}>{success}</p>}
      {selectedCard && (
        <article className={styles.detailPanel}>
          <div className={styles.accountTop}>
            <div>
              <h3 className={styles.miniTitle}>Card Details (UK)</h3>
              <span className={`${styles.statusBadge} ${styles.statusSuccess}`}>Verified Bank Details</span>
            </div>
            <div className={styles.pillRow}>
              <button type="button" onClick={() => setShowSensitiveDetails((prev) => !prev)}>
                {showSensitiveDetails ? "Mask Sensitive Fields" : "Reveal Sensitive Fields"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedCard(null);
                  setAuditTrail(null);
                }}
              >
                Close
              </button>
            </div>
          </div>
          <div className={styles.gridTwo}>
            <div>
              <p>
                <strong>Card:</strong> **** **** **** {selectedCard.lastFour}
              </p>
              <p>
                <strong>Account Number:</strong>{" "}
                {showSensitiveDetails ? selectedCard.accountNumber : maskMiddle(selectedCard.accountNumber, 2, 2)}
              </p>
              <p>
                <strong>Sort Code:</strong> {selectedCard.sortCode}
              </p>
              <p>
                <strong>IBAN:</strong> {showSensitiveDetails ? selectedCard.iban : maskMiddle(selectedCard.iban, 4, 4)}
              </p>
              <p>
                <strong>BIC/SWIFT:</strong> {showSensitiveDetails ? selectedCard.bicSwift : maskMiddle(selectedCard.bicSwift, 4, 2)}
              </p>
              <p>
                <strong>Branch:</strong> {selectedCard.branchName}, {selectedCard.branchCity}
              </p>
              <p>
                <strong>Country:</strong> {selectedCard.branchCountry}
              </p>
              <p>
                <strong>Currency:</strong> {selectedCard.currency}
              </p>
            </div>
            <div>
              <p>
                <strong>Status:</strong> {selectedCard.status}
              </p>
              <p>
                <strong>Last Status Change:</strong> {formatDateTimeGB(selectedCard.statusUpdatedAt || selectedCard.createdAt)}
              </p>
              <p>
                <strong>Available Limit:</strong> {formatGBP(selectedCard.availableLimit)}
              </p>
              <div className={styles.progressTrack}>
                <div
                  className={styles.progressFill}
                  style={{ width: `${Math.min(100, (Number(selectedCard.availableLimit) / 250000) * 100)}%` }}
                />
              </div>
              <p className={styles.statLabel}>Live utilization indicator against virtual card ceiling.</p>
              <div className={styles.pillRow}>
                <button type="button" onClick={copyBankDetails}>
                  Copy Bank Details
                </button>
                <button type="button" onClick={downloadBankSnippet}>
                  Download Statement Snippet
                </button>
              </div>
            </div>
          </div>
          <hr />
          <h4 className={styles.miniTitle}>Audit Trail</h4>
          {auditLoading && <p className={styles.statLabel}>Loading audit trail...</p>}
          {!auditLoading && auditTrail && (
            <>
              <div className={styles.pillRow}>
                <span className={styles.pill}>Last Status Change: {formatDateTimeGB(auditTrail.lastStatusChangeAt)}</span>
                <span className={styles.pill}>Last Spend: {formatDateTimeGB(auditTrail.lastSpendAt || "-")}</span>
              </div>
              <div className={styles.pillRow}>
                {(auditTrail.recentMerchants || []).map((merchant) => (
                  <span key={merchant} className={styles.pill}>
                    {merchant}
                  </span>
                ))}
              </div>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Merchant</th>
                    <th>Time</th>
                  </tr>
                </thead>
                <tbody>
                  {(auditTrail.recentSpends || []).map((spend) => (
                    <tr key={spend.transactionId}>
                      <td>{spend.transactionId}</td>
                      <td>{formatGBP(spend.amount)}</td>
                      <td>{spend.status}</td>
                      <td>{spend.description}</td>
                      <td>{formatDateTimeGB(spend.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
        </article>
      )}
      <article className={styles.card}>
        <h3 className={styles.miniTitle}>Issue New Virtual Card</h3>
        <form className={styles.form} onSubmit={createCard}>
          <select value={form.accountId} onChange={(event) => setForm((prev) => ({ ...prev, accountId: event.target.value }))}>
            <option value="">Select account</option>
            {accounts.map((account) => (
              <option key={account.id} value={account.id}>
                {account.accountNumber}
              </option>
            ))}
          </select>
          <select value={form.cardType} onChange={(event) => setForm((prev) => ({ ...prev, cardType: event.target.value }))}>
            <option value="VISA_PLATINUM">VISA_PLATINUM</option>
            <option value="MASTER_WORLD">MASTER_WORLD</option>
            <option value="VISA_SIGNATURE">VISA_SIGNATURE</option>
          </select>
          <button type="submit">Issue Card</button>
        </form>
      </article>
      <article className={styles.card}>
        <h3 className={styles.miniTitle}>Real-time Card Payment Simulation</h3>
        <form className={styles.form} onSubmit={submitCardSpend}>
          <select value={spendForm.cardId} onChange={(event) => setSpendForm((prev) => ({ ...prev, cardId: event.target.value }))} required>
            <option value="">Select card</option>
            {cards.map((card) => (
              <option key={card.id} value={card.id}>
                ****{card.lastFour} - {card.cardType} ({card.status})
              </option>
            ))}
          </select>
          <input
            value={spendForm.merchant}
            placeholder="Merchant name"
            onChange={(event) => setSpendForm((prev) => ({ ...prev, merchant: event.target.value }))}
            required
          />
          <input
            type="number"
            min="0.01"
            step="0.01"
            value={spendForm.amount}
            placeholder="Amount"
            onChange={(event) => setSpendForm((prev) => ({ ...prev, amount: event.target.value }))}
            required
          />
          <button type="submit" disabled={!spendForm.cardId || busyCardId === Number(spendForm.cardId)}>
            {busyCardId === Number(spendForm.cardId) ? "Processing..." : "Pay with Card"}
          </button>
        </form>
      </article>
      <div className={styles.hero}>
        {cards.map((card) => (
          <article key={card.id} className={styles.bankCard}>
            <p className={styles.cardChip}>Vivek Bank</p>
            <h3>**** **** **** {card.lastFour}</h3>
            <p>{card.cardType}</p>
            <p>Status: {card.status}</p>
            <p>Limit: {formatGBP(card.availableLimit)}</p>
            <p>Sort Code: {card.sortCode}</p>
            <p>
              Branch: {card.branchCity}, UK
            </p>
            <p>BIC: {card.bicSwift}</p>
            <div className={styles.pillRow}>
              <button type="button" onClick={() => updateStatus(card.id, "ACTIVE")} disabled={busyCardId === card.id || card.status === "ACTIVE"}>
                Activate
              </button>
              <button type="button" onClick={() => updateStatus(card.id, "FROZEN")} disabled={busyCardId === card.id || card.status === "FROZEN"}>
                Freeze
              </button>
              <button type="button" onClick={() => updateStatus(card.id, "BLOCKED")} disabled={busyCardId === card.id || card.status === "BLOCKED"}>
                Block
              </button>
              <button type="button" onClick={() => openDetails(card)}>
                View Details
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

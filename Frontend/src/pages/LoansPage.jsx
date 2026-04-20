import { useEffect, useMemo, useState } from "react";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";
import styles from "../styles/Page.module.css";
import { formatGBP } from "../utils/format";

export default function LoansPage() {
  const { token, user } = useAuth();
  const [offers, setOffers] = useState([]);
  const [creditScore, setCreditScore] = useState(null);
  const [requestedAmount, setRequestedAmount] = useState("1000");
  const [eligibility, setEligibility] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [checkingEligibility, setCheckingEligibility] = useState(false);

  const loadData = async () => {
    const [offersResponse, scoreResponse] = await Promise.all([
      api.getLoanOffers(user.id, 0, 20, token),
      api.getCreditScore(user.id, token)
    ]);
    setOffers(offersResponse.content);
    setCreditScore(scoreResponse);
  };

  useEffect(() => {
    loadData().catch((loadError) => setError(loadError.message));
  }, [token, user]);

  const bestOffer = useMemo(() => {
    if (offers.length === 0) {
      return null;
    }
    return [...offers].sort((a, b) => Number(a.interestRate) - Number(b.interestRate))[0];
  }, [offers]);

  const rankedOffers = useMemo(
    () =>
      [...offers].sort((a, b) => {
        const statusRank = (status) => (status === "APPLIED" ? 2 : status === "PRE_APPROVED" ? 0 : 1);
        const rankDiff = statusRank(a.status) - statusRank(b.status);
        if (rankDiff !== 0) {
          return rankDiff;
        }
        return Number(a.interestRate) - Number(b.interestRate);
      }),
    [offers]
  );

  const creditScorePercent = useMemo(() => {
    if (!creditScore?.score) {
      return 0;
    }
    return Math.round((creditScore.score / 900) * 100);
  }, [creditScore]);

  const badgeClassByTone = useMemo(
    () => ({
      SUCCESS: `${styles.statusBadge} ${styles.statusSuccess}`,
      WARNING: `${styles.statusBadge} ${styles.statusPending}`,
      NEUTRAL: `${styles.statusBadge} ${styles.statusPending}`
    }),
    []
  );
  const creditBadgeClass = badgeClassByTone[creditScore?.badgeTone] || badgeClassByTone.NEUTRAL;

  const checkEligibility = async () => {
    setError("");
    setMessage("");
    setCheckingEligibility(true);
    try {
      const result = await api.checkLoanEligibility(user.id, requestedAmount, token);
      setEligibility(result);
      setMessage("Real-time eligibility refreshed.");
    } catch (eligibilityError) {
      setError(eligibilityError.message);
    } finally {
      setCheckingEligibility(false);
    }
  };

  return (
    <section className={styles.page}>
      <h2>Loans and Credit</h2>
      {error && <p className={styles.error}>{error}</p>}
      {message && <p className={styles.success}>{message}</p>}
      {creditScore && (
        <article className={styles.highlightCard}>
          <p className={styles.statLabel}>Credit Score Meter</p>
          <span className={creditBadgeClass}>{creditScore.bandLabel || "History required"}</span>
          <h3>{creditScore.scoreAvailable ? `${creditScore.score}/900` : "Locked"}</h3>
          <div className={styles.progressTrack} style={{ background: creditScore.meterTrackColor || "#e2e8f0" }}>
            <div
              className={styles.progressFill}
              style={{ width: `${creditScorePercent}%`, background: creditScore.meterFillGradient || "linear-gradient(90deg, #94a3b8, #64748b)" }}
            />
          </div>
          <p>{creditScore.availabilityReason}</p>
          <p>
            Account age: <strong>{creditScore.accountAgeDays} days</strong> | Transactions:{" "}
            <strong>{creditScore.totalTransactions}</strong>
          </p>
          <p>
            Live loan cap (as per available balance): <strong>{formatGBP(creditScore.maxEligibleLoanAmount || 0)}</strong>
          </p>
        </article>
      )}
      <article className={styles.card} style={{ marginBottom: "12px" }}>
        <h3>Real-time Loan Check</h3>
        <p>In this mode, loan is check-only. Approval amount is capped to your current total balance.</p>
        <div className={styles.form}>
          <input
            type="number"
            min="1"
            step="100"
            value={requestedAmount}
            onChange={(event) => setRequestedAmount(event.target.value)}
            placeholder="Requested amount"
          />
          <button type="button" onClick={checkEligibility} disabled={checkingEligibility}>
            {checkingEligibility ? "Checking..." : "Check Eligibility"}
          </button>
        </div>
        {eligibility && (
          <div>
            <p>Requested: {formatGBP(eligibility.requestedAmount)}</p>
            <p>Approved now: {formatGBP(eligibility.approvedAmount)}</p>
            <p>Max eligible: {formatGBP(eligibility.maxEligibleAmount)}</p>
            <p>Status: {eligibility.eligible ? "Eligible" : "Not eligible"}</p>
            <p>{eligibility.message}</p>
          </div>
        )}
      </article>
      {bestOffer && (
        <article className={styles.highlightCard}>
          <p className={styles.statLabel}>Best offer for you</p>
          <h3>{bestOffer.productName}</h3>
          <p>Rate: {bestOffer.interestRate}%</p>
          <p>Eligibility: {formatGBP(bestOffer.eligibleAmount)}</p>
          <p>Tenure: {bestOffer.tenureMonths} months</p>
        </article>
      )}
      <div className={styles.gridThree}>
        {rankedOffers.map((offer) => (
          <article key={offer.id} className={styles.card}>
            <h3>{offer.productName}</h3>
            <p>Interest: {offer.interestRate}%</p>
            <p>Eligible amount: {formatGBP(offer.eligibleAmount)}</p>
            <p>Tenure: {offer.tenureMonths} months</p>
            <p>Status: {offer.status}</p>
            <button type="button" onClick={checkEligibility} disabled={checkingEligibility}>
              {checkingEligibility ? "Checking..." : "Check Offer Fit"}
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}

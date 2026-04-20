import { useEffect, useState } from "react";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";
import styles from "../styles/Page.module.css";
import { formatGBP } from "../utils/format";

export default function GoalsPage() {
  const { token, user } = useAuth();
  const [goals, setGoals] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [goalForm, setGoalForm] = useState({ goalName: "", targetAmount: "", targetDate: "" });
  const [contribution, setContribution] = useState({ goalId: "", accountId: "", amount: "" });

  const loadGoals = async () => {
    const response = await api.getGoalsByUser(user.id, 0, 20, token);
    setGoals(response.content);
  };

  const loadAccounts = async () => {
    const response = await api.getAccountsByUser(user.id, token);
    setAccounts(response.content);
    if (response.content.length > 0) {
      setContribution((prev) => ({ ...prev, accountId: prev.accountId || String(response.content[0].id) }));
    }
  };

  useEffect(() => {
    Promise.all([loadGoals(), loadAccounts()]).catch((loadError) => setError(loadError.message));
  }, [token, user]);

  const createGoal = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    try {
      await api.createGoal(
        {
          userId: user.id,
          goalName: goalForm.goalName,
          targetAmount: Number(goalForm.targetAmount),
          targetDate: goalForm.targetDate
        },
        token
      );
      setSuccess("Savings goal created");
      setGoalForm({ goalName: "", targetAmount: "", targetDate: "" });
      await loadGoals();
    } catch (createError) {
      setError(createError.message);
    }
  };

  const contribute = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    try {
      await api.contributeGoal(
        Number(contribution.goalId),
        {
          userId: user.id,
          accountId: Number(contribution.accountId),
          amount: Number(contribution.amount)
        },
        token
      );
      setSuccess("Contribution added");
      setContribution((prev) => ({ ...prev, goalId: "", amount: "" }));
      await Promise.all([loadGoals(), loadAccounts()]);
    } catch (contributionError) {
      setError(contributionError.message);
    }
  };

  return (
    <section className={styles.page}>
      <h2>Savings Goals</h2>
      {error && <p className={styles.error}>{error}</p>}
      {success && <p className={styles.success}>{success}</p>}
      <div className={styles.gridTwo}>
        <article className={styles.card}>
          <h3 className={styles.miniTitle}>Create Goal</h3>
          <form className={styles.form} onSubmit={createGoal}>
            <input
              placeholder="Goal Name"
              value={goalForm.goalName}
              onChange={(event) => setGoalForm((prev) => ({ ...prev, goalName: event.target.value }))}
              required
            />
            <input
              type="number"
              min="1"
              step="0.01"
              placeholder="Target Amount"
              value={goalForm.targetAmount}
              onChange={(event) => setGoalForm((prev) => ({ ...prev, targetAmount: event.target.value }))}
              required
            />
            <input
              type="date"
              value={goalForm.targetDate}
              onChange={(event) => setGoalForm((prev) => ({ ...prev, targetDate: event.target.value }))}
              required
            />
            <button type="submit">Create</button>
          </form>
        </article>
        <article className={styles.card}>
          <h3 className={styles.miniTitle}>Contribute</h3>
          <form className={styles.form} onSubmit={contribute}>
            <select
              value={contribution.goalId}
              onChange={(event) => setContribution((prev) => ({ ...prev, goalId: event.target.value }))}
              required
            >
              <option value="">Select Goal</option>
              {goals.map((goal) => (
                <option key={goal.id} value={goal.id}>
                  {goal.goalName}
                </option>
              ))}
            </select>
            <select
              value={contribution.accountId}
              onChange={(event) => setContribution((prev) => ({ ...prev, accountId: event.target.value }))}
              required
            >
              <option value="">Funding Account</option>
              {accounts.map((account) => (
                <option key={account.id} value={account.id}>
                  {account.id} - {account.accountNumber} ({formatGBP(account.balance)})
                </option>
              ))}
            </select>
            <input
              type="number"
              min="0.01"
              step="0.01"
              placeholder="Amount"
              value={contribution.amount}
              onChange={(event) => setContribution((prev) => ({ ...prev, amount: event.target.value }))}
              required
            />
            <button type="submit">Contribute</button>
          </form>
        </article>
      </div>
      <div className={styles.list}>
        {goals.map((goal) => {
          const progress = Math.min(100, (Number(goal.currentAmount) / Number(goal.targetAmount)) * 100);
          return (
            <article key={goal.id} className={styles.card}>
              <h3>{goal.goalName}</h3>
              <p>Target: {formatGBP(goal.targetAmount)}</p>
              <p>Saved: {formatGBP(goal.currentAmount)}</p>
              <p>Status: {goal.status}</p>
              <div className={styles.progressTrack}>
                <div className={styles.progressFill} style={{ width: `${progress}%` }} />
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

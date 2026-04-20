import { useEffect, useState } from "react";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";
import styles from "../styles/Page.module.css";
import { formatDateTimeGB, formatGBP } from "../utils/format";

export default function TransferPage() {
  const { token, user } = useAuth();
  const [accounts, setAccounts] = useState([]);
  const [beneficiaries, setBeneficiaries] = useState([]);
  const [transferMode, setTransferMode] = useState("BENEFICIARY");
  const [form, setForm] = useState({ sourceAccountId: "", destinationAccountId: "", beneficiaryId: "", amount: "" });
  const [beneficiaryForm, setBeneficiaryForm] = useState({
    nickname: "",
    destinationAccountId: "",
    external: false,
    bankName: "Vivek Bank UK",
    sortCode: "",
    dailyLimit: ""
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [busyBeneficiaryId, setBusyBeneficiaryId] = useState(null);
  const [error, setError] = useState("");
  const displayBeneficiaryAccountNumber = (beneficiary) =>
    beneficiary.destinationAccountNumber || String(beneficiary.destinationAccountId || "-");
  const displayBeneficiarySortCode = (beneficiary) =>
    beneficiary.destinationSortCode || beneficiary.sortCode || "00-00-00";
  const selectedBeneficiary = beneficiaries.find((beneficiary) => String(beneficiary.id) === form.beneficiaryId);
  const beneficiaryCoolingActive =
    selectedBeneficiary &&
    selectedBeneficiary.status === "PENDING" &&
    selectedBeneficiary.activatedAt &&
    new Date(selectedBeneficiary.activatedAt).getTime() > Date.now();

  useEffect(() => {
    async function loadData() {
      const [accountsResponse, beneficiariesResponse] = await Promise.all([
        api.getAccountsByUser(user.id, token),
        api.getBeneficiariesByUser(user.id, 0, 50, token)
      ]);
      setAccounts(accountsResponse.content);
      setBeneficiaries(beneficiariesResponse.content);
      if (!form.sourceAccountId && accountsResponse.content.length > 0) {
        setForm((prev) => ({ ...prev, sourceAccountId: String(accountsResponse.content[0].id) }));
      }
      if (!form.beneficiaryId && beneficiariesResponse.content.length > 0) {
        setForm((prev) => ({ ...prev, beneficiaryId: String(beneficiariesResponse.content[0].id) }));
      }
    }
    loadData().catch((loadError) => setError(loadError.message));
  }, [token, user, form.sourceAccountId, form.beneficiaryId]);

  const onSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setResult(null);
    setLoading(true);
    try {
      const transferPayload =
        transferMode === "BENEFICIARY"
          ? {
              userId: user.id,
              sourceAccountId: Number(form.sourceAccountId),
              beneficiaryId: Number(form.beneficiaryId),
              amount: Number(form.amount)
            }
          : {
              userId: user.id,
              sourceAccountId: Number(form.sourceAccountId),
              destinationAccountId: Number(form.destinationAccountId),
              amount: Number(form.amount)
            };
      const response =
        transferMode === "BENEFICIARY"
          ? await api.transferToBeneficiary(transferPayload, token)
          : await api.transfer(transferPayload, token);
      setResult(response);
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setLoading(false);
    }
  };

  const addBeneficiary = async (event) => {
    event.preventDefault();
    setError("");
    try {
      await api.createBeneficiary(
        {
          userId: user.id,
          nickname: beneficiaryForm.nickname,
          destinationAccountId: beneficiaryForm.external ? undefined : Number(beneficiaryForm.destinationAccountId),
          destinationAccountNumber: beneficiaryForm.destinationAccountId,
          external: beneficiaryForm.external,
          bankName: beneficiaryForm.bankName,
          sortCode: beneficiaryForm.sortCode || undefined,
          dailyLimit: beneficiaryForm.dailyLimit ? Number(beneficiaryForm.dailyLimit) : undefined
        },
        token
      );
      const refreshed = await api.getBeneficiariesByUser(user.id, 0, 50, token);
      setBeneficiaries(refreshed.content);
      if (!form.beneficiaryId && refreshed.content.length > 0) {
        setForm((prev) => ({ ...prev, beneficiaryId: String(refreshed.content[0].id) }));
      }
      setBeneficiaryForm((prev) => ({ ...prev, nickname: "", destinationAccountId: "", sortCode: "", dailyLimit: "" }));
    } catch (addError) {
      setError(addError.message);
    }
  };

  const removeBeneficiary = async (beneficiaryId) => {
    setBusyBeneficiaryId(beneficiaryId);
    setError("");
    try {
      await api.deleteBeneficiary(beneficiaryId, user.id, token);
      const refreshed = await api.getBeneficiariesByUser(user.id, 0, 50, token);
      setBeneficiaries(refreshed.content);
      if (form.beneficiaryId === String(beneficiaryId)) {
        setForm((prev) => ({ ...prev, beneficiaryId: refreshed.content[0] ? String(refreshed.content[0].id) : "" }));
      }
    } catch (deleteError) {
      setError(deleteError.message);
    } finally {
      setBusyBeneficiaryId(null);
    }
  };

  return (
    <section className={styles.page}>
      <h2>Transfer Money</h2>
      <div className={styles.pillRow}>
        <button type="button" onClick={() => setTransferMode("BENEFICIARY")} disabled={transferMode === "BENEFICIARY"}>
          Transfer via Saved Payee
        </button>
        <button type="button" onClick={() => setTransferMode("MANUAL")} disabled={transferMode === "MANUAL"}>
          Manual Account Transfer
        </button>
      </div>
      <form className={styles.form} onSubmit={onSubmit}>
        <select
          value={form.sourceAccountId}
          onChange={(event) => setForm((prev) => ({ ...prev, sourceAccountId: event.target.value }))}
          required
        >
          <option value="">Source Account</option>
          {accounts.map((account) => (
            <option key={account.id} value={account.id}>
              {account.id} - {account.accountNumber} ({account.sortCode || "00-00-00"})
            </option>
          ))}
        </select>
        {transferMode === "BENEFICIARY" ? (
          <select
            value={form.beneficiaryId}
            onChange={(event) => setForm((prev) => ({ ...prev, beneficiaryId: event.target.value }))}
            required
          >
            <option value="">Select Beneficiary</option>
            {beneficiaries.map((beneficiary) => (
              <option key={beneficiary.id} value={beneficiary.id}>
                {beneficiary.nickname} | A/C {displayBeneficiaryAccountNumber(beneficiary)} (
                {displayBeneficiarySortCode(beneficiary)}) | {beneficiary.external ? "EXTERNAL" : "INTERNAL"} |{" "}
                {beneficiary.status}
              </option>
            ))}
          </select>
        ) : (
          <>
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              placeholder="Destination Account Number"
              value={form.destinationAccountId}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, destinationAccountId: event.target.value.replace(/[^0-9]/g, "") }))
              }
              required
            />
            <p className={styles.muted}>Use an existing Vivek Bank account number.</p>
          </>
        )}
        <input
          type="number"
          placeholder="Amount"
          step="0.01"
          value={form.amount}
          onChange={(event) => setForm((prev) => ({ ...prev, amount: event.target.value }))}
          required
        />
        <button type="submit" disabled={loading || (transferMode === "BENEFICIARY" && beneficiaryCoolingActive)}>
          {loading ? "Transferring..." : "Transfer"}
        </button>
      </form>
      {transferMode === "BENEFICIARY" && selectedBeneficiary && (
        <div className={styles.card}>
          <h3 className={styles.miniTitle}>Selected Beneficiary Controls</h3>
          <p>
            <strong>Status:</strong> {selectedBeneficiary.status}
          </p>
          <p>
            <strong>Beneficiary Account:</strong> {displayBeneficiaryAccountNumber(selectedBeneficiary)} (
            {displayBeneficiarySortCode(selectedBeneficiary)})
          </p>
          <p>
            <strong>Rail:</strong> {selectedBeneficiary.external ? "External Bank Transfer" : "Vivek Bank Internal"}
          </p>
          <p>
            <strong>Activation Time:</strong> {formatDateTimeGB(selectedBeneficiary.activatedAt)}
          </p>
          <p>
            <strong>Daily Limit:</strong> {formatGBP(selectedBeneficiary.dailyLimit)}
          </p>
          <p>
            <strong>Used Today:</strong> {formatGBP(selectedBeneficiary.totalTransferredToday)}
          </p>
          {beneficiaryCoolingActive && <p className={styles.error}>Security cooling is active for this payee.</p>}
        </div>
      )}
      <article className={styles.card}>
        <h3 className={styles.miniTitle}>Add New Beneficiary</h3>
        <form className={styles.form} onSubmit={addBeneficiary}>
          <input
            placeholder="Nickname"
            value={beneficiaryForm.nickname}
            onChange={(event) => setBeneficiaryForm((prev) => ({ ...prev, nickname: event.target.value }))}
            required
          />
          <input
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            placeholder="Destination Account Number"
            value={beneficiaryForm.destinationAccountId}
            onChange={(event) =>
              setBeneficiaryForm((prev) => ({
                ...prev,
                destinationAccountId: event.target.value.replace(/[^0-9]/g, "")
              }))
            }
            required
          />
          <label className={styles.pill}>
            <input
              type="checkbox"
              checked={beneficiaryForm.external}
              onChange={(event) => setBeneficiaryForm((prev) => ({ ...prev, external: event.target.checked }))}
            />{" "}
            External payee (other bank)
          </label>
          <p className={styles.muted}>
            {beneficiaryForm.external
              ? "External payee enabled: any valid account number can be saved."
              : "Use an existing Vivek Bank account number."}
          </p>
          <input
            placeholder="Bank Name"
            value={beneficiaryForm.bankName}
            onChange={(event) => setBeneficiaryForm((prev) => ({ ...prev, bankName: event.target.value }))}
            required
          />
          <input
            placeholder="Sort Code (Optional)"
            value={beneficiaryForm.sortCode}
            onChange={(event) => setBeneficiaryForm((prev) => ({ ...prev, sortCode: event.target.value }))}
          />
          <input
            type="number"
            min="0.01"
            step="0.01"
            placeholder="Daily Transfer Limit (Optional)"
            value={beneficiaryForm.dailyLimit}
            onChange={(event) => setBeneficiaryForm((prev) => ({ ...prev, dailyLimit: event.target.value }))}
          />
          <button type="submit">Save Beneficiary</button>
        </form>
      </article>
      {beneficiaries.length > 0 && (
        <div className={styles.card}>
          <h3 className={styles.miniTitle}>Saved Beneficiaries</h3>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Nickname</th>
                <th>Destination Account</th>
                <th>Bank</th>
                <th>Sort Code</th>
                <th>Status</th>
                <th>Activation Time</th>
                <th>Daily Limit</th>
                <th>Used Today</th>
                <th>Added At</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {beneficiaries.map((beneficiary) => (
                <tr key={beneficiary.id}>
                  <td>{beneficiary.nickname}</td>
                  <td>{displayBeneficiaryAccountNumber(beneficiary)}</td>
                  <td>{beneficiary.bankName}</td>
                  <td>{displayBeneficiarySortCode(beneficiary)}</td>
                  <td>{beneficiary.status}</td>
                  <td>{formatDateTimeGB(beneficiary.activatedAt)}</td>
                  <td>{formatGBP(beneficiary.dailyLimit)}</td>
                  <td>{formatGBP(beneficiary.totalTransferredToday)}</td>
                  <td>{formatDateTimeGB(beneficiary.createdAt)}</td>
                  <td>
                    <div className={styles.pillRow}>
                      <button
                        type="button"
                        onClick={() => setForm((prev) => ({ ...prev, beneficiaryId: String(beneficiary.id) }))}
                      >
                        Use
                      </button>
                      <button
                        type="button"
                        disabled={busyBeneficiaryId === beneficiary.id}
                        onClick={() => removeBeneficiary(beneficiary.id)}
                      >
                        Remove
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {error && <p className={styles.error}>{error}</p>}
      {result && (
        <div className={styles.card}>
          <p>Transaction ID: {result.transactionId}</p>
          <p>Status: {result.status}</p>
          {result.sourceAccountNumber && (
            <p>
              Sent from: {result.sourceAccountNumber} ({result.sourceSortCode || "00-00-00"})
            </p>
          )}
          {result.destinationAccountNumber && (
            <p>
              Sent to: {result.destinationAccountNumber} ({result.destinationSortCode || "00-00-00"})
            </p>
          )}
          <p>Fraud Flagged: {String(result.fraudFlagged)}</p>
          {result.fraudExplanations.length > 0 && (
            <ul className={styles.list}>
              {result.fraudExplanations.map((explanation) => (
                <li key={explanation}>{explanation}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}

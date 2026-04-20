import { useOutletContext } from "react-router-dom";
import styles from "../styles/PublicPage.module.css";

export default function RatesPage() {
  const { lang } = useOutletContext();
  const table =
    lang === "hi"
      ? {
          headers: ["प्रोडक्ट", "संकेतक दर", "न्यूनतम/अधिकतम अवधि", "नोट्स"],
          rows: [
            ["सेविंग्स अकाउंट यील्ड", "3.50% वार्षिक", "ऑन डिमांड", "टियर आधारित संरचना"],
            ["पर्सनल लोन", "11.25% से", "12 - 60 महीने", "रिस्क और एलिजिबिलिटी आधारित"],
            ["कार लोन", "9.10% से", "12 - 84 महीने", "वाहन सेगमेंट आधारित"],
            ["बॉन्ड पोर्टफोलियो", "7.40% - 8.30%", "2 - 7 वर्ष", "मार्केट लिंक्ड"]
          ]
        }
      : {
          headers: ["Product", "Indicative Rate", "Min/Max Tenure", "Notes"],
          rows: [
            ["Savings Account Yield", "3.50% p.a.", "On demand", "Tier-based incremental structure"],
            ["Personal Loan", "11.25% onwards", "12 - 60 months", "Risk profile and eligibility based"],
            ["Car Loan", "9.10% onwards", "12 - 84 months", "Vehicle segment dependent"],
            ["Bond Portfolio (Indicative)", "7.40% - 8.30%", "2 - 7 years", "Market-linked and not guaranteed"]
          ]
        };

  return (
    <section className={styles.section}>
      <div className={styles.hero}>
        <h1>{lang === "hi" ? "रेट्स और प्रोडक्ट हाइलाइट्स" : "Rates and Product Highlights"}</h1>
        <p>{lang === "hi" ? "सेविंग्स, क्रेडिट और निवेश उत्पादों के लिए पारदर्शी संकेतक दरें।" : "Transparent indicative rates for savings, credit, and investment-linked products."}</p>
      </div>
      <div className={styles.rateTableWrap}>
        <table className={styles.rateTable}>
          <thead>
            <tr>
              <th>{table.headers[0]}</th>
              <th>{table.headers[1]}</th>
              <th>{table.headers[2]}</th>
              <th>{table.headers[3]}</th>
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row) => (
              <tr key={row[0]}>
                <td>{row[0]}</td>
                <td>{row[1]}</td>
                <td>{row[2]}</td>
                <td>{row[3]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

import { useOutletContext } from "react-router-dom";
import RevealOnScroll from "../components/RevealOnScroll";
import styles from "../styles/PublicPage.module.css";

export default function SecurityPage() {
  const { lang } = useOutletContext();

  return (
    <section className={styles.section}>
      <RevealOnScroll>
        <div className={styles.hero}>
        <h1>{lang === "hi" ? "सिक्योरिटी और ट्रस्ट सेंटर" : "Security and Trust Center"}</h1>
        <p>{lang === "hi" ? "आपके अकाउंट और ट्रांजैक्शन की सुरक्षा के लिए आर्किटेक्चर और प्रैक्टिस।" : "Security architecture and practices that protect your account and transaction activity."}</p>
      </div>
      </RevealOnScroll>
      <div className={styles.cardGrid}>
        <RevealOnScroll>
          <article className={styles.infoCard}>
            <h3>{lang === "hi" ? "पहचान सुरक्षा" : "Identity Security"}</h3>
            <p>{lang === "hi" ? "JWT आधारित सत्र, नियंत्रित लॉगआउट और scoped endpoint access।" : "JWT-based sessions with controlled logout and scoped endpoint access."}</p>
          </article>
        </RevealOnScroll>
        <RevealOnScroll delay={70}>
          <article className={styles.infoCard}>
            <h3>{lang === "hi" ? "ट्रांजैक्शन सुरक्षा" : "Transaction Safety"}</h3>
            <p>{lang === "hi" ? "सेफ ट्रांसफर के लिए account-level locking और async processing controls।" : "Account-level locking and async processing controls for safe transfer operations."}</p>
          </article>
        </RevealOnScroll>
        <RevealOnScroll delay={140}>
          <article className={styles.infoCard}>
            <h3>{lang === "hi" ? "रिस्क मॉनिटरिंग" : "Risk Monitoring"}</h3>
            <p>{lang === "hi" ? "Pluggable fraud rules और AI explanations से suspicious activity visibility।" : "Pluggable fraud rules and AI explanations for suspicious transaction visibility."}</p>
          </article>
        </RevealOnScroll>
      </div>
    </section>
  );
}

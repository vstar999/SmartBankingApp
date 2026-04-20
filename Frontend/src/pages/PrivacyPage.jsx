import { useOutletContext } from "react-router-dom";
import RevealOnScroll from "../components/RevealOnScroll";
import styles from "../styles/PublicPage.module.css";

export default function PrivacyPage() {
  const { lang } = useOutletContext();

  return (
    <section className={styles.section}>
      <RevealOnScroll>
        <div className={styles.hero}>
        <h1>{lang === "hi" ? "प्राइवेसी पॉलिसी" : "Privacy Policy"}</h1>
        <p>{lang === "hi" ? "Vivek Bank ग्राहक डेटा को कैसे एकत्र, प्रोसेस, स्टोर और सुरक्षित रखता है।" : "How Vivek Bank collects, processes, stores, and protects customer data."}</p>
      </div>
      </RevealOnScroll>
      <div className={styles.cardGrid}>
        <RevealOnScroll>
          <article className={styles.infoCard}>
            <h3>{lang === "hi" ? "डेटा संग्रह" : "Data Collection"}</h3>
            <p>{lang === "hi" ? "हम केवल वही जानकारी एकत्र करते हैं जो सेवा, अनुपालन और सुरक्षा के लिए आवश्यक है।" : "We collect only the information needed for account servicing, compliance, and security monitoring."}</p>
          </article>
        </RevealOnScroll>
        <RevealOnScroll delay={70}>
          <article className={styles.infoCard}>
            <h3>{lang === "hi" ? "उपयोग" : "Usage"}</h3>
            <p>{lang === "hi" ? "डेटा का उपयोग ट्रांजैक्शन, रिस्क चेक, संचार और सेवा सुधार के लिए किया जाता है।" : "Data is used for transaction processing, risk checks, communication, and product quality improvements."}</p>
          </article>
        </RevealOnScroll>
        <RevealOnScroll delay={140}>
          <article className={styles.infoCard}>
            <h3>{lang === "hi" ? "सुरक्षा" : "Protection"}</h3>
            <p>{lang === "hi" ? "एन्क्रिप्शन, एक्सेस कंट्रोल और लॉगिंग से अनाधिकृत पहुंच जोखिम कम किया जाता है।" : "Encryption, access controls, and logging controls are used to reduce unauthorized access risk."}</p>
          </article>
        </RevealOnScroll>
      </div>
    </section>
  );
}

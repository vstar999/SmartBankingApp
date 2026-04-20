import { useOutletContext } from "react-router-dom";
import RevealOnScroll from "../components/RevealOnScroll";
import styles from "../styles/PublicPage.module.css";

export default function TermsPage() {
  const { lang } = useOutletContext();

  return (
    <section className={styles.section}>
      <RevealOnScroll>
        <div className={styles.hero}>
        <h1>{lang === "hi" ? "उपयोग की शर्तें" : "Terms of Use"}</h1>
        <p>{lang === "hi" ? "Vivek Bank डिजिटल चैनल और वित्तीय उत्पादों के उपयोग की मुख्य शर्तें।" : "Key conditions for using Vivek Bank digital channels and financial products."}</p>
      </div>
      </RevealOnScroll>
      <div className={styles.timeline}>
        <article className={styles.timelineItem}>
          <strong>{lang === "hi" ? "अकाउंट जिम्मेदारी" : "Account Responsibility"}</strong>
          <p>{lang === "hi" ? "ग्राहकों को क्रेडेंशियल सुरक्षित रखने और संदिग्ध गतिविधि तुरंत रिपोर्ट करनी होगी।" : "Customers must keep credentials confidential and report suspicious activity immediately."}</p>
        </article>
        <article className={styles.timelineItem}>
          <strong>{lang === "hi" ? "उचित उपयोग" : "Fair Usage"}</strong>
          <p>{lang === "hi" ? "डिजिटल उत्पादों का उपयोग कानूनी और नीति सीमाओं में होना चाहिए।" : "Digital products must be used within legal and policy boundaries."}</p>
        </article>
        <article className={styles.timelineItem}>
          <strong>{lang === "hi" ? "सेवा अपडेट" : "Service Updates"}</strong>
          <p>{lang === "hi" ? "रेट्स और फीचर्स नियामकीय और प्रोडक्ट नीति के अनुसार बदल सकते हैं।" : "Rates and features may change with notice as per regulatory and product policies."}</p>
        </article>
      </div>
    </section>
  );
}

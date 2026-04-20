import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import styles from "../styles/PublicPage.module.css";

const faqs = [
  {
    id: "f1",
    question: "How secure is Vivek Bank digital banking?",
    answer: "We use JWT security, OAuth sign-in support, fraud monitoring, and auditable transaction events."
  },
  {
    id: "f2",
    question: "Can I open and manage accounts online?",
    answer: "Yes, account creation and account operations are available inside the authenticated workspace."
  },
  {
    id: "f3",
    question: "Do you support investments and loan offers?",
    answer: "Yes, investments, portfolio tracking, savings goals, and loan offer visibility are available."
  },
  {
    id: "f4",
    question: "Is support available 24x7?",
    answer: "Core assistance channels are available throughout the day with priority response for critical issues."
  }
];

export default function FaqPage() {
  const { lang } = useOutletContext();
  const localizedFaqs =
    lang === "hi"
      ? [
          {
            id: "f1",
            question: "Vivek Bank की डिजिटल बैंकिंग कितनी सुरक्षित है?",
            answer: "JWT, OAuth, फ्रॉड मॉनिटरिंग और ऑडिट इवेंट्स के साथ सुरक्षा लागू है।"
          },
          {
            id: "f2",
            question: "क्या मैं ऑनलाइन अकाउंट खोलकर मैनेज कर सकता हूँ?",
            answer: "हाँ, authenticated workspace में अकाउंट बनाना और संचालन संभव है।"
          },
          {
            id: "f3",
            question: "क्या निवेश और लोन ऑफर्स उपलब्ध हैं?",
            answer: "हाँ, निवेश, पोर्टफोलियो, गोल्स और लोन ऑफर्स प्लेटफ़ॉर्म में उपलब्ध हैं।"
          },
          {
            id: "f4",
            question: "क्या सपोर्ट 24x7 उपलब्ध है?",
            answer: "मुख्य सहायता चैनल पूरे दिन उपलब्ध रहते हैं, क्रिटिकल मामलों को प्राथमिकता मिलती है।"
          }
        ]
      : faqs;
  const [open, setOpen] = useState("f1");

  return (
    <section className={styles.section}>
      <div className={styles.hero}>
        <h1>{lang === "hi" ? "अक्सर पूछे जाने वाले सवाल" : "Frequently Asked Questions"}</h1>
        <p>{lang === "hi" ? "Vivek Bank में जुड़ने से पहले और बाद में ग्राहकों के आम सवाल।" : "Everything customers usually ask before and after onboarding with Vivek Bank."}</p>
      </div>
      <div className={styles.faqList}>
        {localizedFaqs.map((faq) => (
          <div key={faq.id} className={styles.faqItem}>
            <button type="button" className={styles.faqQuestion} onClick={() => setOpen((prev) => (prev === faq.id ? "" : faq.id))}>
              {faq.question}
            </button>
            {open === faq.id && <div className={styles.faqAnswer}>{faq.answer}</div>}
          </div>
        ))}
      </div>
    </section>
  );
}

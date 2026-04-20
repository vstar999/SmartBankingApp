import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import styles from "../styles/PublicPage.module.css";

const faqs = [
  {
    id: "faq1",
    question: "How quickly are transfer issues resolved?",
    answer: "Most transfer tickets are resolved within 2 business hours with proactive status updates."
  },
  {
    id: "faq2",
    question: "Can I get support for card fraud blocks?",
    answer: "Yes, card risk support is available 24x7 with immediate incident response workflows."
  },
  {
    id: "faq3",
    question: "Do you support relationship manager callbacks?",
    answer: "Premium and business customers can request scheduled callbacks from relationship teams."
  }
];

export default function ContactPage() {
  const { lang } = useOutletContext();
  const localizedFaqs =
    lang === "hi"
      ? [
          {
            id: "faq1",
            question: "ट्रांसफर संबंधित समस्या कितनी जल्दी सुलझती है?",
            answer: "अधिकांश ट्रांजैक्शन टिकट 2 कार्य घंटों में हल किए जाते हैं।"
          },
          {
            id: "faq2",
            question: "कार्ड फ्रॉड ब्लॉक सपोर्ट मिलता है क्या?",
            answer: "हाँ, 24x7 कार्ड जोखिम सपोर्ट और तत्काल प्रतिक्रिया उपलब्ध है।"
          },
          {
            id: "faq3",
            question: "रिलेशनशिप मैनेजर callback संभव है क्या?",
            answer: "प्रीमियम और बिज़नेस ग्राहकों के लिए callback scheduling उपलब्ध है।"
          }
        ]
      : faqs;
  const [openFaq, setOpenFaq] = useState(localizedFaqs[0].id);

  return (
    <section className={styles.section}>
      <div className={styles.hero}>
        <h1>{lang === "hi" ? "संपर्क, सपोर्ट और रिलेशनशिप सहायता" : "Contact, support, and relationship help"}</h1>
        <p>{lang === "hi" ? "ऑनबोर्डिंग, ट्रांसफर, कार्ड, सिक्योरिटी, निवेश या क्रेडिट में मदद चाहिए? हमारी टीम आपके लिए उपलब्ध है।" : "Need help with onboarding, transfers, cards, security, investments, or credit products? Our service teams are available across digital and assisted channels."}</p>
      </div>
      <div className={styles.cardGrid}>
        <article className={styles.infoCard}>
          <h3>{lang === "hi" ? "फोन सपोर्ट" : "Phone Support"}</h3>
          <p>+91 1800-123-4545</p>
          <p>{lang === "hi" ? "24x7 प्राथमिक ग्राहक सहायता" : "24x7 priority customer support"}</p>
        </article>
        <article className={styles.infoCard}>
          <h3>Email</h3>
          <p>support@vivekbank.com</p>
          <p>{lang === "hi" ? "प्रतिक्रिया समय: 2 कार्य घंटों में" : "Response window: within 2 business hours"}</p>
        </article>
        <article className={styles.infoCard}>
          <h3>{lang === "hi" ? "ब्रांच अनुभव" : "Branch Experience"}</h3>
          <p>{lang === "hi" ? "मुख्य शहरों में डिजिटल रिलेशनशिप डेस्क उपलब्ध।" : "Digital relationship desks available in major cities."}</p>
        </article>
      </div>
      <div className={styles.splitSection}>
        <article className={styles.infoCard}>
          <h3>{lang === "hi" ? "सेवा SLA" : "Service SLAs"}</h3>
          <div className={styles.timeline}>
            <div className={styles.timelineItem}>
              <strong>{lang === "hi" ? "क्रिटिकल इश्यू" : "Critical issue"}</strong>
              <p>{lang === "hi" ? "तुरंत acknowledgment और priority routing." : "Immediate acknowledgment and priority routing."}</p>
            </div>
            <div className={styles.timelineItem}>
              <strong>{lang === "hi" ? "ट्रांजैक्शन इश्यू" : "Transaction issue"}</strong>
              <p>{lang === "hi" ? "2 कार्य घंटों के भीतर समाधान लक्ष्य।" : "Resolution target within 2 business hours."}</p>
            </div>
            <div className={styles.timelineItem}>
              <strong>{lang === "hi" ? "सामान्य प्रश्न" : "General query"}</strong>
              <p>{lang === "hi" ? "4 कार्य घंटों के भीतर प्रतिक्रिया।" : "Response within 4 business hours."}</p>
            </div>
          </div>
        </article>
        <article className={styles.infoCard}>
          <h3>{lang === "hi" ? "अक्सर पूछे जाने वाले सवाल" : "Frequently Asked Questions"}</h3>
          <div className={styles.faqList}>
            {localizedFaqs.map((faq) => (
              <div key={faq.id} className={styles.faqItem}>
                <button
                  type="button"
                  className={styles.faqQuestion}
                  onClick={() => setOpenFaq((prev) => (prev === faq.id ? "" : faq.id))}
                >
                  {faq.question}
                </button>
                {openFaq === faq.id && <div className={styles.faqAnswer}>{faq.answer}</div>}
              </div>
            ))}
          </div>
        </article>
      </div>
    </section>
  );
}

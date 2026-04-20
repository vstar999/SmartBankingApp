import { useOutletContext } from "react-router-dom";
import RevealOnScroll from "../components/RevealOnScroll";
import styles from "../styles/PublicPage.module.css";

export default function NewsroomPage() {
  const { lang } = useOutletContext();
  const news =
    lang === "hi"
      ? [
          {
            title: "Vivek Bank ने प्रीमियम डिजिटल कार्ड्स लॉन्च किए",
            date: "Apr 2026",
            summary: "नए वर्चुअल कार्ड अनुभव बेहतर खर्च नियंत्रण और सुरक्षा के साथ जारी किए गए।"
          },
          {
            title: "यूनिफाइड गोल्स और निवेश डैशबोर्ड जारी",
            date: "Mar 2026",
            summary: "ग्राहक अब सेविंग्स गोल्स और निवेश को एक ही डैशबोर्ड में ट्रैक कर सकते हैं।"
          },
          {
            title: "फ्रॉड अलर्ट्स में AI संदर्भ उपलब्ध",
            date: "Feb 2026",
            summary: "फ्लैग्ड ट्रांजैक्शन के साथ अब AI आधारित संक्षिप्त जोखिम संदर्भ दिखाया जाता है।"
          }
        ]
      : [
          {
            title: "Vivek Bank launches premium digital cards",
            date: "Apr 2026",
            summary: "New virtual card experiences with spending controls and enhanced customer security were launched."
          },
          {
            title: "Unified goals and investments dashboard released",
            date: "Mar 2026",
            summary: "Customers can now track savings goals and investment positions from a single workspace."
          },
          {
            title: "AI fraud explanations now available in transaction alerts",
            date: "Feb 2026",
            summary: "Flagged transactions include one-line AI-generated risk context for faster customer understanding."
          }
        ];

  return (
    <section className={styles.section}>
      <RevealOnScroll>
        <div className={styles.hero}>
        <h1>{lang === "hi" ? "न्यूज़रूम" : "Newsroom"}</h1>
        <p>{lang === "hi" ? "Vivek Bank के ताज़ा अपडेट, प्रोडक्ट रिलीज़ और घोषणाएं।" : "Latest updates, product releases, and digital banking announcements from Vivek Bank."}</p>
      </div>
      </RevealOnScroll>
      <div className={styles.cardGrid}>
        {news.map((item, index) => (
          <RevealOnScroll key={item.title} delay={index * 80}>
            <article className={styles.infoCard}>
            <span className={styles.newsDate}>{item.date}</span>
            <h3>{item.title}</h3>
            <p>{item.summary}</p>
          </article>
          </RevealOnScroll>
        ))}
      </div>
    </section>
  );
}

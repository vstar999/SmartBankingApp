import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import RevealOnScroll from "../components/RevealOnScroll";
import styles from "../styles/PublicPage.module.css";

export default function ServicesPage() {
  const { lang } = useOutletContext();
  const serviceTabs =
    lang === "hi"
      ? [
          {
            id: "banking",
            label: "डेली बैंकिंग",
            icon: "🏦",
            title: "रोज़मर्रा लेनदेन को आसान बनाने वाली सेवाएं",
            points: ["सेविंग्स और करंट अकाउंट", "इंस्टेंट ट्रांसफर और स्टेटमेंट एक्सपोर्ट", "फास्ट डिपॉजिट और विदड्रॉअल", "फ्रॉड-स्मार्ट ट्रांजैक्शन मॉनिटरिंग"]
          },
          {
            id: "cards",
            label: "कार्ड्स और पेमेंट",
            icon: "💳",
            title: "बेहतर खर्च नियंत्रण और बिल अनुभव",
            points: ["वर्चुअल कार्ड जारी करना", "कार्ड लिमिट और विज़िबिलिटी", "बिल पेमेंट वर्कफ्लो", "पेमेंट हिस्ट्री और स्टेटस ट्रैकिंग"]
          },
          {
            id: "wealth",
            label: "वेल्थ और गोल्स",
            icon: "📈",
            title: "लंबी अवधि वित्तीय विकास क्षमताएं",
            points: ["निवेश पोर्टफोलियो ट्रैकिंग", "गोल क्रिएशन और कंट्रीब्यूशन", "प्रोग्रेस विज़ुअलाइजेशन", "रिस्क-अवेयर इनसाइट्स"]
          },
          {
            id: "credit",
            label: "लोन और क्रेडिट",
            icon: "🛡️",
            title: "पारदर्शी क्रेडिट और एलिजिबिलिटी यात्रा",
            points: ["प्री-क्वालिफाइड लोन ऑफर्स", "रेट और टेन्योर विज़िबिलिटी", "प्रोडक्ट तुलना", "डिजिटल आवेदन यात्रा"]
          }
        ]
      : [
          {
            id: "banking",
            label: "Everyday Banking",
            icon: "🏦",
            title: "Daily transactions made effortless",
            points: [
              "Savings and current accounts",
              "Instant transfers and statement exports",
              "Quick deposit and withdrawal actions",
              "Fraud-aware transaction monitoring"
            ]
          },
          {
            id: "cards",
            label: "Cards and Payments",
            icon: "💳",
            title: "Smart spend controls and bill experiences",
            points: ["Virtual card issuance", "Card visibility and limits", "Bill payment workflows", "Payment history and status tracking"]
          },
          {
            id: "wealth",
            label: "Wealth and Goals",
            icon: "📈",
            title: "Growth-centric personal finance capabilities",
            points: ["Investment portfolio tracking", "Goal creation and contributions", "Progress visualization", "Risk-aware insights support"]
          },
          {
            id: "credit",
            label: "Loans and Credit",
            icon: "🛡️",
            title: "Transparent credit and eligibility journeys",
            points: ["Pre-qualified loan offers", "Rate and tenure visibility", "Product comparisons", "Digital-first application journey"]
          }
        ];
  const [activeTab, setActiveTab] = useState(serviceTabs[0].id);
  const selectedTab = serviceTabs.find((tab) => tab.id === activeTab) || serviceTabs[0];

  return (
    <section className={styles.section}>
      <RevealOnScroll>
        <div className={styles.hero}>
        <h1>{lang === "hi" ? "आधुनिक बैंकिंग के लिए प्रीमियम सेवाएं" : "Premium service stack for modern banking"}</h1>
        <p>{lang === "hi" ? "रोज़मर्रा लेनदेन, सुरक्षित ट्रांजैक्शन और लंबी अवधि विकास के लिए एकीकृत सर्विस कैटलॉग।" : "Explore a unified catalog of services designed for daily money movement, protected transactions, and long-term growth."}</p>
      </div>
      </RevealOnScroll>
      <div className={styles.tabRow}>
        {serviceTabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`${styles.tabButton} ${activeTab === tab.id ? styles.tabActive : ""}`}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>
      <RevealOnScroll>
        <section className={styles.featurePanel}>
        <h3>{selectedTab.title}</h3>
        <div className={styles.serviceList}>
          {selectedTab.points.map((point) => (
            <div key={point} className={`${styles.serviceItem} ${styles.serviceGradient}`}>
              {point}
            </div>
          ))}
        </div>
      </section>
      </RevealOnScroll>
      <div className={styles.cardGrid}>
        <RevealOnScroll delay={40}>
          <article className={styles.infoCard}>
            <h3>{lang === "hi" ? "पर्सनल बैंकिंग" : "Personal Banking"}</h3>
            <p>
              {lang === "hi"
                ? "सैलरी ग्राहकों, परिवारों और नए डिजिटल उपयोगकर्ताओं के लिए।"
                : "Built for salary customers, families, and first-time digital banking users."}
            </p>
          </article>
        </RevealOnScroll>
        <RevealOnScroll delay={90}>
          <article className={styles.infoCard}>
            <h3>{lang === "hi" ? "प्रीमियम बैंकिंग" : "Premium Banking"}</h3>
            <p>
              {lang === "hi"
                ? "हाई-वैल्यू ट्रांजैक्शन, कार्ड्स और वेल्थ अनुभव के लिए।"
                : "Focused modules for high-value transactions, cards, and wealth experiences."}
            </p>
          </article>
        </RevealOnScroll>
        <RevealOnScroll delay={140}>
          <article className={styles.infoCard}>
            <h3>{lang === "hi" ? "ग्रोथ बैंकिंग" : "Growth Banking"}</h3>
            <p>
              {lang === "hi"
                ? "प्रोफेशनल्स और बिज़नेस के लिए क्रेडिट व कैश-फ्लो टूलिंग।"
                : "Credit and cash-flow tooling for professionals, founders, and scaling businesses."}
            </p>
          </article>
        </RevealOnScroll>
      </div>
    </section>
  );
}

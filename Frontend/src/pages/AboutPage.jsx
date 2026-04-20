import { useOutletContext } from "react-router-dom";
import RevealOnScroll from "../components/RevealOnScroll";
import styles from "../styles/PublicPage.module.css";

export default function AboutPage() {
  const { lang } = useOutletContext();
  const copy =
    lang === "hi"
      ? {
          title: "महत्वाकांक्षी ग्राहकों के लिए बना आधुनिक बैंक",
          subtitle: "Vivek Bank एक टेक-लीड वित्तीय प्लेटफ़ॉर्म है जो भरोसा, गति और ग्राहक परिणामों पर केंद्रित है।",
          metric2: "कोर ट्रस्ट पिलर",
          metric3: "क्लाउड-नेटिव आर्किटेक्चर",
          vision: "विजन",
          visionBody: "प्रीमियम डिजिटल बैंकिंग को सरल, पारदर्शी और सभी के लिए सुलभ बनाना।",
          mission: "मिशन",
          missionBody: "एक सुरक्षित बैंकिंग इकोसिस्टम बनाना जहां लेनदेन और वेल्थ ग्रोथ साथ चलें।",
          s1: "Security by Design",
          s1b: "JWT auth, OAuth sign-in, rule-based fraud detection, और audit integrity.",
          s2: "Product Innovation",
          s2b: "Cards, bill payments, investments, goals, और credit offers का unified अनुभव।",
          s3: "Customer Experience",
          s3b: "स्पष्ट UI, तेज नेविगेशन और actionable financial journeys.",
          t1: "Foundation",
          t1b: "डिजिटल बैंकिंग APIs और सुरक्षित पहचान नियंत्रण के साथ शुरुआत।",
          t2: "Expansion",
          t2b: "Cards, payments, investments, और lending modules को एकीकृत किया गया।",
          t3: "Intelligence Layer",
          t3b: "AI आधारित fraud context और proactive risk visibility।"
        }
      : {
          title: "A modern bank built for ambitious customers",
          subtitle: "Vivek Bank is a technology-led financial platform focused on trust, speed, and customer outcomes.",
          metric2: "Core trust pillars",
          metric3: "Cloud-native architecture",
          vision: "Vision",
          visionBody: "Make premium digital banking simple, transparent, and accessible to every customer segment.",
          mission: "Mission",
          missionBody: "Create a secure banking ecosystem where money movement and wealth growth happen in one experience.",
          s1: "Security by Design",
          s1b: "JWT auth, OAuth sign-in, rule-based fraud detection, and event-driven audit integrity.",
          s2: "Product Innovation",
          s2b: "Integrated modules for cards, bill payments, investments, goals, and credit offers.",
          s3: "Customer Experience",
          s3b: "High-clarity UI, fast navigation, and actionable financial journeys at every step.",
          t1: "Foundation",
          t1b: "Digital banking APIs and account stack launched with secure identity controls.",
          t2: "Expansion",
          t2b: "Cards, payments, investments, and lending modules integrated into one experience.",
          t3: "Intelligence Layer",
          t3b: "AI-assisted fraud explanations and proactive risk visibility for customer confidence."
        };

  return (
    <section className={styles.section}>
      <RevealOnScroll>
        <div className={styles.hero}>
        <h1>{copy.title}</h1>
        <p>{copy.subtitle}</p>
        <div className={styles.metricStrip}>
          <article className={styles.metric}>
            <div className={styles.metricValue}>4</div>
            <div className={styles.metricLabel}>{copy.metric2}</div>
          </article>
          <article className={styles.metric}>
            <div className={styles.metricValue}>100%</div>
            <div className={styles.metricLabel}>{copy.metric3}</div>
          </article>
        </div>
      </div>
      </RevealOnScroll>
      <div className={styles.splitSection}>
        <RevealOnScroll>
          <article className={styles.infoCard}>
            <h3>{copy.vision}</h3>
            <p>{copy.visionBody}</p>
          </article>
        </RevealOnScroll>
        <RevealOnScroll delay={60}>
          <article className={styles.infoCard}>
            <h3>{copy.mission}</h3>
            <p>{copy.missionBody}</p>
          </article>
        </RevealOnScroll>
      </div>
      <div className={styles.cardGrid}>
        <RevealOnScroll>
          <article className={styles.infoCard}>
            <h3>{copy.s1}</h3>
            <p>{copy.s1b}</p>
          </article>
        </RevealOnScroll>
        <RevealOnScroll delay={70}>
          <article className={styles.infoCard}>
            <h3>{copy.s2}</h3>
            <p>{copy.s2b}</p>
          </article>
        </RevealOnScroll>
        <RevealOnScroll delay={120}>
          <article className={styles.infoCard}>
            <h3>{copy.s3}</h3>
            <p>{copy.s3b}</p>
          </article>
        </RevealOnScroll>
      </div>
      <div className={styles.timeline}>
        <article className={styles.timelineItem}>
          <strong>{copy.t1}</strong>
          <p>{copy.t1b}</p>
        </article>
        <article className={styles.timelineItem}>
          <strong>{copy.t2}</strong>
          <p>{copy.t2b}</p>
        </article>
        <article className={styles.timelineItem}>
          <strong>{copy.t3}</strong>
          <p>{copy.t3b}</p>
        </article>
      </div>
    </section>
  );
}

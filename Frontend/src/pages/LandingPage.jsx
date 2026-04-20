import { useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import RevealOnScroll from "../components/RevealOnScroll";
import styles from "../styles/PublicPage.module.css";

export default function LandingPage() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [monthlyAmount, setMonthlyAmount] = useState(10000);
  const [years, setYears] = useState(10);
  const [returnRate, setReturnRate] = useState(12);
  const { lang } = useOutletContext();
  const copy = {
    en: {
      title: "Banking that feels premium, fast, and effortless",
      intro: "Welcome to Vivek Bank, your digital-first partner for daily banking and long-term wealth growth.",
      subtitle: "Accounts, cards, transfers, bill payments, investments, and credit experiences in one secure workspace.",
      body: "Vivek Bank combines secure authentication, real-time money movement, AI-assisted fraud explanations, and portfolio tracking with a modern experience inspired by global banking standards.",
      start: "Start Banking",
      explore: "Explore Services",
      stories: "Customer Stories",
      cards: [
        ["Everyday Banking", "Accounts, deposits, withdrawals, beneficiary transfers, and statement exports."],
        ["Cards and Rewards", "Instant virtual cards, card controls, and premium limits for lifestyle spending."],
        ["Bill Payments", "Pay utility and subscription bills with one-tap workflows and due date tracking."],
        ["Savings Goals", "Create smart goals, track progress bars, and build financial resilience."],
        ["Security and Trust", "JWT security, risk rules, fraud alerting, and asynchronous audit logging."],
        ["Investments", "Buy mutual funds, stocks, bonds, and ETFs with portfolio level growth visibility."],
        ["Loans and Credit", "Pre-qualified loan offers with transparent rates and instant digital experience."]
      ],
      confidenceTitle: "Built for confidence",
      confidenceBody: "Layered security posture with JWT auth, Google OAuth option, transaction locking, fraud rules, and audit event streams.",
      outcomesTitle: "Designed for outcomes",
      outcomesBody: "Move from account opening to payments, savings goals, and investing without switching platforms or compromising speed.",
      metrics: ["Always-on digital access", "Platform reliability", "Unified financial modules", "Fraud explanation engine"]
    },
    hi: {
      title: "प्रीमियम, तेज और भरोसेमंद बैंकिंग अनुभव",
      intro: "Vivek Bank आपके रोज़मर्रा बैंकिंग और लंबी अवधि वित्तीय वृद्धि का डिजिटल पार्टनर है।",
      subtitle: "एक ही सुरक्षित प्लेटफ़ॉर्म में अकाउंट्स, कार्ड्स, ट्रांसफर, बिल पेमेंट, निवेश और क्रेडिट अनुभव।",
      body: "Vivek Bank सुरक्षित ऑथेंटिकेशन, रियल-टाइम ट्रांजैक्शन, AI आधारित फ्रॉड एक्सप्लेनेशन और पोर्टफोलियो ट्रैकिंग को आधुनिक अनुभव में जोड़ता है।",
      start: "बैंकिंग शुरू करें",
      explore: "सेवाएं देखें",
      stories: "ग्राहक अनुभव",
      cards: [
        ["डेली बैंकिंग", "अकाउंट, डिपॉजिट, विदड्रॉअल, बेनिफिशियरी ट्रांसफर और स्टेटमेंट एक्सपोर्ट।"],
        ["कार्ड्स और रिवॉर्ड्स", "इंस्टेंट वर्चुअल कार्ड्स, कार्ड कंट्रोल और प्रीमियम लिमिट।"],
        ["बिल पेमेंट", "यूटिलिटी और सब्सक्रिप्शन बिल्स का वन-टैप भुगतान।"],
        ["सेविंग्स गोल्स", "स्मार्ट गोल बनाएं, प्रोग्रेस ट्रैक करें और वित्तीय अनुशासन बढ़ाएं।"],
        ["सिक्योरिटी और ट्रस्ट", "JWT सुरक्षा, फ्रॉड नियम और ऑडिट लॉग आधारित ट्रस्ट।"],
        ["निवेश", "म्यूचुअल फंड, स्टॉक्स, बॉन्ड्स और ETFs ट्रैक करें।"],
        ["लोन और क्रेडिट", "प्री-क्वालिफाइड लोन ऑफर्स और पारदर्शी रेट्स।"]
      ],
      confidenceTitle: "बेहतर भरोसे के लिए बनाया गया",
      confidenceBody: "JWT, Google OAuth, ट्रांजैक्शन लॉकिंग, फ्रॉड नियम और ऑडिट इवेंट्स के साथ मजबूत सुरक्षा।",
      outcomesTitle: "बेहतर परिणाम के लिए डिज़ाइन",
      outcomesBody: "अकाउंट ओपनिंग से लेकर पेमेंट, गोल्स और निवेश तक सब कुछ एक ही प्लेटफ़ॉर्म में।",
      metrics: ["24x7 डिजिटल एक्सेस", "प्लेटफ़ॉर्म स्थिरता", "एकीकृत वित्तीय मॉड्यूल", "AI फ्रॉड संदर्भ"]
    }
  }[lang];
  const monthlyRate = returnRate / 100 / 12;
  const totalMonths = years * 12;
  const projectedValue =
    monthlyRate === 0
      ? monthlyAmount * totalMonths
      : monthlyAmount * ((Math.pow(1 + monthlyRate, totalMonths) - 1) / monthlyRate) * (1 + monthlyRate);
  const testimonials =
    lang === "hi"
      ? [
          {
            name: "Ritika Sharma",
            role: "प्रीमियम बैंकिंग ग्राहक",
            quote: "कार्ड्स, ट्रांसफर और वेल्थ डैशबोर्ड बहुत स्मूद और प्रीमियम लगता है।"
          },
          {
            name: "Aditya Mehra",
            role: "बिज़नेस अकाउंट होल्डर",
            quote: "तेज़ पेमेंट्स और क्रेडिट विज़िबिलिटी से रोज़मर्रा ऑपरेशन आसान हो गए।"
          },
          {
            name: "Neha Verma",
            role: "डिजिटल निवेशक",
            quote: "सेविंग्स गोल्स और निवेश एक ही जगह मैनेज करना अब बहुत आसान है।"
          }
        ]
      : [
          {
            name: "Ritika Sharma",
            role: "Premium Banking Customer",
            quote: "The cards, transfers, and wealth dashboard feel seamless and genuinely premium."
          },
          {
            name: "Aditya Mehra",
            role: "Business Account Holder",
            quote: "Fast payments and transparent credit visibility made daily operations far easier."
          },
          {
            name: "Neha Verma",
            role: "Digital-First Investor",
            quote: "I can manage savings goals and investment positions in one place without friction."
          }
        ];

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % testimonials.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className={styles.section}>
      <RevealOnScroll>
        <div className={`${styles.hero} ${styles.heroCinematic}`}>
        <div className={styles.heroGlow} />
        <h1>{copy.title}</h1>
        <p>{copy.intro}</p>
        <h3>{copy.subtitle}</h3>
        <p>{copy.body}</p>
        <div className={styles.heroActions}>
          <Link to="/login" className={styles.heroPrimary}>
            {copy.start}
          </Link>
          <Link to="/services">{copy.explore}</Link>
        </div>
        <div className={styles.metricStrip}>
          <article className={styles.metric}>
            <div className={styles.metricValue}>24x7</div>
            <div className={styles.metricLabel}>{copy.metrics[0]}</div>
          </article>
          <article className={styles.metric}>
            <div className={styles.metricValue}>99.95%</div>
            <div className={styles.metricLabel}>{copy.metrics[1]}</div>
          </article>
          <article className={styles.metric}>
            <div className={styles.metricValue}>8+</div>
            <div className={styles.metricLabel}>{copy.metrics[2]}</div>
          </article>
          <article className={styles.metric}>
            <div className={styles.metricValue}>AI</div>
            <div className={styles.metricLabel}>{copy.metrics[3]}</div>
          </article>
        </div>
        </div>
      </RevealOnScroll>
      <div className={styles.cardGrid}>
        {copy.cards.map((card, index) => (
          <RevealOnScroll key={card[0]} delay={index * 70}>
            <article className={styles.infoCard}>
            <h3>{card[0]}</h3>
            <p>{card[1]}</p>
          </article>
          </RevealOnScroll>
        ))}
      </div>
      <RevealOnScroll>
        <div className={styles.splitSection}>
          <article className={styles.infoCard}>
          <h3>{copy.confidenceTitle}</h3>
          <p>{copy.confidenceBody}</p>
        </article>
        <article className={styles.infoCard}>
          <h3>{copy.outcomesTitle}</h3>
          <p>{copy.outcomesBody}</p>
        </article>
        </div>
      </RevealOnScroll>
      <RevealOnScroll>
        <section className={styles.testimonialWrap}>
        <h2>{copy.stories}</h2>
        <article className={styles.testimonialCard}>
          <p className={styles.testimonialQuote}>"{testimonials[activeSlide].quote}"</p>
          <p className={styles.testimonialName}>{testimonials[activeSlide].name}</p>
          <p className={styles.testimonialRole}>{testimonials[activeSlide].role}</p>
        </article>
        <div className={styles.carouselDots}>
          {testimonials.map((_, index) => (
            <button
              key={`dot-${index}`}
              type="button"
              onClick={() => setActiveSlide(index)}
              className={`${styles.dot} ${activeSlide === index ? styles.dotActive : ""}`}
            />
          ))}
        </div>
      </section>
      </RevealOnScroll>
      <RevealOnScroll>
        <section className={styles.plannerCard}>
          <h2>{lang === "hi" ? "इंटरैक्टिव निवेश योजनाकार" : "Interactive Investment Planner"}</h2>
          <p>
            {lang === "hi"
              ? "मंथली निवेश, रिटर्न और अवधि बदलें और तुरंत संभावित फ्यूचर वैल्यू देखें।"
              : "Adjust monthly investment, expected return, and timeline to view projected future value instantly."}
          </p>
          <div className={styles.plannerGrid}>
            <label>
              {lang === "hi" ? "मंथली निवेश (£)" : "Monthly Investment (£)"}
              <input
                type="range"
                min="1000"
                max="100000"
                step="500"
                value={monthlyAmount}
                onChange={(event) => setMonthlyAmount(Number(event.target.value))}
              />
              <strong>£{monthlyAmount.toLocaleString("en-GB")}</strong>
            </label>
            <label>
              {lang === "hi" ? "अवधि (साल)" : "Duration (Years)"}
              <input type="range" min="1" max="30" step="1" value={years} onChange={(event) => setYears(Number(event.target.value))} />
              <strong>{years}</strong>
            </label>
            <label>
              {lang === "hi" ? "अपेक्षित रिटर्न (%)" : "Expected Return (%)"}
              <input
                type="range"
                min="1"
                max="20"
                step="0.5"
                value={returnRate}
                onChange={(event) => setReturnRate(Number(event.target.value))}
              />
              <strong>{returnRate}%</strong>
            </label>
          </div>
          <div className={styles.plannerResult}>
            <span>{lang === "hi" ? "अनुमानित फ्यूचर वैल्यू" : "Projected Future Value"}</span>
            <h3>£{projectedValue.toLocaleString("en-GB", { maximumFractionDigits: 0 })}</h3>
          </div>
        </section>
      </RevealOnScroll>
    </section>
  );
}

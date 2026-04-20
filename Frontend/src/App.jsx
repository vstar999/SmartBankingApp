import { useState } from "react";
import { Link, NavLink, Navigate, Outlet, Route, Routes, useNavigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import { api } from "./api";
import LoginPage from "./pages/LoginPage";
import LandingPage from "./pages/LandingPage";
import OAuthSuccessPage from "./pages/OAuthSuccessPage";
import AboutPage from "./pages/AboutPage";
import ServicesPage from "./pages/ServicesPage";
import FaqPage from "./pages/FaqPage";
import RatesPage from "./pages/RatesPage";
import PrivacyPage from "./pages/PrivacyPage";
import TermsPage from "./pages/TermsPage";
import SecurityPage from "./pages/SecurityPage";
import DashboardPage from "./pages/DashboardPage";
import TransferPage from "./pages/TransferPage";
import StatementPage from "./pages/StatementPage";
import FraudAlertsPage from "./pages/FraudAlertsPage";
import CommandCenterPage from "./pages/CommandCenterPage";
import InvestmentsPage from "./pages/InvestmentsPage";
import CardsPage from "./pages/CardsPage";
import CardActivityPage from "./pages/CardActivityPage";
import PaymentsPage from "./pages/PaymentsPage";
import GoalsPage from "./pages/GoalsPage";
import LoansPage from "./pages/LoansPage";
import styles from "./styles/App.module.css";
import publicStyles from "./styles/PublicPage.module.css";

function PublicLayout() {
  const [lang, setLang] = useState("en");
  const dictionary = {
    en: {
      home: "Home",
      about: "About",
      services: "Services",
      login: "Login",
      openAccount: "Open Account",
      faq: "FAQ",
      rates: "Rates",
      legal: "Legal"
    },
    hi: {
      home: "होम",
      about: "हमारे बारे में",
      services: "सेवाएं",
      login: "लॉगिन",
      openAccount: "खाता खोलें",
      faq: "सवाल",
      rates: "दरें",
      legal: "कानूनी"
    }
  };
  const t = dictionary[lang];

  return (
    <div className={publicStyles.publicShell}>
      <header className={publicStyles.publicHeader}>
        <div className={publicStyles.headerInner}>
          <div className={publicStyles.brandStack}>
            <Link to="/" className={publicStyles.brand}>
              Vivek Bank
            </Link>
            <p className={publicStyles.brandSubline}>Enterprise digital banking platform</p>
          </div>
          <nav className={publicStyles.publicNav}>
            <NavLink to="/" className={({ isActive }) => `${publicStyles.navLink} ${isActive ? publicStyles.navActive : ""}`}>
              {t.home}
            </NavLink>
            <NavLink to="/about" className={({ isActive }) => `${publicStyles.navLink} ${isActive ? publicStyles.navActive : ""}`}>
              {t.about}
            </NavLink>
            <div className={publicStyles.megaWrap}>
              <NavLink to="/services" className={({ isActive }) => `${publicStyles.navLink} ${isActive ? publicStyles.navActive : ""}`}>
                {t.services}
              </NavLink>
              <div className={publicStyles.megaMenu}>
                <Link to="/services">Retail Banking</Link>
                <Link to="/services">Cards and Payments</Link>
                <Link to="/services">Investments and Wealth</Link>
                <Link to="/services">Loans and Credit</Link>
                <Link to="/rates">{t.rates}</Link>
              </div>
            </div>
            <NavLink to="/faq" className={({ isActive }) => `${publicStyles.navLink} ${isActive ? publicStyles.navActive : ""}`}>
              {t.faq}
            </NavLink>
            <button type="button" className={publicStyles.langBtn} onClick={() => setLang((prev) => (prev === "en" ? "hi" : "en"))}>
              {lang === "en" ? "हिंदी" : "EN"}
            </button>
            <Link to="/login">{t.login}</Link>
            <Link to="/login" className={publicStyles.cta}>
              {t.openAccount}
            </Link>
          </nav>
        </div>
        <div className={publicStyles.publicUtilityStrip}>
          <span>FCA-aligned security posture</span>
          <span>Core payments availability: 24x7</span>
          <span>Fraud intelligence and audit trails enabled</span>
        </div>
      </header>
      <main className={publicStyles.main}>
        <Outlet context={{ lang }} />
      </main>
      <footer className={publicStyles.footer}>
        <div>Vivek Bank Digital Platform</div>
        <div className={publicStyles.footerLinks}>
          <Link to="/privacy">Privacy</Link>
          <Link to="/terms">Terms</Link>
          <Link to="/security">Security</Link>
          <Link to="/rates">{t.rates}</Link>
        </div>
      </footer>
    </div>
  );
}

function PrivateLayout({ children }) {
  const { token, user, initializing, logout } = useAuth();
  const navigate = useNavigate();
  const displayName = user?.fullName || user?.username || "Customer";
  const userInitial = displayName.charAt(0).toUpperCase();

  if (initializing) {
    return <div className={styles.main}>Loading your secure session...</div>;
  }

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  const onLogout = async () => {
    try {
      await api.logout({ token }, token);
    } finally {
      logout();
      navigate("/login");
    }
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.headerTop}>
          <div className={styles.brand}>
            <h1>Vivek Bank</h1>
            <p>Retail, business, and investment banking workspace</p>
          </div>
          <div className={styles.workspaceBar}>
            <span className={styles.workspaceChip}>Enterprise Workspace</span>
            <span className={styles.workspaceChip}>Secure Session Active</span>
            <span className={styles.workspaceChip}>GBP Settlement Window Open</span>
            <span className={styles.workspaceChip}>{new Date().toLocaleDateString("en-GB")}</span>
          </div>
        </div>
        <div className={styles.utilityRow}>
          <div className={styles.userIdentity}>
            <span className={styles.userAvatar}>{userInitial}</span>
            <div>
              <strong>{displayName}</strong>
              <p>Relationship ID #{user.id}</p>
            </div>
          </div>
          <div className={styles.utilityActions}>
            <Link className={styles.quickLink} to="/transfer">
              New Transfer
            </Link>
            <Link className={styles.quickLink} to="/payments">
              Pay Bill
            </Link>
            <Link className={styles.quickLink} to="/cards">
              Card Controls
            </Link>
            <span className={styles.systemStatus}>
              <span className={styles.statusDot} />
              Core Systems Healthy
            </span>
          </div>
        </div>
        <nav className={styles.nav}>
          <NavLink to="/home" className={({ isActive }) => `${styles.navLink} ${isActive ? styles.navActive : ""}`}>
            Home
          </NavLink>
          <NavLink to="/transfer" className={({ isActive }) => `${styles.navLink} ${isActive ? styles.navActive : ""}`}>
            Transfer Money
          </NavLink>
          <NavLink to="/cards" className={({ isActive }) => `${styles.navLink} ${isActive ? styles.navActive : ""}`}>
            Cards
          </NavLink>
          <NavLink to="/cards/activity" className={({ isActive }) => `${styles.navLink} ${isActive ? styles.navActive : ""}`}>
            Card Activity
          </NavLink>
          <NavLink to="/payments" className={({ isActive }) => `${styles.navLink} ${isActive ? styles.navActive : ""}`}>
            Payments
          </NavLink>
          <NavLink to="/goals" className={({ isActive }) => `${styles.navLink} ${isActive ? styles.navActive : ""}`}>
            Goals
          </NavLink>
          <NavLink to="/loans" className={({ isActive }) => `${styles.navLink} ${isActive ? styles.navActive : ""}`}>
            Loans
          </NavLink>
          <NavLink to="/investments" className={({ isActive }) => `${styles.navLink} ${isActive ? styles.navActive : ""}`}>
            Investments
          </NavLink>
          <NavLink to="/statement" className={({ isActive }) => `${styles.navLink} ${isActive ? styles.navActive : ""}`}>
            Transaction Statement
          </NavLink>
          <NavLink to="/fraud-alerts" className={({ isActive }) => `${styles.navLink} ${isActive ? styles.navActive : ""}`}>
            Fraud Alerts
          </NavLink>
          <NavLink to="/command-center" className={({ isActive }) => `${styles.navLink} ${isActive ? styles.navActive : ""}`}>
            Command Center
          </NavLink>
          <button onClick={onLogout}>Logout</button>
        </nav>
      </header>
      <main className={styles.main}>{children}</main>
    </div>
  );
}

export default function App() {
  const { token, initializing } = useAuth();

  if (initializing) {
    return <div className={styles.main}>Preparing Vivek Bank...</div>;
  }

  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/faq" element={<FaqPage />} />
        <Route path="/rates" element={<RatesPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/security" element={<SecurityPage />} />
      </Route>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/oauth-success" element={<OAuthSuccessPage />} />
      <Route path="/dashboard" element={<Navigate to="/home" replace />} />
      <Route
        path="/home"
        element={
          <PrivateLayout>
            <DashboardPage />
          </PrivateLayout>
        }
      />
      <Route
        path="/cards"
        element={
          <PrivateLayout>
            <CardsPage />
          </PrivateLayout>
        }
      />
      <Route
        path="/cards/activity"
        element={
          <PrivateLayout>
            <CardActivityPage />
          </PrivateLayout>
        }
      />
      <Route
        path="/payments"
        element={
          <PrivateLayout>
            <PaymentsPage />
          </PrivateLayout>
        }
      />
      <Route
        path="/goals"
        element={
          <PrivateLayout>
            <GoalsPage />
          </PrivateLayout>
        }
      />
      <Route
        path="/loans"
        element={
          <PrivateLayout>
            <LoansPage />
          </PrivateLayout>
        }
      />
      <Route
        path="/investments"
        element={
          <PrivateLayout>
            <InvestmentsPage />
          </PrivateLayout>
        }
      />
      <Route
        path="/transfer"
        element={
          <PrivateLayout>
            <TransferPage />
          </PrivateLayout>
        }
      />
      <Route
        path="/statement"
        element={
          <PrivateLayout>
            <StatementPage />
          </PrivateLayout>
        }
      />
      <Route
        path="/fraud-alerts"
        element={
          <PrivateLayout>
            <FraudAlertsPage />
          </PrivateLayout>
        }
      />
      <Route
        path="/command-center"
        element={
          <PrivateLayout>
            <CommandCenterPage />
          </PrivateLayout>
        }
      />
      <Route path="*" element={<Navigate to={token ? "/home" : "/"} replace />} />
    </Routes>
  );
}

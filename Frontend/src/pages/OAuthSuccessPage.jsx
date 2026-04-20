import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import styles from "../styles/LoginPage.module.css";

export default function OAuthSuccessPage() {
  const [searchParams] = useSearchParams();
  const { login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const token = searchParams.get("token");
    const userId = searchParams.get("userId");
    const username = searchParams.get("username");
    if (!token || !userId || !username) {
      navigate("/login");
      return;
    }
    login({ token, userId: Number(userId), username });
    navigate("/home");
  }, [searchParams, login, navigate]);

  return (
    <div className={styles.wrapper}>
      <div className={styles.form}>
        <h2>Signing you in</h2>
        <p>Connecting your Vivek Bank profile.</p>
      </div>
    </div>
  );
}

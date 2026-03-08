import type { Route } from "./+types/auth";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { Button } from "~/components/ui/button/button";
import { Github, Loader2 } from "lucide-react";
import { authApi } from "~/lib/api-client";
import { toast } from "sonner";
import styles from "./auth.module.css";

export function meta({}: Route.MetaArgs) {
  return [{ title: "Login - MergeReward" }];
}

export default function Auth() {
  const navigate = useNavigate();
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  async function checkAuth() {
    try {
      const user = await authApi.getMe();
      if (user) {
        navigate("/dashboard");
      }
    } catch (error) {
      console.error("Auth check failed:", error);
    } finally {
      setIsChecking(false);
    }
  }

  function handleLogin() {
    authApi.startGitHubOAuth();
  }

  if (isChecking) {
    return (
      <div className={styles.container}>
        <div className={styles.card}>
          <Loader2 className="animate-spin" style={{ margin: "0 auto" }} />
          <p style={{ textAlign: "center", marginTop: "var(--space-4)" }}>Checking authentication...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.header}>
          <h1 className={styles.title}>Welcome to MergeReward</h1>
          <p className={styles.subtitle}>
            Earn cryptocurrency by solving GitHub issues. Get paid instantly when your PRs are merged.
          </p>
        </div>

        <Button size="lg" onClick={handleLogin} style={{ width: "100%" }}>
          <Github />
          Continue with GitHub
        </Button>

        <div className={styles.features}>
          <div className={styles.feature}>
            <div className={styles.featureIcon}>💰</div>
            <div className={styles.featureText}>
              <strong>Instant Payments</strong>
              <p>Earn ETH when your PRs are merged</p>
            </div>
          </div>
          <div className={styles.feature}>
            <div className={styles.featureIcon}>🔒</div>
            <div className={styles.featureText}>
              <strong>Secure & Trustless</strong>
              <p>Smart contracts ensure fair payouts</p>
            </div>
          </div>
          <div className={styles.feature}>
            <div className={styles.featureIcon}>🚀</div>
            <div className={styles.featureText}>
              <strong>Work Your Way</strong>
              <p>Choose issues that match your skills</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

import { Link } from "react-router";
import type { Route } from "./+types/landing";
import { Button } from "~/components/ui/button/button";
import { GitBranch, Zap, Shield, DollarSign, TrendingUp, Users } from "lucide-react";
import styles from "./landing.module.css";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "MergeReward - Automated Developer Funding via GitHub" },
    {
      name: "description",
      content:
        "Get paid automatically when your PRs get merged. Set bounties on issues. Fund open source developers seamlessly.",
    },
  ];
}

export default function Landing() {
  return (
    <div className={styles.landing}>
      <header className={styles.header}>
        <Link to="/" className={styles.logo}>
          <GitBranch className={styles.logoIcon} />
          <span>MergeReward</span>
        </Link>
        <Link to="/auth">
          <Button variant="outline">Sign In</Button>
        </Link>
      </header>

      <section className={styles.hero}>
        <h1 className={styles.heroTitle}>Get Paid When Your Code Merges</h1>
        <p className={styles.heroSubtitle}>
          Automated developer funding through GitHub. Set bounties, claim issues, and receive instant payments when your
          PRs get merged. No invoices, no chasing payments.
        </p>
        <div className={styles.heroCta}>
          <Link to="/auth">
            <Button size="lg">
              <GitBranch style={{ width: "20px", height: "20px", marginRight: "8px" }} />
              Connect with GitHub
            </Button>
          </Link>
          <Link to="/browse">
            <Button size="lg" variant="outline">
              Browse Paid Issues
            </Button>
          </Link>
        </div>
      </section>

      <section className={styles.features}>
        <h2 className={styles.featuresTitle}>How It Works</h2>
        <div className={styles.featuresGrid}>
          <div className={styles.featureCard}>
            <Zap className={styles.featureIcon} />
            <h3 className={styles.featureTitle}>Instant Automation</h3>
            <p className={styles.featureDescription}>
              When your PR gets merged, our system automatically detects it and releases payment from escrow. No manual
              approval needed.
            </p>
          </div>

          <div className={styles.featureCard}>
            <DollarSign className={styles.featureIcon} />
            <h3 className={styles.featureTitle}>Set Bounties</h3>
            <p className={styles.featureDescription}>
              Project maintainers can set dollar amounts on any issue. Developers claim them, submit PRs, and get paid
              on merge.
            </p>
          </div>

          <div className={styles.featureCard}>
            <Shield className={styles.featureIcon} />
            <h3 className={styles.featureTitle}>Secure Escrow</h3>
            <p className={styles.featureDescription}>
              Funds are held in secure escrow until work is verified. Smart contracts ensure trustless, transparent
              payments.
            </p>
          </div>

          <div className={styles.featureCard}>
            <TrendingUp className={styles.featureIcon} />
            <h3 className={styles.featureTitle}>Track Earnings</h3>
            <p className={styles.featureDescription}>
              Monitor your commits, points earned, and active gigs in one clean dashboard. Withdraw to your bank
              anytime.
            </p>
          </div>

          <div className={styles.featureCard}>
            <Users className={styles.featureIcon} />
            <h3 className={styles.featureTitle}>Support Projects</h3>
            <p className={styles.featureDescription}>
              Sponsor your favorite open source projects. See exactly which features and fixes your money funded.
            </p>
          </div>

          <div className={styles.featureCard}>
            <GitBranch className={styles.featureIcon} />
            <h3 className={styles.featureTitle}>GitHub Native</h3>
            <p className={styles.featureDescription}>
              Works seamlessly with your existing GitHub workflow. No new tools to learn, just connect and start
              earning.
            </p>
          </div>
        </div>
      </section>

      <section className={styles.stats}>
        <div className={styles.statsGrid}>
          <div>
            <div className={styles.statValue}>$127K+</div>
            <div className={styles.statLabel}>Paid to Developers</div>
          </div>
          <div>
            <div className={styles.statValue}>2,400+</div>
            <div className={styles.statLabel}>PRs Rewarded</div>
          </div>
          <div>
            <div className={styles.statValue}>850+</div>
            <div className={styles.statLabel}>Active Bounties</div>
          </div>
          <div>
            <div className={styles.statValue}>340+</div>
            <div className={styles.statLabel}>Projects Funded</div>
          </div>
        </div>
      </section>

      <footer className={styles.footer}>
        <p>© 2024 MergeReward. Empowering developers across Africa and beyond.</p>
      </footer>
    </div>
  );
}

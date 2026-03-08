import type { Route } from "./+types/dashboard.earnings";
import { DashboardLayout } from "~/components/dashboard-layout";
import { Badge } from "~/components/ui/badge/badge";
import { Loader2 } from "lucide-react";
import { useBounties } from "~/hooks/use-bounties";
import { useCurrentUser } from "~/hooks/use-current-user";
import styles from "./dashboard.commits.module.css";

export function meta({}: Route.MetaArgs) {
  return [{ title: "Earnings - MergeReward" }];
}

export default function Earnings() {
  const { bounties, isLoading } = useBounties();
  const { user } = useCurrentUser();

  // Show paid bounties where this user was the claimer
  const earnings = bounties.filter(
    (b) => b.status === "paid" && b.claimerGithubLogin === user?.githubLogin
  );

  const totalCents = earnings.reduce((sum, b) => sum + b.amountCents, 0);

  return (
    <DashboardLayout title="Earnings" description="Track your income and payouts">
      <div className={styles.commits}>
        {isLoading ? (
          <div style={{ display: "flex", justifyContent: "center", padding: "var(--space-12)" }}>
            <Loader2 style={{ width: 32, height: 32 }} className="animate-spin" />
          </div>
        ) : (
          <>
            <div className={styles.statsRow}>
              <div className={styles.statBox}>
                <div className={styles.statLabel}>Total Earned</div>
                <div className={styles.statValue}>${(totalCents / 100).toFixed(2)}</div>
              </div>
              <div className={styles.statBox}>
                <div className={styles.statLabel}>Bounties Completed</div>
                <div className={styles.statValue}>{earnings.length}</div>
              </div>
              <div className={styles.statBox}>
                <div className={styles.statLabel}>Est. ETH</div>
                <div className={styles.statValue}>{(totalCents / 300000).toFixed(4)}</div>
              </div>
            </div>

            {earnings.length > 0 ? (
              <div className={styles.commitsTable}>
                <div className={styles.tableHeader}>
                  <div className={styles.tableHeaderCell}>Date</div>
                  <div className={styles.tableHeaderCell}>Repository</div>
                  <div className={styles.tableHeaderCell}>Issue</div>
                  <div className={styles.tableHeaderCell}>Amount</div>
                  <div className={styles.tableHeaderCell}>Status</div>
                </div>

                {earnings.map((bounty) => (
                  <div key={bounty.id} className={styles.tableRow}>
                    <div className={styles.tableCell}>
                      {bounty.payout
                        ? new Date(bounty.payout.createdAt).toLocaleDateString()
                        : new Date(bounty.createdAt).toLocaleDateString()}
                    </div>
                    <div className={styles.tableCell}>{bounty.repoId}</div>
                    <div className={styles.tableCell}>#{bounty.issueNumber}</div>
                    <div className={styles.tableCell}>
                      <span className={styles.amountPositive}>
                        ${(bounty.amountCents / 100).toFixed(2)}
                      </span>
                    </div>
                    <div className={styles.tableCell}>
                      <Badge variant="default">paid</Badge>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ textAlign: "center", padding: "var(--space-12)", color: "var(--color-neutral-11)" }}>
                No earnings yet. Claim a bounty from Browse Issues to get started.
              </div>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  );
}

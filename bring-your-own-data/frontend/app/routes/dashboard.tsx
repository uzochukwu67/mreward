import type { Route } from "./+types/dashboard";
import { DashboardLayout } from "~/components/dashboard-layout";
import { Button } from "~/components/ui/button/button";
import { DollarSign, GitCommit, Briefcase, TrendingUp, ArrowUpRight, Loader2 } from "lucide-react";
import { Link } from "react-router";
import { useBounties } from "~/hooks/use-bounties";
import { useCurrentUser } from "~/hooks/use-current-user";
import { getBountyDisplayStatus } from "~/lib/api-types";
import styles from "./dashboard.module.css";

export function meta({}: Route.MetaArgs) {
  return [{ title: "Dashboard - MergeReward" }];
}

export default function Dashboard() {
  const { bounties, isLoading } = useBounties();
  const { user } = useCurrentUser();

  const myEarnings = bounties.filter(
    (b) => b.status === "paid" && b.claimerGithubLogin === user?.githubLogin
  );
  const myGigs = bounties.filter(
    (b) => b.claimerGithubLogin === user?.githubLogin && b.status !== "paid"
  );
  const myProjects = bounties.filter(
    (b) => b.creatorGithubLogin === user?.githubLogin
  );

  const totalEarningsCents = myEarnings.reduce((s, b) => s + b.amountCents, 0);
  const pendingCents = myGigs
    .filter((b) => b.mergedPr)
    .reduce((s, b) => s + b.amountCents, 0);

  const recentActivity = [
    ...myEarnings.slice(0, 3).map((b) => ({
      type: "earning" as const,
      title: `Bounty paid — ${b.repoId} #${b.issueNumber}`,
      description: b.repoId,
      amountCents: b.amountCents,
      time: b.payout ? new Date(b.payout.createdAt).toLocaleDateString() : "",
    })),
    ...myGigs.slice(0, 2).map((b) => ({
      type: "gig" as const,
      title: `Active: ${b.repoId} #${b.issueNumber}`,
      description: getBountyDisplayStatus(b),
      amountCents: b.amountCents,
      time: new Date(b.createdAt).toLocaleDateString(),
    })),
  ].slice(0, 5);

  return (
    <DashboardLayout title="Dashboard" description="Overview of your activity and earnings">
      <div className={styles.dashboard}>
        {isLoading ? (
          <div style={{ display: "flex", justifyContent: "center", padding: "var(--space-12)" }}>
            <Loader2 style={{ width: 32, height: 32 }} className="animate-spin" />
          </div>
        ) : (
          <>
            <div className={styles.statsGrid}>
              <div className={styles.statCard}>
                <div className={styles.statHeader}>
                  <span className={styles.statLabel}>Total Earnings</span>
                  <DollarSign className={styles.statIcon} />
                </div>
                <div className={styles.statValue}>
                  ${(totalEarningsCents / 100).toFixed(2)}
                </div>
                <div className={`${styles.statChange} ${styles.statChangePositive}`}>
                  <ArrowUpRight className={styles.statChangeIcon} />
                  <span>{myEarnings.length} bounties completed</span>
                </div>
              </div>

              <div className={styles.statCard}>
                <div className={styles.statHeader}>
                  <span className={styles.statLabel}>Pending</span>
                  <TrendingUp className={styles.statIcon} />
                </div>
                <div className={styles.statValue}>
                  ${(pendingCents / 100).toFixed(2)}
                </div>
                <div className={`${styles.statChange} ${styles.statChangePositive}`}>
                  <ArrowUpRight className={styles.statChangeIcon} />
                  <span>{myGigs.filter((b) => b.mergedPr).length} PRs awaiting payout</span>
                </div>
              </div>

              <div className={styles.statCard}>
                <div className={styles.statHeader}>
                  <span className={styles.statLabel}>Active Gigs</span>
                  <Briefcase className={styles.statIcon} />
                </div>
                <div className={styles.statValue}>{myGigs.length}</div>
                <div className={styles.statChange}>
                  <span>In progress</span>
                </div>
              </div>

              <div className={styles.statCard}>
                <div className={styles.statHeader}>
                  <span className={styles.statLabel}>My Projects</span>
                  <GitCommit className={styles.statIcon} />
                </div>
                <div className={styles.statValue}>
                  {new Set(myProjects.map((b) => b.repoId)).size}
                </div>
                <div className={styles.statChange}>
                  <span>{myProjects.length} total bounties posted</span>
                </div>
              </div>
            </div>

            <div className={styles.section}>
              <div className={styles.sectionHeader}>
                <h2 className={styles.sectionTitle}>Recent Activity</h2>
                <Link to="/dashboard/earnings">
                  <Button variant="outline" size="sm">
                    View All
                  </Button>
                </Link>
              </div>

              {recentActivity.length > 0 ? (
                <div className={styles.activityList}>
                  {recentActivity.map((activity, index) => (
                    <div key={index} className={styles.activityItem}>
                      <div className={styles.activityIconWrapper}>
                        {activity.type === "earning" ? (
                          <DollarSign className={styles.activityIcon} />
                        ) : (
                          <Briefcase className={styles.activityIcon} />
                        )}
                      </div>
                      <div className={styles.activityContent}>
                        <div className={styles.activityTitle}>{activity.title}</div>
                        <div className={styles.activityDescription}>{activity.description}</div>
                        <div className={styles.activityMeta}>{activity.time}</div>
                      </div>
                      <div className={styles.activityAmount}>
                        ${(activity.amountCents / 100).toFixed(2)}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ padding: "var(--space-8)", textAlign: "center", color: "var(--color-neutral-11)" }}>
                  No activity yet.{" "}
                  <Link to="/dashboard/browse" style={{ color: "var(--color-accent-11)" }}>
                    Browse open bounties
                  </Link>{" "}
                  or{" "}
                  <Link to="/dashboard/projects/register" style={{ color: "var(--color-accent-11)" }}>
                    create a bounty
                  </Link>
                  .
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}

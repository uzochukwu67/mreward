import type { Route } from "./+types/dashboard.gigs";
import { DashboardLayout } from "~/components/dashboard-layout";
import { GitBranch, Loader2, ExternalLink } from "lucide-react";
import { Button } from "~/components/ui/button/button";
import { Badge } from "~/components/ui/badge/badge";
import { useBounties } from "~/hooks/use-bounties";
import { useCurrentUser } from "~/hooks/use-current-user";
import { getBountyDisplayStatus } from "~/lib/api-types";
import styles from "./dashboard.gigs.module.css";

export function meta({}: Route.MetaArgs) {
  return [{ title: "Active Gigs - MergeReward" }];
}

export default function Gigs() {
  const { bounties, isLoading } = useBounties();
  const { user } = useCurrentUser();

  // Show bounties claimed by the current user that haven't been paid out yet
  const gigs = bounties.filter(
    (b) =>
      b.claimerGithubLogin === user?.githubLogin &&
      b.status !== "paid"
  );

  const statusVariant = (status: string) => {
    if (status === "funded") return "default" as const;
    return "secondary" as const;
  };

  return (
    <DashboardLayout title="Active Gigs" description="Your claimed bounties and ongoing work">
      {isLoading ? (
        <div style={{ display: "flex", justifyContent: "center", padding: "var(--space-12)" }}>
          <Loader2 style={{ width: 32, height: 32 }} className="animate-spin" />
        </div>
      ) : gigs.length === 0 ? (
        <div style={{ textAlign: "center", padding: "var(--space-12)", color: "var(--color-neutral-11)" }}>
          <GitBranch style={{ width: 48, height: 48, margin: "0 auto var(--space-4)" }} />
          <h3 style={{ color: "var(--color-neutral-12)" }}>No active gigs</h3>
          <p style={{ marginTop: "var(--space-2)" }}>
            Browse open issues and claim a bounty to get started.
          </p>
        </div>
      ) : (
        <div className={styles.gigs}>
          {gigs.map((bounty) => (
            <div key={bounty.id} className={styles.gigCard}>
              <div className={styles.gigHeader}>
                <h3 className={styles.gigTitle}>
                  {bounty.repoId} #{bounty.issueNumber}
                </h3>
                <div className={styles.gigRepo}>
                  <GitBranch className={styles.gigRepoIcon} />
                  <span>{bounty.repoId}</span>
                </div>
              </div>

              <p style={{ fontSize: "13px", color: "var(--color-neutral-11)", margin: "var(--space-2) 0" }}>
                {getBountyDisplayStatus(bounty)}
              </p>

              {bounty.mergedPr && (
                <p style={{ fontSize: "13px", color: "var(--color-success-11)", marginBottom: "var(--space-2)" }}>
                  PR #{bounty.mergedPr.prNumber} merged — waiting for payout
                </p>
              )}

              <div className={styles.gigFooter}>
                <div className={styles.gigBounty}>
                  ${(bounty.amountCents / 100).toFixed(0)}
                  <span style={{ fontSize: "12px", color: "var(--color-neutral-11)", marginLeft: 4 }}>
                    ≈ {(bounty.amountCents / 300000).toFixed(4)} ETH
                  </span>
                </div>
                <Badge variant={statusVariant(bounty.status)}>{bounty.status}</Badge>
              </div>

              <div style={{ marginTop: "var(--space-4)", display: "flex", gap: "var(--space-2)" }}>
                <Button asChild variant="outline" size="sm">
                  <a
                    href={`https://github.com/${bounty.repoId}/issues/${bounty.issueNumber}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <ExternalLink />
                    View Issue
                  </a>
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}

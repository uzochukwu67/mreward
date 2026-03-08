import type { Route } from "./+types/dashboard.browse";
import { DashboardLayout } from "~/components/dashboard-layout";
import { Button } from "~/components/ui/button/button";
import { GitBranch, Loader2 } from "lucide-react";
import { useBounties } from "~/hooks/use-bounties";
import { useCurrentUser } from "~/hooks/use-current-user";
import { bountyApi } from "~/lib/api-client";
import { toast } from "sonner";
import { useState } from "react";
import styles from "./dashboard.gigs.module.css";

export function meta({}: Route.MetaArgs) {
  return [{ title: "Browse Issues - MergeReward" }];
}

export default function Browse() {
  const { bounties, isLoading, refetch } = useBounties();
  const { user } = useCurrentUser();
  const [claiming, setClaiming] = useState<string | null>(null);

  // Show funded, unclaimed bounties that the current user didn't create
  const available = bounties.filter(
    (b) =>
      b.status === "funded" &&
      !b.claimerGithubLogin &&
      b.creatorGithubLogin !== user?.githubLogin
  );

  async function handleClaim(bountyId: string) {
    if (!user) {
      toast.error("Please log in to claim a bounty");
      return;
    }
    setClaiming(bountyId);
    try {
      await bountyApi.claimBounty({ bountyId });
      toast.success("Bounty claimed! Go to Active Gigs to track your work.");
      refetch();
    } catch (error: any) {
      toast.error(error.message || "Failed to claim bounty");
    } finally {
      setClaiming(null);
    }
  }

  return (
    <DashboardLayout title="Browse Issues" description="Discover paid issues across repositories">
      {isLoading ? (
        <div style={{ display: "flex", justifyContent: "center", padding: "var(--space-12)" }}>
          <Loader2 style={{ width: 32, height: 32 }} className="animate-spin" />
        </div>
      ) : available.length === 0 ? (
        <div style={{ textAlign: "center", padding: "var(--space-12)" }}>
          <GitBranch style={{ width: 48, height: 48, margin: "0 auto var(--space-4)" }} />
          <h3>No open bounties right now</h3>
          <p style={{ color: "var(--color-neutral-11)", marginTop: "var(--space-2)" }}>
            Check back later or create your own bounty.
          </p>
        </div>
      ) : (
        <div className={styles.gigs}>
          {available.map((bounty) => (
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

              <div style={{ fontSize: "13px", color: "var(--color-neutral-11)", marginBottom: "var(--space-3)" }}>
                Posted by @{bounty.creatorGithubLogin}
              </div>

              <div className={styles.gigFooter}>
                <div className={styles.gigBounty}>
                  ${(bounty.amountCents / 100).toFixed(0)}
                  <span style={{ fontSize: "12px", color: "var(--color-neutral-11)", marginLeft: 4 }}>
                    ≈ {(bounty.amountCents / 300000).toFixed(4)} ETH
                  </span>
                </div>
                <span style={{ fontSize: "12px", color: "var(--color-neutral-11)" }}>
                  {new Date(bounty.createdAt).toLocaleDateString()}
                </span>
              </div>

              <div style={{ marginTop: "var(--space-4)" }}>
                <Button
                  style={{ width: "100%" }}
                  disabled={claiming === bounty.id}
                  onClick={() => handleClaim(bounty.id)}
                >
                  {claiming === bounty.id ? (
                    <>
                      <Loader2 className="animate-spin" />
                      Claiming...
                    </>
                  ) : (
                    "Claim Bounty"
                  )}
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}

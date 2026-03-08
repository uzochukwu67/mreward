import { useState } from "react";
import { Link, useParams } from "react-router";
import { Plus, FileText, GitBranch, Loader2, ExternalLink } from "lucide-react";
import { DashboardLayout } from "~/components/dashboard-layout";
import { Button } from "~/components/ui/button/button";
import { Badge } from "~/components/ui/badge/badge";
import { useBounties } from "~/hooks/use-bounties";
import { getBountyDisplayStatus } from "~/lib/api-types";
import styles from "./dashboard.projects.$projectId.issues.module.css";

export default function ProjectIssuesPage() {
  const { projectId } = useParams();
  const { bounties, isLoading } = useBounties();
  const [activeTab, setActiveTab] = useState<"all" | "funded" | "claimed" | "paid">("all");

  const repoId = decodeURIComponent(projectId ?? "");
  const projectBounties = bounties.filter((b) => b.repoId === repoId);

  const filteredBounties = projectBounties.filter((b) => {
    if (activeTab === "all") return true;
    if (activeTab === "funded") return b.status === "funded" && !b.claimerGithubLogin;
    if (activeTab === "claimed") return !!b.claimerGithubLogin && b.status !== "paid";
    if (activeTab === "paid") return b.status === "paid";
    return true;
  });

  const statusVariant = (status: string) => {
    if (status === "funded") return "default" as const;
    if (status === "paid") return "secondary" as const;
    return "outline" as const;
  };

  return (
    <DashboardLayout
      title="Manage Issues"
      description={`Bounties for ${repoId}`}
    >
      <div className={styles.container}>
        <div className={styles.header}>
          <div className={styles.projectInfo}>
            <h2 className={styles.projectName}>{repoId}</h2>
            <div className={styles.projectMeta}>
              <span>{projectBounties.filter((b) => b.status === "funded").length} active bounties</span>
              <span>•</span>
              <span>${(projectBounties.reduce((s, b) => s + b.amountCents, 0) / 100).toFixed(0)} total</span>
            </div>
          </div>
          <Button asChild>
            <Link to="/dashboard/projects/register">
              <Plus />
              New Bounty
            </Link>
          </Button>
        </div>

        <div className={styles.tabs}>
          {(["all", "funded", "claimed", "paid"] as const).map((tab) => (
            <button
              key={tab}
              className={`${styles.tab} ${activeTab === tab ? styles.tabActive : ""}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)} (
              {tab === "all"
                ? projectBounties.length
                : tab === "funded"
                ? projectBounties.filter((b) => b.status === "funded" && !b.claimerGithubLogin).length
                : tab === "claimed"
                ? projectBounties.filter((b) => !!b.claimerGithubLogin && b.status !== "paid").length
                : projectBounties.filter((b) => b.status === "paid").length}
              )
            </button>
          ))}
        </div>

        {isLoading ? (
          <div style={{ display: "flex", justifyContent: "center", padding: "var(--space-12)" }}>
            <Loader2 style={{ width: 32, height: 32 }} className="animate-spin" />
          </div>
        ) : filteredBounties.length > 0 ? (
          <div className={styles.issuesList}>
            {filteredBounties.map((bounty) => (
              <div key={bounty.id} className={styles.issueCard}>
                <div className={styles.issueHeader}>
                  <div style={{ flex: 1 }}>
                    <h3 className={styles.issueTitle}>
                      Issue #{bounty.issueNumber}
                    </h3>
                  </div>
                  <div className={styles.issueMeta}>
                    <Badge variant={statusVariant(bounty.status)}>{bounty.status}</Badge>
                    <span className={styles.bounty}>
                      ${(bounty.amountCents / 100).toFixed(0)}
                    </span>
                  </div>
                </div>

                <p className={styles.issueDescription}>
                  {getBountyDisplayStatus(bounty)}
                </p>

                <div className={styles.issueFooter}>
                  <div className={styles.issueStats}>
                    <div className={styles.stat}>
                      <FileText style={{ width: 16, height: 16 }} />
                      <span>#{bounty.issueNumber}</span>
                    </div>
                    {bounty.claimerGithubLogin && (
                      <div className={styles.stat}>
                        <span>Claimed by @{bounty.claimerGithubLogin}</span>
                      </div>
                    )}
                    {bounty.mergedPr && (
                      <div className={styles.stat}>
                        <span>PR #{bounty.mergedPr.prNumber} merged</span>
                      </div>
                    )}
                  </div>

                  <div className={styles.issueActions}>
                    <Button asChild variant="outline" size="sm">
                      <a
                        href={`https://github.com/${repoId}/issues/${bounty.issueNumber}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <ExternalLink />
                        View on GitHub
                      </a>
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className={styles.emptyState}>
            <GitBranch className={styles.emptyIcon} />
            <h3 className={styles.emptyTitle}>No {activeTab !== "all" ? activeTab : ""} issues</h3>
            {activeTab === "all" && (
              <Button asChild size="lg">
                <Link to="/dashboard/projects/register">
                  <Plus />
                  Create Your First Bounty
                </Link>
              </Button>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

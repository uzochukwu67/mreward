import { Link } from "react-router";
import { Plus, GitBranch, FileText, Loader2 } from "lucide-react";
import { DashboardLayout } from "~/components/dashboard-layout";
import { Button } from "~/components/ui/button/button";
import { Badge } from "~/components/ui/badge/badge";
import { useBounties } from "~/hooks/use-bounties";
import { useCurrentUser } from "~/hooks/use-current-user";
import type { Bounty } from "~/lib/api-types";
import styles from "./dashboard.projects.module.css";

interface ProjectSummary {
  repoId: string;
  bounties: Bounty[];
  activeBounties: number;
  totalFundingCents: number;
}

export default function ProjectsPage() {
  const { bounties, isLoading } = useBounties();
  const { user } = useCurrentUser();

  // Group bounties by repoId for the current user (creator)
  const projectMap = new Map<string, Bounty[]>();
  for (const b of bounties) {
    if (user && b.creatorGithubLogin === user.githubLogin) {
      const existing = projectMap.get(b.repoId) ?? [];
      existing.push(b);
      projectMap.set(b.repoId, existing);
    }
  }

  const projects: ProjectSummary[] = Array.from(projectMap.entries()).map(([repoId, bs]) => ({
    repoId,
    bounties: bs,
    activeBounties: bs.filter((b) => b.status === "funded" && !b.payout).length,
    totalFundingCents: bs.reduce((sum, b) => sum + b.amountCents, 0),
  }));

  return (
    <DashboardLayout
      title="My Projects"
      description="Manage your connected GitHub repositories and bounties"
    >
      <div className={styles.container}>
        <div className={styles.header}>
          <div>
            <h2>Connected Projects</h2>
          </div>
          <div className={styles.actions}>
            <Button asChild>
              <Link to="/dashboard/projects/register">
                <Plus />
                New Bounty
              </Link>
            </Button>
          </div>
        </div>

        {isLoading ? (
          <div style={{ display: "flex", justifyContent: "center", padding: "var(--space-12)" }}>
            <Loader2 style={{ width: 32, height: 32 }} className="animate-spin" />
          </div>
        ) : projects.length > 0 ? (
          <div className={styles.projectsGrid}>
            {projects.map((project) => {
              const [owner, repo] = project.repoId.split("/");
              const encodedId = encodeURIComponent(project.repoId);
              return (
                <div key={project.repoId} className={styles.projectCard}>
                  <div className={styles.projectHeader}>
                    <div className={styles.projectInfo}>
                      <h3 className={styles.projectName}>{repo}</h3>
                      <div className={styles.projectOwner}>{owner}</div>
                    </div>
                    <Badge variant="default">active</Badge>
                  </div>

                  <p className={styles.projectDescription}>
                    {project.bounties.length} bounty issue{project.bounties.length !== 1 ? "s" : ""}
                  </p>

                  <div className={styles.projectMeta}>
                    <div className={styles.metaItem}>
                      <span className={styles.metaLabel}>Active Bounties</span>
                      <span className={`${styles.metaValue} ${styles.metaValueAccent}`}>
                        {project.activeBounties}
                      </span>
                    </div>
                    <div className={styles.metaItem}>
                      <span className={styles.metaLabel}>Total Funding</span>
                      <span className={styles.metaValue}>
                        ${(project.totalFundingCents / 100).toFixed(0)}
                      </span>
                    </div>
                    <div className={styles.metaItem}>
                      <span className={styles.metaLabel}>Total Bounties</span>
                      <span className={styles.metaValue}>{project.bounties.length}</span>
                    </div>
                  </div>

                  <div className={styles.projectActions}>
                    <Button asChild variant="outline" style={{ flex: 1 }}>
                      <Link to={`/dashboard/projects/${encodedId}/issues`}>
                        <FileText />
                        Manage Issues
                      </Link>
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className={styles.emptyState}>
            <GitBranch className={styles.emptyIcon} />
            <h3 className={styles.emptyTitle}>No Projects Yet</h3>
            <p className={styles.emptyDescription}>
              Create a bounty for a GitHub issue to get started.
            </p>
            <Button asChild size="lg">
              <Link to="/dashboard/projects/register">
                <Plus />
                Create Your First Bounty
              </Link>
            </Button>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

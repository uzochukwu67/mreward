import type { Route } from "./+types/dashboard.commits";
import { DashboardLayout } from "~/components/dashboard-layout";
import { Button } from "~/components/ui/button/button";
import { GitBranch, Calendar, User, GitCommit } from "lucide-react";
import { mockCommits } from "~/data/mock-data";
import styles from "./dashboard.commits.module.css";
import classNames from "classnames";

export function meta({}: Route.MetaArgs) {
  return [{ title: "Commits - MergeReward" }];
}

export default function Commits() {
  return (
    <DashboardLayout title="Commits" description="Track all your merged pull requests and their rewards">
      <div className={styles.commits}>
        {mockCommits.map((commit) => (
          <div
            key={commit.id}
            className={classNames(styles.commitCard, {
              [styles.commitCardPaid]: commit.status === "paid",
              [styles.commitCardApproved]: commit.status === "approved",
              [styles.commitCardPending]: commit.status === "pending",
            })}
          >
            <div className={styles.commitHeader}>
              <div className={styles.commitInfo}>
                <div className={styles.commitMessage}>{commit.message}</div>
                <div className={styles.commitRepo}>
                  <GitBranch className={styles.commitRepoIcon} />
                  <span>{commit.repo}</span>
                </div>
              </div>
              <div className={styles.commitReward}>${commit.reward}</div>
            </div>

            <div className={styles.commitMeta}>
              <div className={styles.commitMetaItem}>
                <GitCommit className={styles.commitMetaIcon} />
                <span>PR #{commit.prNumber}</span>
              </div>
              <div className={styles.commitMetaItem}>
                <User className={styles.commitMetaIcon} />
                <span>{commit.author}</span>
              </div>
              <div className={styles.commitMetaItem}>
                <Calendar className={styles.commitMetaIcon} />
                <span>{new Date(commit.date).toLocaleDateString()}</span>
              </div>
              <div
                className={classNames(styles.statusBadge, {
                  [styles.statusPaid]: commit.status === "paid",
                  [styles.statusApproved]: commit.status === "approved",
                  [styles.statusPending]: commit.status === "pending",
                })}
              >
                {commit.status}
              </div>
            </div>
          </div>
        ))}

        {mockCommits.length === 0 && (
          <div className={styles.emptyState}>
            <GitCommit className={styles.emptyStateIcon} />
            <h3 className={styles.emptyStateTitle}>No commits yet</h3>
            <p className={styles.emptyStateText}>Start claiming issues and submitting PRs to see your commits here.</p>
            <Button>Browse Issues</Button>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

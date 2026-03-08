import { useParams, Link } from "react-router";
import { Users, Clock, CheckCircle2, XCircle, ArrowLeft } from "lucide-react";
import { DashboardLayout } from "~/components/dashboard-layout";
import { Button } from "~/components/ui/button/button";
import { Badge } from "~/components/ui/badge/badge";
import { mockIssues, mockApplications } from "~/data/mock-data";
import styles from "./dashboard.issues.$issueId.applications.module.css";

export default function IssueApplicationsPage() {
  const { issueId } = useParams();

  const issue = mockIssues.find((i) => i.id === issueId);
  const applications = mockApplications.filter((app) => app.issueId === issueId);

  if (!issue) {
    return (
      <DashboardLayout title="Issue Not Found" description="">
        <div>Issue not found</div>
      </DashboardLayout>
    );
  }

  const pendingApps = applications.filter((a) => a.status === "pending").length;
  const approvedApps = applications.filter((a) => a.status === "approved").length;
  const rejectedApps = applications.filter((a) => a.status === "rejected").length;

  const getStatusVariant = (status: string) => {
    switch (status) {
      case "approved":
        return "default" as const;
      case "rejected":
        return "destructive" as const;
      default:
        return "secondary" as const;
    }
  };

  const formatTimeAgo = (date: string) => {
    const now = new Date();
    const then = new Date(date);
    const diffInHours = Math.floor((now.getTime() - then.getTime()) / (1000 * 60 * 60));

    if (diffInHours < 1) return "Just now";
    if (diffInHours < 24) return `${diffInHours}h ago`;
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays}d ago`;
  };

  return (
    <DashboardLayout
      title="Review Applications"
      description="Approve developers to work on this issue"
    >
      <div className={styles.container}>
        <Button asChild variant="outline" style={{ marginBottom: "var(--space-4)" }}>
          <Link to={`/dashboard/projects/${issue.projectId}/issues`}>
            <ArrowLeft />
            Back to Issues
          </Link>
        </Button>

        <div className={styles.header}>
          <h2 className={styles.issueTitle}>{issue.title}</h2>
          <div className={styles.issueMeta}>
            <span>{issue.projectName}</span>
            <span>•</span>
            <span className={styles.bountyAmount}>${issue.bounty}</span>
            <span>•</span>
            <Badge>{issue.difficulty}</Badge>
          </div>
        </div>

        <div className={styles.statsBar}>
          <div className={styles.statCard}>
            <div className={styles.statLabel}>Total Applications</div>
            <div className={styles.statValue}>{applications.length}</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statLabel}>Pending Review</div>
            <div className={styles.statValue}>{pendingApps}</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statLabel}>Approved</div>
            <div className={styles.statValue}>{approvedApps}</div>
          </div>
        </div>

        {applications.length > 0 ? (
          <div className={styles.applicationsList}>
            {applications.map((application) => (
              <div key={application.id} className={styles.applicationCard}>
                <div className={styles.applicationHeader}>
                  <div className={styles.applicantInfo}>
                    <img
                      src={application.applicantAvatar}
                      alt={application.applicantName}
                      className={styles.applicantAvatar}
                    />
                    <div className={styles.applicantDetails}>
                      <h3 className={styles.applicantName}>{application.applicantName}</h3>
                      <div className={styles.applicantUsername}>@{application.githubUsername}</div>
                      <div className={styles.applicantExperience}>{application.experience}</div>
                    </div>
                  </div>
                  <div className={styles.applicationStatus}>
                    <Badge variant={getStatusVariant(application.status)}>
                      {application.status}
                    </Badge>
                  </div>
                </div>

                <div className={styles.section}>
                  <div className={styles.sectionLabel}>Why they want to work on this</div>
                  <div className={styles.sectionContent}>{application.reason}</div>
                </div>

                <div className={styles.section}>
                  <div className={styles.sectionLabel}>Estimated Time</div>
                  <div className={styles.sectionContent}>
                    <Clock style={{ width: 16, height: 16, display: "inline", marginRight: 6 }} />
                    {application.estimatedTime}
                  </div>
                </div>

                <div className={styles.applicationFooter}>
                  <div className={styles.appliedTime}>
                    Applied {formatTimeAgo(application.appliedAt)}
                  </div>
                  {application.status === "pending" && (
                    <div className={styles.applicationActions}>
                      <Button variant="outline" size="sm">
                        <XCircle />
                        Reject
                      </Button>
                      <Button size="sm">
                        <CheckCircle2 />
                        Approve
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className={styles.emptyState}>
            <Users className={styles.emptyIcon} />
            <h3 className={styles.emptyTitle}>No Applications Yet</h3>
            <p className={styles.emptyDescription}>
              Developers will see this issue and can apply to work on it
            </p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

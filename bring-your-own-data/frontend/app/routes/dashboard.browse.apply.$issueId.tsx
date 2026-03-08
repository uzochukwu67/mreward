import { Link, useParams } from "react-router";
import { ArrowLeft } from "lucide-react";
import { DashboardLayout } from "~/components/dashboard-layout";
import { Button } from "~/components/ui/button/button";
import { Badge } from "~/components/ui/badge/badge";
import { Label } from "~/components/ui/label/label";
import { Textarea } from "~/components/ui/textarea/textarea";
import { Input } from "~/components/ui/input/input";
import { mockBrowseIssues } from "~/data/mock-data";
import styles from "./dashboard.browse.apply.$issueId.module.css";

export default function ApplyToIssuePage() {
  const { issueId } = useParams();
  const issue = mockBrowseIssues.find((i) => i.id === issueId);

  if (!issue) {
    return (
      <DashboardLayout title="Issue Not Found" description="">
        <div>Issue not found</div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title="Apply to Issue"
      description="Tell the maintainer why you're the right person for this task"
    >
      <div className={styles.container}>
        <Button asChild variant="outline" style={{ marginBottom: "var(--space-4)" }}>
          <Link to="/dashboard/browse">
            <ArrowLeft />
            Back to Browse
          </Link>
        </Button>

        <div className={styles.issueCard}>
          <div className={styles.issueHeader}>
            <div style={{ flex: 1 }}>
              <h2 className={styles.issueTitle}>{issue.title}</h2>
              <div className={styles.issueProject}>{issue.repo}</div>
            </div>
            <div className={styles.bountyBadge}>${issue.bounty}</div>
          </div>

          <p className={styles.issueDescription}>{issue.description}</p>

          <div className={styles.issueTags}>
            <Badge>{issue.difficulty}</Badge>
            {issue.tags.map((tag) => (
              <Badge key={tag} variant="outline">
                {tag}
              </Badge>
            ))}
          </div>
        </div>

        <div className={styles.applicationForm}>
          <h3 className={styles.formTitle}>Application Form</h3>
          <p className={styles.formDescription}>
            Help the project maintainer understand your qualifications and approach to solving this issue.
          </p>

          <form className={styles.form}>
            <div>
              <Label htmlFor="reason">Why do you want to work on this issue?</Label>
              <Textarea
                id="reason"
                placeholder="Explain your interest in this issue and why you're a good fit..."
                rows={5}
              />
              <p className={styles.helpText}>
                Share your relevant experience, past work, or why this issue interests you
              </p>
            </div>

            <div>
              <Label htmlFor="approach">Your approach to solving this</Label>
              <Textarea
                id="approach"
                placeholder="Briefly describe how you plan to tackle this issue..."
                rows={5}
              />
              <p className={styles.helpText}>
                Optional: Outline your implementation strategy or technical approach
              </p>
            </div>

            <div>
              <Label htmlFor="experience">Relevant Experience</Label>
              <Textarea
                id="experience"
                placeholder="Summarize your relevant skills and experience..."
                rows={3}
              />
            </div>

            <div>
              <Label htmlFor="estimatedTime">Estimated Completion Time</Label>
              <Input
                id="estimatedTime"
                type="text"
                placeholder="e.g., 3-4 days, 1 week"
              />
              <p className={styles.helpText}>
                Give a realistic estimate based on your availability
              </p>
            </div>

            <div>
              <Label htmlFor="githubProfile">GitHub Profile</Label>
              <Input
                id="githubProfile"
                type="url"
                placeholder="https://github.com/yourusername"
              />
            </div>

            <div>
              <Label htmlFor="portfolio">Portfolio or Past Work (Optional)</Label>
              <Input
                id="portfolio"
                type="url"
                placeholder="https://yourportfolio.com"
              />
            </div>

            <div className={styles.formActions}>
              <Button asChild variant="outline">
                <Link to="/dashboard/browse">Cancel</Link>
              </Button>
              <Button type="submit">
                Submit Application
              </Button>
            </div>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
}

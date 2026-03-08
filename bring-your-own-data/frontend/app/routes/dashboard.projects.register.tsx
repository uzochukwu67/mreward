import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useForm } from "react-hook-form";
import { Github, GitBranch, Zap, Shield, Webhook, DollarSign, Loader2 } from "lucide-react";
import { DashboardLayout } from "~/components/dashboard-layout";
import { Button } from "~/components/ui/button/button";
import { Input } from "~/components/ui/input/input";
import { Label } from "~/components/ui/label/label";
import { Textarea } from "~/components/ui/textarea/textarea";
import { useWallet } from "~/hooks/use-wallet";
import { bountyApi } from "~/lib/api-client";
import { contractClient, parseContractError } from "~/lib/contract-client";
import { toast } from "sonner";
import styles from "./dashboard.projects.register.module.css";

interface FormData {
  repoUrl: string;
  issueNumber: string;
  description: string;
  fundingEth: string;
}

export default function RegisterProjectPage() {
  const navigate = useNavigate();
  const { isConnected, connect } = useWallet();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { register, handleSubmit, formState: { errors }, watch } = useForm<FormData>();
  const fundingEth = watch("fundingEth");

  // Parse GitHub repo URL to extract owner/repo
  function parseRepoUrl(url: string): { owner: string; repo: string } | null {
    // Match patterns like:
    // https://github.com/owner/repo
    // github.com/owner/repo
    // owner/repo
    const regex = /(?:github\.com[/:])([^/]+)\/([^/.]+)|^([^/]+)\/([^/.]+)$/;
    const match = url.match(regex);
    if (match) {
      return { owner: match[1] || match[3], repo: match[2] || match[4] };
    }
    return null;
  }

  async function onSubmit(data: FormData) {
    if (!isConnected) {
      toast.error("Please connect your wallet first");
      return;
    }

    setIsSubmitting(true);

    try {
      // Step 1: Parse the repo URL
      const parsed = parseRepoUrl(data.repoUrl);
      if (!parsed) {
        toast.error("Invalid GitHub repository URL");
        setIsSubmitting(false);
        return;
      }
      const repoId = `${parsed.owner}/${parsed.repo}`;

      // Step 2: Parse issue number
      const issueNumber = parseInt(data.issueNumber, 10);
      if (isNaN(issueNumber) || issueNumber <= 0) {
        toast.error("Invalid issue number");
        setIsSubmitting(false);
        return;
      }

      // Step 3: Convert ETH to cents for backend (approximate)
      // The backend stores amount in cents (USD), but contract uses ETH
      // For simplicity, we'll use a fixed ETH value and skip the backend conversion
      const amountCents = Math.round(parseFloat(data.fundingEth) * 100 * 3000); // ~$3000/ETH approximation

      // Step 4: Call backend to create bounty record
      toast.info("Creating bounty record...");
      const backendResponse = await bountyApi.createBounty({
        repoId,
        issueNumber,
        amountCents,
        currency: "usd",
      });

      // Step 5: Call smart contract with ETH
      toast.info("Please confirm the transaction in your wallet...");
      const ttlSeconds = 30 * 24 * 60 * 60; // 30 days
      const tx = await contractClient.createBounty(
        repoId,
        issueNumber,
        ttlSeconds,
        data.fundingEth
      );

      toast.info("Waiting for transaction confirmation...");
      await tx.wait();

      // Step 6: Confirm on-chain funding with backend
      await bountyApi.confirmOnchainFunding(backendResponse.bountyId, tx.hash);

      toast.success("Bounty created successfully!");
      navigate("/dashboard/projects");
    } catch (error: any) {
      console.error("Failed to create bounty:", error);
      toast.error(parseContractError(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <DashboardLayout
      title="Create Bounty"
      description="Fund a GitHub issue and pay developers when their PR is merged"
    >
      <div className={styles.container}>
        <div className={styles.card}>
          <div className={styles.intro}>
            <GitBranch className={styles.introIcon} />
            <h2 className={styles.introTitle}>Fund a GitHub Issue</h2>
            <p className={styles.introDescription}>
              Set a bounty for a GitHub issue. When a developer's PR is merged, 
              they'll automatically receive the payment.
            </p>
          </div>

          {/* Wallet Connection */}
          {!isConnected && (
            <div className={styles.walletSection}>
              <p>Please connect your wallet to create a bounty:</p>
              <Button onClick={() => connect()} className={styles.connectButton}>
                <Github />
                Connect Wallet
              </Button>
            </div>
          )}

          <form className={styles.form} onSubmit={handleSubmit(onSubmit)}>
            <div>
              <Label htmlFor="repoUrl">GitHub Repository URL</Label>
              <Input
                id="repoUrl"
                type="url"
                placeholder="https://github.com/owner/repository"
                disabled={!isConnected || isSubmitting}
                {...register("repoUrl", { 
                  required: "Repository URL is required",
                  pattern: {
                    value: /(?:github\.com[/:])?[^/]+\/[^/]+/,
                    message: "Invalid GitHub repository URL"
                  }
                })}
              />
              {errors.repoUrl && (
                <span className={styles.error}>{errors.repoUrl.message}</span>
              )}
            </div>

            <div>
              <Label htmlFor="issueNumber">GitHub Issue Number</Label>
              <Input
                id="issueNumber"
                type="number"
                placeholder="123"
                min="1"
                disabled={!isConnected || isSubmitting}
                {...register("issueNumber", { 
                  required: "Issue number is required",
                  min: { value: 1, message: "Issue number must be positive" }
                })}
              />
              {errors.issueNumber && (
                <span className={styles.error}>{errors.issueNumber.message}</span>
              )}
            </div>

            <div>
              <Label htmlFor="fundingEth">Bounty Amount (ETH)</Label>
              <Input
                id="fundingEth"
                type="number"
                placeholder="0.01"
                min="0.001"
                step="0.001"
                disabled={!isConnected || isSubmitting}
                {...register("fundingEth", { 
                  required: "Funding amount is required",
                  min: { value: 0.001, message: "Minimum bounty is 0.001 ETH" }
                })}
              />
              {errors.fundingEth && (
                <span className={styles.error}>{errors.fundingEth.message}</span>
              )}
              {fundingEth && parseFloat(fundingEth) > 0 && (
                <p className={styles.hint}>
                  ≈ ${(parseFloat(fundingEth) * 3000).toFixed(0)} USD (at ~$3000/ETH)
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="description">Issue Description (optional)</Label>
              <Textarea
                id="description"
                placeholder="Add details about what needs to be done..."
                rows={3}
                disabled={!isConnected || isSubmitting}
                {...register("description")}
              />
            </div>

            <div className={styles.features}>
              <div className={styles.feature}>
                <Zap className={styles.featureIcon} />
                <div className={styles.featureContent}>
                  <div className={styles.featureTitle}>Auto-Payment</div>
                  <div className={styles.featureDescription}>
                    Payments trigger automatically when PRs are merged
                  </div>
                </div>
              </div>

              <div className={styles.feature}>
                <Shield className={styles.featureIcon} />
                <div className={styles.featureContent}>
                  <div className={styles.featureTitle}>Secure Escrow</div>
                  <div className={styles.featureDescription}>
                    Funds held safely until work is verified
                  </div>
                </div>
              </div>

              <div className={styles.feature}>
                <Webhook className={styles.featureIcon} />
                <div className={styles.featureContent}>
                  <div className={styles.featureTitle}>GitHub Integration</div>
                  <div className={styles.featureDescription}>
                    Real-time sync with your repository
                  </div>
                </div>
              </div>
            </div>

            <div className={styles.formActions}>
              <Button 
                asChild 
                variant="outline"
                type="button"
                disabled={isSubmitting}
              >
                <Link to="/dashboard/projects">Cancel</Link>
              </Button>
              <Button 
                type="submit"
                disabled={!isConnected || isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="animate-spin" />
                    Creating Bounty...
                  </>
                ) : (
                  <>
                    <DollarSign />
                    Create Bounty ({fundingEth || "0"} ETH)
                  </>
                )}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
}

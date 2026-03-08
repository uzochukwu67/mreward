import type { Route } from "./+types/dashboard.settings";
import { DashboardLayout } from "~/components/dashboard-layout";
import { Button } from "~/components/ui/button/button";
import { Input } from "~/components/ui/input/input";
import { Label } from "~/components/ui/label/label";
import { Card } from "~/components/ui/card/card";
import { useState } from "react";
import { developerApi } from "~/lib/api-client";
import { toast } from "sonner";
import { useWallet } from "~/hooks/use-wallet";
import styles from "./dashboard.settings.module.css";

export function meta({}: Route.MetaArgs) {
  return [{ title: "Settings - MergeReward" }];
}

export default function Settings() {
  const { address, isConnected } = useWallet();
  const [walletAddress, setWalletAddress] = useState(address || "");
  const [isSaving, setIsSaving] = useState(false);

  async function handleSaveWallet() {
    if (!walletAddress || !walletAddress.match(/^0x[a-fA-F0-9]{40}$/)) {
      toast.error("Please enter a valid Ethereum address");
      return;
    }

    try {
      setIsSaving(true);
      await developerApi.updateWallet(walletAddress);
      toast.success("Wallet address saved successfully");
    } catch (error: any) {
      toast.error(error.message || "Failed to save wallet address");
    } finally {
      setIsSaving(false);
    }
  }

  function handleUseConnectedWallet() {
    if (isConnected && address) {
      setWalletAddress(address);
    }
  }

  return (
    <DashboardLayout title="Settings" description="Manage your account and preferences">
      <div style={{ maxWidth: "600px" }}>
        <Card style={{ padding: "var(--space-6)" }}>
          <h2 style={{ fontSize: "20px", fontWeight: 600, marginBottom: "var(--space-4)" }}>
            Wallet Configuration
          </h2>

          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
            <div>
              <Label htmlFor="wallet">Ethereum Wallet Address</Label>
              <div style={{ display: "flex", gap: "var(--space-2)", marginTop: "var(--space-2)" }}>
                <Input
                  id="wallet"
                  type="text"
                  placeholder="0x..."
                  value={walletAddress}
                  onChange={(e) => setWalletAddress(e.target.value)}
                  style={{ flex: 1 }}
                />
                {isConnected && (
                  <Button variant="outline" onClick={handleUseConnectedWallet}>
                    Use Connected
                  </Button>
                )}
              </div>
              <div style={{ fontSize: "12px", color: "var(--color-neutral-11)", marginTop: "var(--space-2)" }}>
                This address will receive your on-chain earnings when you withdraw
              </div>
            </div>

            <Button onClick={handleSaveWallet} disabled={isSaving}>
              {isSaving ? "Saving..." : "Save Wallet Address"}
            </Button>
          </div>
        </Card>

        <Card style={{ padding: "var(--space-6)", marginTop: "var(--space-5)" }}>
          <h2 style={{ fontSize: "20px", fontWeight: 600, marginBottom: "var(--space-4)" }}>
            GitHub Account
          </h2>

          <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 500 }}>john@example.com</div>
              <div style={{ fontSize: "14px", color: "var(--color-neutral-11)" }}>Connected via GitHub OAuth</div>
            </div>
            <Button variant="outline">Disconnect</Button>
          </div>
        </Card>

        <Card style={{ padding: "var(--space-6)", marginTop: "var(--space-5)" }}>
          <h2 style={{ fontSize: "20px", fontWeight: 600, marginBottom: "var(--space-2)" }}>
            Payment Mode
          </h2>
          <div style={{ fontSize: "14px", color: "var(--color-neutral-11)", marginBottom: "var(--space-4)" }}>
            Current mode: <strong>On-Chain</strong>
          </div>
          <div style={{ 
            padding: "var(--space-4)", 
            background: "var(--color-accent-3)", 
            border: "1px solid var(--color-accent-6)", 
            borderRadius: "var(--radius-2)"
          }}>
            <div style={{ fontSize: "14px", color: "var(--color-accent-11)" }}>
              You'll receive ETH directly to your wallet when PRs are merged. Withdraw anytime with no fees.
            </div>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
}

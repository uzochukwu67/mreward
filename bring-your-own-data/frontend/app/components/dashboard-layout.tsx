import { Link, useLocation } from "react-router";
import { GitBranch, LayoutDashboard, GitCommit, DollarSign, Briefcase, Search, Settings } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "~/components/ui/avatar/avatar";
import styles from "./dashboard-layout.module.css";
import classNames from "classnames";
import { WalletConnectButton } from "./wallet-connect-button";
import { BalanceCard } from "./balance-card";
import { useCurrentUser } from "~/hooks/use-current-user";

interface DashboardLayoutProps {
  children: React.ReactNode;
  /**
   * The title of the current page
   * @important
   */
  title: string;
  /**
   * Optional description for the current page
   */
  description?: string;
}

export function DashboardLayout({ children, title, description }: DashboardLayoutProps) {
  const location = useLocation();
  const { user } = useCurrentUser();

  const navItems = [
    { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/dashboard/projects", label: "My Projects", icon: GitBranch },
    { to: "/dashboard/commits", label: "Commits", icon: GitCommit },
    { to: "/dashboard/earnings", label: "Points Earned", icon: DollarSign },
    { to: "/dashboard/gigs", label: "Active Love", icon: Briefcase },
    { to: "/dashboard/browse", label: "Browse Issues", icon: Search },
    { to: "/dashboard/settings", label: "Settings", icon: Settings },
  ];

  return (
    <div className={styles.layout}>
      <aside className={styles.sidebar}>
        <div className={styles.sidebarHeader}>
          <Link to="/dashboard" className={styles.logo}>
            <GitBranch className={styles.logoIcon} />
            <span>MergeReward</span>
          </Link>
        </div>

        <nav className={styles.nav}>
          <ul className={styles.navList}>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.to;
              return (
                <li key={item.to} className={styles.navItem}>
                  <Link
                    to={item.to}
                    className={classNames(styles.navLink, {
                      [styles.navLinkActive]: isActive,
                    })}
                  >
                    <Icon className={styles.navIcon} />
                    <span>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className={styles.sidebarFooter}>
          <div style={{ marginBottom: "var(--space-4)" }}>
            <BalanceCard />
          </div>
          <div style={{ marginBottom: "var(--space-3)", width: "100%" }}>
            <WalletConnectButton />
          </div>
          <div className={styles.userCard}>
            <Avatar>
              {user?.githubLogin && (
                <AvatarImage src={`https://github.com/${user.githubLogin}.png?size=100`} />
              )}
              <AvatarFallback>
                {user?.githubLogin?.slice(0, 2).toUpperCase() ?? "??"}
              </AvatarFallback>
            </Avatar>
            <div className={styles.userInfo}>
              <div className={styles.userName}>{user?.githubLogin ?? "..."}</div>
              <div className={styles.userEmail}>
                {user ? `@${user.githubLogin}` : "Loading..."}
              </div>
            </div>
          </div>
        </div>
      </aside>

      <main className={styles.main}>
        <div className={styles.header}>
          <h1 className={styles.pageTitle}>{title}</h1>
          {description && <p className={styles.pageDescription}>{description}</p>}
        </div>
        {children}
      </main>
    </div>
  );
}

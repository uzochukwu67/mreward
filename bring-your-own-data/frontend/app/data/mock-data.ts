export interface Commit {
  id: string;
  repo: string;
  message: string;
  author: string;
  date: string;
  reward: number;
  status: "pending" | "approved" | "paid";
  prNumber: number;
}

export interface Earning {
  id: string;
  date: string;
  amount: number;
  source: string;
  type: "bounty" | "pr-reward" | "sponsorship";
  status: "pending" | "completed";
}

export interface ActiveGig {
  id: string;
  title: string;
  repo: string;
  bounty: number;
  difficulty: "easy" | "medium" | "hard";
  description: string;
  tags: string[];
  claimedBy?: string;
  deadline?: string;
}

export interface Repository {
  id: string;
  name: string;
  owner: string;
  description: string;
  stars: number;
  totalBounties: number;
  activeBounties: number;
}

export const mockCommits: Commit[] = [
  {
    id: "1",
    repo: "acme-corp/payment-gateway",
    message: "Fix: Resolve race condition in payment processing",
    author: "johndoe",
    date: "2024-01-15T10:30:00Z",
    reward: 50,
    status: "paid",
    prNumber: 234,
  },
  {
    id: "2",
    repo: "techstart/api-service",
    message: "Feature: Add webhook retry mechanism",
    author: "johndoe",
    date: "2024-01-14T14:20:00Z",
    reward: 75,
    status: "approved",
    prNumber: 156,
  },
  {
    id: "3",
    repo: "opensource/dashboard",
    message: "Refactor: Optimize database queries",
    author: "johndoe",
    date: "2024-01-13T09:15:00Z",
    reward: 30,
    status: "pending",
    prNumber: 89,
  },
  {
    id: "4",
    repo: "devtools/cli-helper",
    message: "Docs: Update installation guide",
    author: "johndoe",
    date: "2024-01-12T16:45:00Z",
    reward: 20,
    status: "paid",
    prNumber: 45,
  },
];

export const mockEarnings: Earning[] = [
  {
    id: "1",
    date: "2024-01-15",
    amount: 50,
    source: "acme-corp/payment-gateway #234",
    type: "bounty",
    status: "completed",
  },
  {
    id: "2",
    date: "2024-01-14",
    amount: 75,
    source: "techstart/api-service #156",
    type: "pr-reward",
    status: "pending",
  },
  {
    id: "3",
    date: "2024-01-12",
    amount: 20,
    source: "devtools/cli-helper #45",
    type: "bounty",
    status: "completed",
  },
  {
    id: "4",
    date: "2024-01-10",
    amount: 100,
    source: "Monthly sponsorship",
    type: "sponsorship",
    status: "completed",
  },
  {
    id: "5",
    date: "2024-01-08",
    amount: 40,
    source: "startup/mobile-app #78",
    type: "pr-reward",
    status: "completed",
  },
];

export const mockActiveGigs: ActiveGig[] = [
  {
    id: "1",
    title: "Fix authentication bug in login flow",
    repo: "acme-corp/auth-service",
    bounty: 80,
    difficulty: "medium",
    description: "Users are experiencing intermittent login failures. Need to investigate and fix the root cause.",
    tags: ["bug", "authentication", "urgent"],
    claimedBy: "johndoe",
    deadline: "2024-01-20",
  },
  {
    id: "2",
    title: "Implement dark mode toggle",
    repo: "startup/dashboard-ui",
    bounty: 60,
    difficulty: "easy",
    description: "Add a dark mode toggle to the user settings page with persistent preference storage.",
    tags: ["feature", "ui", "css"],
    claimedBy: "johndoe",
  },
  {
    id: "3",
    title: "Optimize API response time",
    repo: "techcorp/backend-api",
    bounty: 120,
    difficulty: "hard",
    description: "Current API endpoints are slow. Need performance profiling and optimization.",
    tags: ["performance", "backend", "database"],
    claimedBy: "johndoe",
    deadline: "2024-01-25",
  },
];

export const mockBrowseIssues: ActiveGig[] = [
  {
    id: "4",
    title: "Add export to CSV functionality",
    repo: "datatools/analytics",
    bounty: 45,
    difficulty: "easy",
    description: "Users need to export their analytics data to CSV format.",
    tags: ["feature", "data", "export"],
  },
  {
    id: "5",
    title: "Fix memory leak in worker process",
    repo: "enterprise/queue-system",
    bounty: 150,
    difficulty: "hard",
    description: "Worker processes are consuming increasing memory over time. Critical production issue.",
    tags: ["bug", "critical", "performance"],
    deadline: "2024-01-18",
  },
  {
    id: "6",
    title: "Implement email notification system",
    repo: "saas/notification-service",
    bounty: 90,
    difficulty: "medium",
    description: "Build an email notification system with template support and scheduling.",
    tags: ["feature", "email", "backend"],
  },
  {
    id: "7",
    title: "Update documentation for v2 API",
    repo: "opensource/api-docs",
    bounty: 35,
    difficulty: "easy",
    description: "API documentation needs to be updated to reflect v2 changes.",
    tags: ["documentation", "api"],
  },
  {
    id: "8",
    title: "Add multi-language support",
    repo: "global/web-app",
    bounty: 100,
    difficulty: "medium",
    description: "Implement i18n support for English, French, and Spanish.",
    tags: ["feature", "i18n", "frontend"],
  },
];

export interface Project {
  id: string;
  name: string;
  owner: string;
  description: string;
  githubUrl: string;
  stars: number;
  totalBounties: number;
  activeBounties: number;
  totalFunding: number;
  connectedAt: string;
  status: "active" | "paused";
}

export interface Issue {
  id: string;
  projectId: string;
  projectName: string;
  title: string;
  description: string;
  bounty: number;
  difficulty: "easy" | "medium" | "hard";
  tags: string[];
  status: "open" | "claimed" | "in-progress" | "completed" | "closed";
  githubIssueNumber: number;
  createdAt: string;
  claimedBy?: string;
  applications: number;
  deadline?: string;
}

export interface Application {
  id: string;
  issueId: string;
  issueTitle: string;
  projectName: string;
  applicantId: string;
  applicantName: string;
  applicantAvatar: string;
  githubUsername: string;
  reason: string;
  experience: string;
  estimatedTime: string;
  appliedAt: string;
  status: "pending" | "approved" | "rejected";
  bounty: number;
}

export const mockRepositories: Repository[] = [
  {
    id: "1",
    name: "payment-gateway",
    owner: "acme-corp",
    description: "Secure payment processing gateway",
    stars: 1234,
    totalBounties: 5400,
    activeBounties: 8,
  },
  {
    id: "2",
    name: "api-service",
    owner: "techstart",
    description: "RESTful API service framework",
    stars: 856,
    totalBounties: 3200,
    activeBounties: 5,
  },
  {
    id: "3",
    name: "dashboard",
    owner: "opensource",
    description: "Modern admin dashboard template",
    stars: 2341,
    totalBounties: 1800,
    activeBounties: 12,
  },
];

export const mockProjects: Project[] = [
  {
    id: "1",
    name: "payment-gateway",
    owner: "acme-corp",
    description: "Secure payment processing gateway with multi-currency support",
    githubUrl: "https://github.com/acme-corp/payment-gateway",
    stars: 1234,
    totalBounties: 5400,
    activeBounties: 8,
    totalFunding: 2500,
    connectedAt: "2023-12-01T10:00:00Z",
    status: "active",
  },
  {
    id: "2",
    name: "api-service",
    owner: "techstart",
    description: "RESTful API service framework for rapid development",
    githubUrl: "https://github.com/techstart/api-service",
    stars: 856,
    totalBounties: 3200,
    activeBounties: 5,
    totalFunding: 1800,
    connectedAt: "2023-11-15T14:30:00Z",
    status: "active",
  },
];

export const mockIssues: Issue[] = [
  {
    id: "1",
    projectId: "1",
    projectName: "acme-corp/payment-gateway",
    title: "Fix authentication bug in login flow",
    description: "Users are experiencing intermittent login failures. Need to investigate and fix the root cause in the OAuth implementation.",
    bounty: 80,
    difficulty: "medium",
    tags: ["bug", "authentication", "urgent"],
    status: "claimed",
    githubIssueNumber: 142,
    createdAt: "2024-01-10T09:00:00Z",
    claimedBy: "johndoe",
    applications: 5,
    deadline: "2024-01-20",
  },
  {
    id: "2",
    projectId: "1",
    projectName: "acme-corp/payment-gateway",
    title: "Add Stripe webhook validation",
    description: "Implement proper webhook signature validation for incoming Stripe events to ensure security.",
    bounty: 120,
    difficulty: "hard",
    tags: ["feature", "security", "payment"],
    status: "open",
    githubIssueNumber: 156,
    createdAt: "2024-01-12T11:30:00Z",
    applications: 8,
  },
  {
    id: "3",
    projectId: "2",
    projectName: "techstart/api-service",
    title: "Implement rate limiting middleware",
    description: "Add configurable rate limiting to prevent API abuse. Should support different limits per endpoint.",
    bounty: 95,
    difficulty: "medium",
    tags: ["feature", "middleware", "security"],
    status: "open",
    githubIssueNumber: 89,
    createdAt: "2024-01-11T16:00:00Z",
    applications: 3,
  },
  {
    id: "4",
    projectId: "1",
    projectName: "acme-corp/payment-gateway",
    title: "Update API documentation",
    description: "Documentation needs to be updated to reflect recent v2.0 changes in the payment endpoints.",
    bounty: 40,
    difficulty: "easy",
    tags: ["documentation", "api"],
    status: "open",
    githubIssueNumber: 178,
    createdAt: "2024-01-14T08:00:00Z",
    applications: 2,
  },
];

export const mockApplications: Application[] = [
  {
    id: "1",
    issueId: "2",
    issueTitle: "Add Stripe webhook validation",
    projectName: "acme-corp/payment-gateway",
    applicantId: "user1",
    applicantName: "Sarah Chen",
    applicantAvatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop",
    githubUsername: "sarahchen",
    reason: "I have 3 years of experience with Stripe integrations and have implemented similar webhook validation in production systems. I recently completed a payment gateway project for an e-commerce platform.",
    experience: "Senior Backend Developer with expertise in payment systems",
    estimatedTime: "3-4 days",
    appliedAt: "2024-01-13T10:00:00Z",
    status: "pending",
    bounty: 120,
  },
  {
    id: "2",
    issueId: "2",
    issueTitle: "Add Stripe webhook validation",
    projectName: "acme-corp/payment-gateway",
    applicantId: "user2",
    applicantName: "Marcus Johnson",
    applicantAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop",
    githubUsername: "marcusj",
    reason: "I've worked with Stripe's webhook system extensively and understand the security implications. I can also add comprehensive tests to ensure the validation works correctly.",
    experience: "Full-stack developer, contributed to 15+ open source projects",
    estimatedTime: "2-3 days",
    appliedAt: "2024-01-13T14:30:00Z",
    status: "pending",
    bounty: 120,
  },
  {
    id: "3",
    issueId: "3",
    issueTitle: "Implement rate limiting middleware",
    projectName: "techstart/api-service",
    applicantId: "user3",
    applicantName: "Amara Okafor",
    applicantAvatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100&h=100&fit=crop",
    githubUsername: "amaraok",
    reason: "Rate limiting is crucial for API security. I've implemented similar middleware using Redis for a high-traffic API handling 10M+ requests/day.",
    experience: "Backend Engineer specializing in API infrastructure",
    estimatedTime: "4-5 days",
    appliedAt: "2024-01-12T09:15:00Z",
    status: "pending",
    bounty: 95,
  },
  {
    id: "4",
    issueId: "2",
    issueTitle: "Add Stripe webhook validation",
    projectName: "acme-corp/payment-gateway",
    applicantId: "user4",
    applicantName: "David Kim",
    applicantAvatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100&h=100&fit=crop",
    githubUsername: "davidk",
    reason: "I'm the maintainer of a popular open-source library for webhook processing. This task aligns perfectly with my expertise.",
    experience: "Open source maintainer, payment systems specialist",
    estimatedTime: "2 days",
    appliedAt: "2024-01-14T11:00:00Z",
    status: "approved",
    bounty: 120,
  },
];

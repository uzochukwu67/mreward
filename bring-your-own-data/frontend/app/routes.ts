import { type RouteConfig, index, prefix, route } from "@react-router/dev/routes";

const devRoutes = import.meta.env.DEV ? prefix("dev", [route("components", "dev/components.tsx")]) : [];

export default [
  index("routes/landing.tsx"),
  route("auth", "routes/auth.tsx"),
  route("dashboard", "routes/dashboard.tsx"),
  route("dashboard/projects", "routes/dashboard.projects.tsx"),
  route("dashboard/projects/register", "routes/dashboard.projects.register.tsx"),
  route("dashboard/projects/:projectId/issues", "routes/dashboard.projects.$projectId.issues.tsx"),
  route("dashboard/issues/:issueId/applications", "routes/dashboard.issues.$issueId.applications.tsx"),
  route("dashboard/browse/apply/:issueId", "routes/dashboard.browse.apply.$issueId.tsx"),
  route("dashboard/commits", "routes/dashboard.commits.tsx"),
  route("dashboard/earnings", "routes/dashboard.earnings.tsx"),
  route("dashboard/gigs", "routes/dashboard.gigs.tsx"),
  route("dashboard/browse", "routes/dashboard.browse.tsx"),
  route("dashboard/settings", "routes/dashboard.settings.tsx"),
  ...devRoutes,
] satisfies RouteConfig;

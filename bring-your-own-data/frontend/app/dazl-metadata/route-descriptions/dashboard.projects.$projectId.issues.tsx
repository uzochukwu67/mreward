import { mockProjects } from "~/data/mock-data";

interface SuggestedRoute {
  title: string;
  uri: string;
}

interface RouteDescription {
  suggestedRoutes: SuggestedRoute[];
  itemTitle: string;
}

export function getRouteDescription(): RouteDescription {
  return {
    suggestedRoutes: mockProjects.map((project) => ({
      title: `${project.owner}/${project.name}`,
      uri: `/dashboard/projects/${project.id}/issues`,
    })),
    itemTitle: "Project Issues",
  };
}

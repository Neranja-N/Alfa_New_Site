import type { Metadata } from "next";
import { apiFetch } from "@/lib/api";
import type { Project } from "@/types";
import { ProjectsShowcaseClient } from "@/components/projects/ProjectsShowcaseClient";

export const metadata: Metadata = {
  title: "Engineering Projects Portfolio | Alfa Energy Tech Sri Lanka",
  description:
    "Explore Alfa Energy Tech's mission-critical UPS, Isolation Transformer, Solar PV, and HVAC engineering installations across hospitals, utilities, BPOs, and enterprises in Sri Lanka.",
};

export const revalidate = 30;

export default async function ProjectsPage() {
  let projects: Project[] = [];
  let categories: Array<{ category: string; count: number }> = [];

  try {
    const res = await apiFetch<{
      projects: Project[];
      categories: Array<{ category: string; count: number }>;
    }>("/projects", { revalidate: 30 });
    projects = res.projects || [];
    categories = res.categories || [];
  } catch {
    // Graceful fallback if API temporarily unavailable
  }

  return <ProjectsShowcaseClient initialProjects={projects} categories={categories} />;
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { apiFetch } from "@/lib/api";
import type { Project } from "@/types";
import { ProjectDetailClient } from "@/components/projects/ProjectDetailClient";

export const revalidate = 30;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const res = await apiFetch<{ project: Project }>(`/projects/${slug}`, { revalidate: 30 });
    return {
      title: res.project.seo_title || `${res.project.title} | Alfa Energy Projects`,
      description: res.project.seo_description || res.project.summary || undefined,
    };
  } catch {
    return { title: "Project Case Study | Alfa Energy Tech" };
  }
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  let project: Project | null = null;
  let related: Project[] = [];

  try {
    const res = await apiFetch<{ project: Project; related: Project[] }>(`/projects/${slug}`, {
      revalidate: 30,
    });
    project = res.project;
    related = res.related || [];
  } catch {
    notFound();
  }

  if (!project) notFound();

  return <ProjectDetailClient project={project} related={related} />;
}

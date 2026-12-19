import type { Metadata } from "next";
import { apiFetch } from "@/lib/api";
import { BlackWhiteSitePreview } from "@/components/testui/BlackWhiteSitePreview";
import type { BlogPost, Category, Product, Project } from "@/types";

export const metadata: Metadata = {
  title: "Full-Page Black & White Mixed UI Preview | Alfa Energy Tech",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

interface HomePayload {
  categories: Category[];
  featured_products: Product[];
  best_sellers: Product[];
  latest_posts: BlogPost[];
}

export default async function TestBwPage() {
  let categories: Category[] = [];
  let products: Product[] = [];
  let projects: Project[] = [];
  let posts: BlogPost[] = [];

  try {
    const [home, projRes] = await Promise.all([
      apiFetch<HomePayload>("/home", { revalidate: 0 }),
      apiFetch<{ data: Project[] }>("/projects", { revalidate: 0 }).catch(() => ({ data: [] })),
    ]);
    categories = home.categories ?? [];
    const seen = new Set<number>();
    products = [...(home.featured_products ?? []), ...(home.best_sellers ?? [])].filter((p) => {
      if (seen.has(p.id)) return false;
      seen.add(p.id);
      return true;
    });
    projects = projRes.data ?? [];
    posts = home.latest_posts ?? [];
  } catch {
    // Graceful fallback
  }

  return (
    <BlackWhiteSitePreview
      categories={categories}
      products={products}
      projects={projects}
      posts={posts}
    />
  );
}

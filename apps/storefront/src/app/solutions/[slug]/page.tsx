import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { apiFetch, SITE_URL } from "@/lib/api";
import { ALL_SOLUTIONS, getSolutionBySlug } from "@/data/solutions";
import { SolutionDetailClient } from "@/components/solutions/SolutionDetailClient";
import type { Product, Project } from "@/types";

export const revalidate = 60;

export function generateStaticParams() {
  return ALL_SOLUTIONS.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const solution = getSolutionBySlug(slug);
  if (!solution) {
    return { title: "Solution Not Found" };
  }

  return {
    title: solution.seoTitle,
    description: solution.seoDescription,
    keywords: solution.keywords,
    alternates: {
      canonical: `${SITE_URL}/solutions/${solution.slug}`,
    },
    openGraph: {
      type: "website",
      url: `${SITE_URL}/solutions/${solution.slug}`,
      title: solution.seoTitle,
      description: solution.seoDescription,
      siteName: "Alfa Energy Tech",
    },
    twitter: {
      card: "summary_large_image",
      title: solution.seoTitle,
      description: solution.seoDescription,
    },
  };
}

export default async function SolutionDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const solution = getSolutionBySlug(slug);
  if (!solution) {
    notFound();
  }

  let products: Product[] = [];
  let relatedProjects: Project[] = [];

  try {
    const [prodRes, projRes] = await Promise.all([
      solution.categorySlug
        ? apiFetch<{ data: Product[] }>(
            `/products?category=${encodeURIComponent(solution.categorySlug)}&per_page=40`,
            { revalidate: 60 }
          ).catch(() => ({ data: [] }))
        : Promise.resolve({ data: [] }),
      apiFetch<{ projects?: Project[]; data?: Project[] }>("/projects", { revalidate: 60 }).catch(
        () => ({ projects: [] as Project[], data: [] as Project[] })
      ),
    ]);

    const rawProducts = prodRes.data ?? [];
    if (solution.topologyFilter) {
      products = rawProducts.filter((p) => {
        const topo = p.filter_attributes?.topology;
        if (topo) return topo === solution.topologyFilter;
        const hay = `${p.name} ${(p.tags || []).join(" ")}`.toLowerCase();
        return solution.topologyFilter === "Line-Interactive UPS"
          ? /line[- ]?interactive|sline/.test(hay)
          : /online/.test(hay) && !/line[- ]?interactive/.test(hay);
      });
    } else {
      products = rawProducts;
    }
    const allProjects: Project[] = projRes.projects ?? projRes.data ?? [];
    if (solution.relatedProjectSlugs.length > 0) {
      relatedProjects = solution.relatedProjectSlugs
        .map((s) => allProjects.find((p) => p.slug === s))
        .filter((p): p is Project => Boolean(p));
    }
  } catch {
    // Graceful empty fallback if API is unreachable during build
  }

  // Structured JSON-LD (Service + BreadcrumbList + FAQPage) for Google rich results
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: solution.title,
      description: solution.seoDescription,
      provider: {
        "@type": "Organization",
        name: "Alfa Energy Tech (Pvt) Ltd",
        url: SITE_URL,
        telephone: "+94 11 244 9944",
      },
      areaServed: { "@type": "Country", name: "Sri Lanka" },
      url: `${SITE_URL}/solutions/${solution.slug}`,
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: solution.parentSolution
        ? [
            { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
            {
              "@type": "ListItem",
              position: 2,
              name: solution.parentSolution.title,
              item: `${SITE_URL}/solutions/${solution.parentSolution.slug}`,
            },
            {
              "@type": "ListItem",
              position: 3,
              name: solution.title,
              item: `${SITE_URL}/solutions/${solution.slug}`,
            },
          ]
        : [
            { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
            {
              "@type": "ListItem",
              position: 2,
              name: solution.title,
              item: `${SITE_URL}/solutions/${solution.slug}`,
            },
          ],
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: solution.faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.answer,
        },
      })),
    },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <SolutionDetailClient
        solution={solution}
        products={products}
        relatedProjects={relatedProjects}
      />
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock, Calendar } from "lucide-react";
import { apiFetch, mediaUrl, SITE_URL } from "@/lib/api";
import type { BlogPost } from "@/types";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const { post } = await apiFetch<{ post: BlogPost }>(`/blog/${slug}`, { revalidate: 120 });
    return {
      title: post.seo_title || post.title,
      description: post.seo_description || post.excerpt || post.title,
      alternates: { canonical: `${SITE_URL}/blog/${post.slug}` },
      openGraph: {
        type: "article",
        title: post.title,
        description: post.excerpt || post.title,
        images: post.featured_image ? [{ url: mediaUrl(post.featured_image) }] : [],
      },
    };
  } catch {
    return { title: "Article Not Found" };
  }
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  let data: { post: BlogPost; related: BlogPost[] };
  try {
    data = await apiFetch<{ post: BlogPost; related: BlogPost[] }>(`/blog/${slug}`, { revalidate: 120 });
  } catch {
    notFound();
  }

  const { post, related } = data;
  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    datePublished: post.published_at,
    image: post.featured_image ? [mediaUrl(post.featured_image)] : undefined,
    publisher: { "@type": "Organization", name: "Alfa Energy Tech (Pvt) Ltd" },
  };

  return (
    <article className="mx-auto max-w-4xl px-4 sm:px-6 py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }} />

      <Link href="/blog" className="inline-flex items-center gap-2 text-xs font-semibold text-amber-400 hover:underline mb-6">
        <ArrowLeft className="h-4 w-4" /> Back to Knowledge Hub
      </Link>

      <div className="glass-panel rounded-3xl overflow-hidden">
        {post.featured_image && (
          <div className="h-64 sm:h-96 w-full bg-slate-900">
            <img src={mediaUrl(post.featured_image)} alt={post.title} className="h-full w-full object-cover" />
          </div>
        )}

        <div className="p-6 sm:p-10 space-y-6">
          <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-slate-400">
            <span className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-3 py-1 text-emerald-300">
              {post.category}
            </span>
            <span className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-amber-400" />
              {new Date(post.published_at).toLocaleDateString("en-LK", { year: "numeric", month: "long", day: "numeric" })}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-emerald-400" />
              {post.reading_time_min} min read
            </span>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white leading-tight">
            {post.title}
          </h1>

          <div
            className="alfa-prose"
            dangerouslySetInnerHTML={{ __html: post.content || "" }}
          />

          {post.gallery && post.gallery.length > 0 && (
            <div className="pt-6 border-t border-white/10 space-y-4">
              <div className="font-mono text-xs uppercase tracking-[0.2em] text-emerald-400">
                Reference Diagrams &amp; Visual Gallery
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {post.gallery.map((imgUrl, idx) => (
                  <a
                    key={`${imgUrl}-${idx}`}
                    href={mediaUrl(imgUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group overflow-hidden rounded-2xl border border-white/12 bg-[#060b18] aspect-[16/10] block"
                  >
                    <img
                      src={mediaUrl(imgUrl)}
                      alt={`${post.title} reference ${idx + 1}`}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </a>
                ))}
              </div>
            </div>
          )}

          {post.tags && post.tags.length > 0 && (
            <div className="pt-4 border-t border-white/10 flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-white/12 bg-white/[0.04] px-3 py-1 text-xs text-slate-300"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <div className="mt-12">
          <h2 className="font-display text-xl font-bold text-white mb-5">More from Alfa Energy Tech</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {related.map((r) => (
              <Link key={r.id} href={`/blog/${r.slug}`} className="glass-card rounded-2xl p-4 space-y-2">
                <div className="text-[11px] font-mono text-emerald-400">{r.category}</div>
                <div className="font-display text-sm font-bold text-white line-clamp-2">{r.title}</div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </article>
  );
}

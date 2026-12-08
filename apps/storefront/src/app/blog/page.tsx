import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Clock, BookOpen } from "lucide-react";
import { apiFetch, mediaUrl } from "@/lib/api";
import type { BlogPost } from "@/types";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Knowledge Hub & Power Engineering Blog",
  description:
    "Technical guides, battery recycling programs, UPS backup duration tests, and Alfa Energy Tech news from Sri Lanka.",
};

export default async function BlogIndexPage() {
  let posts: BlogPost[] = [];
  try {
    const res = await apiFetch<{ data: BlogPost[] }>("/blog", { revalidate: 120 });
    posts = res.data || [];
  } catch {
    posts = [];
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-10">
      <div className="glass-panel rounded-3xl p-6 sm:p-10 mb-10">
        <div className="text-xs font-mono uppercase tracking-[0.22em] text-amber-400 mb-2">
          Alfa Energy Tech Editorial
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-white flex items-center gap-3">
          <BookOpen className="h-8 w-8 text-amber-400" />
          Power Engineering Knowledge Hub
        </h1>
        <p className="mt-2 text-sm text-slate-400 max-w-2xl">
          Backup runtime engineering, VRLA battery lifecycle insights, sustainability initiatives, and community power partnerships across Sri Lanka.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {posts.map((post) => (
          <Link
            key={post.id}
            href={`/blog/${post.slug}`}
            className="glass-card rounded-3xl overflow-hidden flex flex-col group"
          >
            <div className="h-52 w-full bg-slate-900 overflow-hidden">
              <img
                src={mediaUrl(post.featured_image)}
                alt={post.title}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <div className="p-6 flex-1 flex flex-col">
              <div className="flex items-center justify-between text-xs font-mono mb-3">
                <span className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-emerald-300">
                  {post.category}
                </span>
                <span className="flex items-center gap-1 text-slate-400">
                  <Clock className="h-3.5 w-3.5" /> {post.reading_time_min} min
                </span>
              </div>
              <h2 className="font-display text-xl font-bold text-white group-hover:text-amber-300 transition line-clamp-2">
                {post.title}
              </h2>
              <p className="mt-2.5 text-sm text-slate-400 line-clamp-3 leading-relaxed">{post.excerpt}</p>
              <div className="mt-auto pt-5 text-xs font-semibold text-amber-400 flex items-center gap-1.5">
                Read Full Article <ArrowRight className="h-4 w-4" />
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

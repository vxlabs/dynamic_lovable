import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getCollection, orderBy } from "@/lib/firestore";
import SEOHead from "@/components/SEOHead";
import { Badge } from "@/components/ui/badge";
import { PenSquare, ArrowRight } from "lucide-react";
import type { Blog } from "@/types";

const BlogList = () => {
  const [blogs, setBlogs] = useState<(Blog & { id: string })[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getCollection<Blog>("blogs", orderBy("createdAt"))
      .then((data) => setBlogs(data.filter((b) => b.status === "published").reverse()))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="pt-20">
      <SEOHead title="Blog" description="Read the latest fitness tips, news, and insights." />

      {/* Header */}
      <section className="container py-16 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-muted-foreground">Insights & Tips</p>
        <h1 className="mt-4 text-4xl font-light md:text-6xl">
          Our <span className="font-accent">Blog</span>
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-muted-foreground">
          Fitness tips, nutrition advice, and training insights from our team.
        </p>
      </section>

      <section className="container pb-20">
        {loading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="animate-pulse rounded-[2px] border border-border bg-card">
                <div className="aspect-video bg-muted" />
                <div className="p-5 space-y-3">
                  <div className="h-5 w-2/3 rounded bg-muted" />
                  <div className="h-4 w-full rounded bg-muted" />
                </div>
              </div>
            ))}
          </div>
        ) : blogs.length === 0 ? (
          <div className="py-20 text-center">
            <PenSquare className="mx-auto h-10 w-10 text-muted-foreground" />
            <p className="mt-4 text-muted-foreground">No blog posts yet. Stay tuned!</p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {blogs.map((blog) => (
              <Link
                key={blog.id}
                to={`/blog/${blog.slug}`}
                className="group overflow-hidden rounded-[2px] border border-border bg-card transition-colors hover:border-foreground/20"
              >
                {blog.featuredImage ? (
                  <div className="aspect-video overflow-hidden">
                    <img
                      src={blog.featuredImage}
                      alt={blog.title}
                      className="h-full w-full object-cover transition-transform group-hover:scale-105"
                      loading="lazy"
                    />
                  </div>
                ) : (
                  <div className="flex aspect-video items-center justify-center bg-muted/30">
                    <PenSquare className="h-8 w-8 text-muted-foreground" />
                  </div>
                )}
                <div className="p-5">
                  <h3 className="text-lg font-semibold text-foreground group-hover:text-foreground/80 transition-colors">
                    {blog.title}
                  </h3>
                  {blog.excerpt && (
                    <p className="mt-2 text-sm text-muted-foreground line-clamp-2">{blog.excerpt}</p>
                  )}
                  <div className="mt-4 flex items-center gap-2 text-xs font-medium text-muted-foreground group-hover:text-foreground transition-colors">
                    Read more <ArrowRight className="h-3 w-3" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default BlogList;

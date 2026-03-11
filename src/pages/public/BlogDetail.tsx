import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getCollection, where } from "@/lib/firestore";
import SEOHead from "@/components/SEOHead";
import { ArrowLeft } from "lucide-react";
import DynamicForm from "@/components/public/DynamicForm";
import type { Blog } from "@/types";

const BlogDetail = () => {
  const { slug } = useParams();
  const [blog, setBlog] = useState<(Blog & { id: string; seoTitle?: string; seoDescription?: string; formId?: string }) | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    getCollection<Blog>("blogs", where("slug", "==", slug))
      .then((docs) => {
        if (docs.length > 0) setBlog(docs[0] as any);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="container pt-24 pb-16">
        <div className="mx-auto max-w-3xl animate-pulse space-y-6">
          <div className="h-8 w-2/3 rounded bg-muted" />
          <div className="aspect-video rounded-[2px] bg-muted" />
          <div className="space-y-3">
            <div className="h-4 w-full rounded bg-muted" />
            <div className="h-4 w-5/6 rounded bg-muted" />
          </div>
        </div>
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="container pt-24 pb-20 text-center">
        <h1 className="text-3xl font-light">Post not found</h1>
        <p className="mt-4 text-muted-foreground">This blog post doesn't exist or has been removed.</p>
        <Link to="/blog" className="inline-flex items-center mt-6 px-6 py-3 rounded-[2px] bg-foreground text-background font-medium text-sm transition-colors hover:bg-foreground/90">
          Back to Blog
        </Link>
      </div>
    );
  }

  return (
    <article className="pt-24 pb-20">
      <SEOHead
        title={(blog as any).seoTitle || blog.title}
        description={(blog as any).seoDescription || blog.excerpt}
        ogImage={blog.featuredImage}
      />

      <div className="container">
        <div className="mx-auto max-w-3xl">
          <Link to="/blog" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-8">
            <ArrowLeft className="h-4 w-4" /> Back to Blog
          </Link>

          <h1 className="text-3xl font-light md:text-5xl leading-tight">{blog.title}</h1>

          {blog.tags?.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-2">
              {blog.tags.map((tag) => (
                <span key={tag} className="text-xs font-medium uppercase tracking-wider text-muted-foreground border border-border rounded-[2px] px-3 py-1">
                  {tag}
                </span>
              ))}
            </div>
          )}

          {blog.featuredImage && (
            <div className="mt-10 overflow-hidden rounded-[2px]">
              <img src={blog.featuredImage} alt={blog.title} className="w-full object-cover" />
            </div>
          )}

          <div
            className="prose prose-invert mt-10 max-w-none"
            dangerouslySetInnerHTML={{ __html: blog.content }}
          />

          {blog.formId && (
            <div className="mt-16">
              <DynamicForm formId={blog.formId} />
            </div>
          )}
        </div>
      </div>
    </article>
  );
};

export default BlogDetail;

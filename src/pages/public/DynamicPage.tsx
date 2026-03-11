import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getCollection, where } from "@/lib/firestore";
import SEOHead from "@/components/SEOHead";
import DynamicForm from "@/components/public/DynamicForm";
import type { Page } from "@/types";

const DynamicPage = () => {
  const { slug } = useParams();
  const [page, setPage] = useState<(Page & { id: string; formId?: string }) | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    getCollection<Page>("pages", where("slug", "==", slug))
      .then((docs) => {
        const published = docs.find((d) => d.status === "published");
        if (published) setPage(published as any);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="container pt-24 pb-16">
        <div className="mx-auto max-w-3xl animate-pulse space-y-4">
          <div className="h-8 w-1/2 rounded bg-muted" />
          <div className="h-4 w-full rounded bg-muted" />
          <div className="h-4 w-5/6 rounded bg-muted" />
        </div>
      </div>
    );
  }

  if (!page) {
    return (
      <div className="container pt-24 pb-20 text-center">
        <h1 className="text-3xl font-light">Page not found</h1>
        <p className="mt-4 text-muted-foreground">This page doesn't exist or hasn't been published yet.</p>
        <Link
          to="/"
          className="inline-flex items-center mt-6 px-6 py-3 rounded-[2px] bg-foreground text-background text-sm font-medium transition-colors hover:bg-foreground/90"
        >
          Go Home
        </Link>
      </div>
    );
  }

  return (
    <div className="pt-24 pb-20">
      <SEOHead
        title={page.seoTitle || page.title}
        description={page.seoDescription}
        keywords={page.seoKeywords}
        ogImage={page.ogImage}
        canonicalUrl={page.canonicalUrl}
      />

      <div className="container">
        <div className="mx-auto max-w-3xl">
          <h1 className="text-3xl font-light md:text-5xl">{page.title}</h1>
          <div
            className="prose prose-invert mt-10 max-w-none"
            dangerouslySetInnerHTML={{ __html: page.content }}
          />
          {page.formId && (
            <div className="mt-16">
              <DynamicForm formId={page.formId} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DynamicPage;

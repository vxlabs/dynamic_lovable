import { useEffect, useState } from "react";
import { getCollection, where } from "@/lib/firestore";
import SEOHead from "@/components/SEOHead";
import DynamicForm from "@/components/public/DynamicForm";
import { Dumbbell, Target, Heart } from "lucide-react";
import type { Page } from "@/types";

const About = () => {
  const [page, setPage] = useState<(Page & { id: string; formId?: string }) | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getCollection<Page>("pages", where("slug", "==", "about"))
      .then((docs) => {
        const published = docs.find((d) => d.status === "published");
        if (published) setPage(published as any);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="pt-20">
      <SEOHead title={page?.seoTitle || "About Us"} description={page?.seoDescription || "Learn about our mission, values, and team."} />

      {page?.content ? (
        <div className="container py-16">
          <div
            className="prose prose-invert mx-auto max-w-3xl"
            dangerouslySetInnerHTML={{ __html: page.content }}
          />
          {page.formId && (
            <div className="mx-auto max-w-3xl mt-16">
              <DynamicForm formId={page.formId} />
            </div>
          )}
        </div>
      ) : (
        <>
          {/* Page Header */}
          <section className="container py-16 text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-muted-foreground">Who we are</p>
            <h1 className="mt-4 text-4xl font-light md:text-6xl">
              More than a gym —{" "}
              <span className="font-accent">a community</span>
            </h1>
            <p className="mx-auto mt-6 max-w-xl text-muted-foreground leading-relaxed">
              Dedicated to helping you become your strongest, most disciplined self through expert guidance and cutting-edge facilities.
            </p>
          </section>

          {/* Values */}
          <section className="container pb-20">
            <div className="mx-auto grid max-w-5xl gap-6 md:grid-cols-3">
              {[
                {
                  icon: Dumbbell,
                  title: "Our Mission",
                  text: "To provide a world-class fitness experience that empowers every individual to reach their peak potential through expert guidance and state-of-the-art facilities.",
                },
                {
                  icon: Target,
                  title: "Our Vision",
                  text: "To be the most trusted fitness destination, known for transforming lives through discipline, community, and relentless pursuit of excellence.",
                },
                {
                  icon: Heart,
                  title: "Our Values",
                  text: "Dedication, integrity, and community. We believe that every rep counts, every member matters, and together we are stronger.",
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="group rounded-[2px] border border-border bg-card p-8 transition-colors hover:border-foreground/20"
                >
                  <item.icon className="h-6 w-6 text-foreground mb-5" />
                  <h3 className="text-lg font-semibold text-foreground">{item.title}</h3>
                  <p className="mt-3 text-sm text-muted-foreground leading-relaxed">{item.text}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Story */}
          <section className="border-y border-border bg-card/50">
            <div className="container py-20">
              <div className="mx-auto max-w-3xl text-center">
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-muted-foreground">Our Story</p>
                <h2 className="mt-4 text-3xl font-light md:text-4xl">
                  Built on <span className="font-accent">discipline</span>
                </h2>
                <p className="mt-6 text-muted-foreground leading-relaxed">
                  Founded in 2015, we started with a simple belief: fitness should be accessible, empowering, and community-driven. What began as a small warehouse gym has grown into a premium fitness destination serving thousands of members. Our team of certified trainers brings decades of combined experience in strength training, HIIT, yoga, martial arts, and sports performance.
                </p>
                <p className="mt-4 text-muted-foreground leading-relaxed">
                  We've invested in the finest equipment, designed spaces that inspire, and built programs that deliver real results. Whether you're a beginner or an elite athlete — this is your home for transformation.
                </p>
              </div>
            </div>
          </section>

          {page?.formId && (
            <div className="container py-16">
              <div className="mx-auto max-w-3xl">
                <DynamicForm formId={page.formId} />
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default About;

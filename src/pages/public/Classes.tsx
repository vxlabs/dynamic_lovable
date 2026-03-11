import { useEffect, useState } from "react";
import { getCollection, orderBy } from "@/lib/firestore";
import SEOHead from "@/components/SEOHead";
import { Link } from "react-router-dom";
import { Flame } from "lucide-react";

interface ClassItem {
  id: string;
  title: string;
  description: string;
  images: string[];
  category: string;
  order: number;
}

const Classes = () => {
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("all");
  const [categories, setCategories] = useState<string[]>(["all"]);

  useEffect(() => {
    getCollection<ClassItem>("projects", orderBy("order"))
      .then(setClasses)
      .catch(console.error)
      .finally(() => setLoading(false));

    getCollection<{ name: string }>("portfolioCategories", orderBy("name"))
      .then((cats) => setCategories(["all", ...cats.map((c) => c.name)]))
      .catch(console.error);
  }, []);
  const filtered = activeCategory === "all" ? classes : classes.filter((c) => c.category === activeCategory);

  return (
    <div className="pt-20">
      <SEOHead title="Classes" description="Explore our range of fitness classes including HIIT, Yoga, Strength Training, and more." />

      {/* Header */}
      <section className="container py-16 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-muted-foreground">Programs</p>
        <h1 className="mt-4 text-4xl font-light md:text-6xl">
          Our <span className="font-accent">Classes</span>
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-muted-foreground">
          From high-intensity training to mindful yoga — find the perfect class for your goals.
        </p>
      </section>

      <section className="container pb-20">
        {/* Category Filter */}
        {categories.length > 1 && (
          <div className="mb-10 flex flex-wrap justify-center gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-5 py-2 text-xs font-medium uppercase tracking-wider rounded-[2px] border transition-colors ${
                  activeCategory === cat
                    ? "bg-foreground text-background border-foreground"
                    : "bg-transparent text-muted-foreground border-border hover:border-foreground hover:text-foreground"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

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
        ) : filtered.length === 0 ? (
          <div className="py-20 text-center">
            <Flame className="mx-auto h-10 w-10 text-muted-foreground" />
            <p className="mt-4 text-muted-foreground">No classes available yet. Check back soon!</p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((cls) => (
              <div
                key={cls.id}
                className="group overflow-hidden rounded-[2px] border border-border bg-card transition-colors hover:border-foreground/20"
              >
                {cls.images?.[0] && (
                  <div className="aspect-video overflow-hidden">
                    <img
                      src={cls.images[0]}
                      alt={cls.title}
                      className="h-full w-full object-cover transition-transform group-hover:scale-105"
                      loading="lazy"
                    />
                  </div>
                )}
                <div className="p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-lg font-semibold text-foreground">{cls.title}</h3>
                    {cls.category && (
                      <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground border border-border rounded-[2px] px-2 py-0.5 shrink-0">
                        {cls.category}
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground line-clamp-3">{cls.description}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* CTA */}
        <div className="mt-20 text-center">
          <h2 className="text-2xl font-light">
            Ready to <span className="font-accent">start</span>?
          </h2>
          <p className="mt-2 text-muted-foreground">Book a free trial class today.</p>
          <Link
            to="/contact"
            className="inline-flex items-center mt-6 px-8 py-3.5 rounded-[2px] bg-foreground text-background text-sm font-medium transition-colors hover:bg-foreground/90"
          >
            Book a Class
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Classes;

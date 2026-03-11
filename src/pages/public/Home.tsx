import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getCollection, getDocument, orderBy } from "@/lib/firestore";
import SEOHead from "@/components/SEOHead";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Star } from "lucide-react";
import type { Blog, HomepageContent } from "@/types";

interface ClassItem {
  id: string;
  title: string;
  description: string;
  images: string[];
  category: string;
  order: number;
}

const defaultContent: HomepageContent = {
  hero: {
    badgeText: "Trusted by Elite Athletes",
    headlineLine1: "The discipline that pushes",
    headlineLine2: "beyond your physical limits",
    subheadline:
      "A complete platform for performance tracking, structured nutrition, and elite training programs — designed for those who refuse to settle.",
    backgroundImage: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438",
    primaryButtonText: "Start Your Training",
    primaryButtonLink: "/contact",
    secondaryButtonText: "Explore Programs",
    secondaryButtonLink: "/classes",
  },
  stats: [
    { value: "50+", label: "Equipment" },
    { value: "2000+", label: "Members" },
    { value: "30+", label: "Classes/Week" },
    { value: "15+", label: "Trainers" },
  ],
  cta: {
    headline: "READY TO",
    highlightWord: "TRANSFORM",
    description: "Start your fitness journey today. First week free for all new members.",
    buttonText: "GET STARTED",
    buttonLink: "/contact",
  },
  blogSection: {
    enabled: true,
    count: 3,
    heading: "LATEST ARTICLES",
    subheading: "Tips, news, and insights from our team.",
  },
  classesSection: {
    enabled: true,
    count: 6,
    heading: "OUR PROGRAMS",
    subheading: "Explore our wide range of training programs.",
  },
};

const Home = () => {
  const [recentBlogs, setRecentBlogs] = useState<(Blog & { id: string })[]>([]);
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [content, setContent] = useState<HomepageContent>(defaultContent);

  useEffect(() => {
    getDocument<HomepageContent>("settings", "homepage").then((doc) => {
      if (doc) {
        const { id, ...rest } = doc;
        const merged = { ...defaultContent, ...rest };
        setContent(merged);
      }
    });

    getCollection<Blog>("blogs", orderBy("createdAt"))
      .then((blogs) => setRecentBlogs(blogs.filter((b) => b.status === "published").reverse()))
      .catch(console.error);

    getCollection<ClassItem>("projects", orderBy("order"))
      .then(setClasses)
      .catch(console.error);
  }, []);

  const { hero, stats, cta, blogSection, classesSection } = content;
  const blogEnabled = blogSection?.enabled !== false;
  const blogCount = blogSection?.count ?? 3;
  const classesEnabled = classesSection?.enabled !== false;
  const classesCount = classesSection?.count ?? 6;
  const visibleBlogs = recentBlogs.slice(0, blogCount);
  const visibleClasses = classes.slice(0, classesCount);

  return (
    <div>
      <SEOHead title="Home" />

      {/* Hero */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <img
          src={hero.backgroundImage}
          alt="Gym background"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-black/40" />

        <div className="relative z-10 container pb-[250px] pt-32">
          <div className="flex justify-center mb-16">
            <div className="rounded-full bg-white/10 backdrop-blur-sm px-1 py-1">
              <div className="flex items-center gap-2 rounded-full bg-white/90 backdrop-blur-md px-5 py-2">
                <Star className="h-4 w-4 text-[#171717] fill-[#171717]" />
                <span className="text-sm font-medium text-[#171717]" style={{ fontFamily: "'Barlow', sans-serif" }}>
                  {hero.badgeText}
                </span>
              </div>
            </div>
          </div>

          <div className="relative max-w-4xl mx-auto">
            <div className="absolute -top-4 -left-4 w-[7px] h-[7px] bg-white" />
            <div className="absolute -top-4 -right-4 w-[7px] h-[7px] bg-white" />
            <div className="absolute -bottom-4 -left-4 w-[7px] h-[7px] bg-white" />
            <div className="absolute -bottom-4 -right-4 w-[7px] h-[7px] bg-white" />

            <div className="text-center">
              <h1 className="leading-[1.1]">
                <span
                  className="block text-white font-light text-[40px] sm:text-[52px] md:text-[64px]"
                  style={{ fontFamily: "'Barlow', sans-serif" }}
                >
                  {hero.headlineLine1}
                </span>
                <span
                  className="block text-white text-[40px] sm:text-[52px] md:text-[64px] italic"
                  style={{ fontFamily: "'Instrument Serif', serif" }}
                >
                  {hero.headlineLine2}
                </span>
              </h1>

              <p
                className="mx-auto mt-8 max-w-xl text-white/75 text-base sm:text-lg leading-relaxed"
                style={{ fontFamily: "'Barlow', sans-serif" }}
              >
                {hero.subheadline}
              </p>

              <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
                <Link
                  to={hero.primaryButtonLink}
                  className="inline-flex items-center px-8 py-3.5 rounded-[2px] bg-[#f8f8f8] text-[#171717] font-medium transition-colors hover:bg-white"
                  style={{ fontFamily: "'Barlow', sans-serif" }}
                >
                  {hero.primaryButtonText}
                </Link>
                <Link
                  to={hero.secondaryButtonLink}
                  className="inline-flex items-center gap-2 px-8 py-3.5 rounded-[2px] border border-white/30 text-white font-medium transition-colors hover:bg-white/10"
                  style={{ fontFamily: "'Barlow', sans-serif" }}
                >
                  {hero.secondaryButtonText} <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y border-border bg-card">
        <div className="container grid grid-cols-2 gap-8 py-12 md:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="flex flex-col items-center gap-2 text-center">
              <span className="text-3xl font-semibold text-foreground" style={{ fontFamily: "'Barlow', sans-serif" }}>
                {stat.value}
              </span>
              <span className="text-sm uppercase tracking-wider text-muted-foreground">{stat.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Classes */}
      {classesEnabled && visibleClasses.length > 0 && (
        <section className="container py-20">
          <div className="mb-10 flex items-end justify-between">
            <div>
              <h2 className="text-3xl tracking-wider md:text-4xl font-semibold" style={{ fontFamily: "'Barlow', sans-serif" }}>
                {(classesSection?.heading ?? "OUR PROGRAMS").split(" ").map((word, i, arr) =>
                  i === arr.length - 1 ? (
                    <span key={i} className="text-primary">{word}</span>
                  ) : (
                    <span key={i}>{word} </span>
                  )
                )}
              </h2>
              {classesSection?.subheading && (
                <p className="mt-2 text-muted-foreground">{classesSection.subheading}</p>
              )}
            </div>
            <Link
              to="/classes"
              className="hidden sm:flex items-center gap-2 text-sm tracking-wider text-muted-foreground hover:text-primary transition-colors"
            >
              VIEW ALL <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3">
            {visibleClasses.map((cls) => (
              <Link
                key={cls.id}
                to="/classes"
                className="group overflow-hidden rounded-[2px] border border-border bg-card transition-all hover:border-primary/50"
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
                  <h3 className="text-lg tracking-wider text-foreground group-hover:text-primary transition-colors font-medium">
                    {cls.title}
                  </h3>
                  {cls.description && (
                    <p className="mt-2 text-sm text-muted-foreground line-clamp-2">{cls.description}</p>
                  )}
                  {cls.category && (
                    <Badge variant="outline" className="mt-3 text-xs">{cls.category}</Badge>
                  )}
                </div>
              </Link>
            ))}
          </div>
          <div className="mt-6 text-center sm:hidden">
            <Link to="/classes" className="inline-flex items-center gap-2 text-sm tracking-wider text-muted-foreground hover:text-primary transition-colors">
              VIEW ALL PROGRAMS
            </Link>
          </div>
        </section>
      )}

      {/* Recent Blogs */}
      {blogEnabled && visibleBlogs.length > 0 && (
        <section className="container py-20">
          <div className="mb-10 flex items-end justify-between">
            <div>
              <h2 className="text-3xl tracking-wider md:text-4xl font-semibold" style={{ fontFamily: "'Barlow', sans-serif" }}>
                {(blogSection?.heading ?? "LATEST ARTICLES").split(" ").map((word, i, arr) =>
                  i === arr.length - 1 ? (
                    <span key={i} className="text-primary">{word}</span>
                  ) : (
                    <span key={i}>{word} </span>
                  )
                )}
              </h2>
              {blogSection?.subheading && (
                <p className="mt-2 text-muted-foreground">{blogSection.subheading}</p>
              )}
            </div>
            <Link
              to="/blog"
              className="hidden sm:flex items-center gap-2 text-sm tracking-wider text-muted-foreground hover:text-primary transition-colors"
            >
              VIEW ALL <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {visibleBlogs.map((blog) => (
              <Link
                key={blog.id}
                to={`/blog/${blog.slug}`}
                className="group overflow-hidden rounded-[2px] border border-border bg-card transition-all hover:border-primary/50"
              >
                {blog.featuredImage && (
                  <div className="aspect-video overflow-hidden">
                    <img
                      src={blog.featuredImage}
                      alt={blog.title}
                      className="h-full w-full object-cover transition-transform group-hover:scale-105"
                      loading="lazy"
                    />
                  </div>
                )}
                <div className="p-5">
                  <h3 className="text-lg tracking-wider text-foreground group-hover:text-primary transition-colors font-medium">
                    {blog.title}
                  </h3>
                  {blog.excerpt && (
                    <p className="mt-2 text-sm text-muted-foreground line-clamp-2">{blog.excerpt}</p>
                  )}
                  {blog.tags?.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1">
                      {blog.tags.slice(0, 3).map((tag) => (
                        <Badge key={tag} variant="outline" className="text-xs">{tag}</Badge>
                      ))}
                    </div>
                  )}
                </div>
              </Link>
            ))}
          </div>
          <div className="mt-6 text-center sm:hidden">
            <Link
              to="/blog"
              className="inline-flex items-center gap-2 text-sm tracking-wider text-muted-foreground hover:text-primary transition-colors"
            >
              VIEW ALL ARTICLES
            </Link>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="container py-20 text-center">
        <h2 className="text-3xl tracking-wider md:text-5xl font-semibold" style={{ fontFamily: "'Barlow', sans-serif" }}>
          {cta.headline} <span className="text-primary">{cta.highlightWord}</span>?
        </h2>
        <p className="mx-auto mt-4 max-w-lg text-muted-foreground">{cta.description}</p>
        <Link
          to={cta.buttonLink}
          className="inline-flex items-center mt-8 px-8 py-3.5 rounded-[2px] bg-primary text-primary-foreground tracking-wider transition-colors hover:bg-primary/90 font-medium"
        >
          {cta.buttonText}
        </Link>
      </section>
    </div>
  );
};

export default Home;

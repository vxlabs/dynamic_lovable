import SEOHead from "@/components/SEOHead";
import { Users } from "lucide-react";
import { Link } from "react-router-dom";

const trainers = [
  { name: "Alex Rivera", role: "Head Strength Coach", specialty: "Powerlifting & Olympic Lifts", image: "" },
  { name: "Sarah Chen", role: "HIIT Specialist", specialty: "Metabolic Conditioning", image: "" },
  { name: "Marcus Johnson", role: "Yoga Instructor", specialty: "Vinyasa & Power Yoga", image: "" },
  { name: "Priya Patel", role: "Boxing Coach", specialty: "Kickboxing & Self-Defense", image: "" },
  { name: "James O'Brien", role: "Personal Trainer", specialty: "Body Transformation", image: "" },
  { name: "Luna Martinez", role: "Nutrition Coach", specialty: "Meal Planning & Macros", image: "" },
];

const Trainers = () => {
  return (
    <div className="pt-20">
      <SEOHead title="Our Trainers" description="Meet our expert team of certified trainers." />

      {/* Header */}
      <section className="container py-16 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-muted-foreground">The Team</p>
        <h1 className="mt-4 text-4xl font-light md:text-6xl">
          Our <span className="font-accent">Trainers</span>
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-muted-foreground">
          Certified experts dedicated to helping you achieve your fitness goals.
        </p>
      </section>

      <section className="container pb-20">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {trainers.map((trainer) => (
            <div
              key={trainer.name}
              className="group rounded-[2px] border border-border bg-card p-8 text-center transition-colors hover:border-foreground/20"
            >
              <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full border border-border">
                {trainer.image ? (
                  <img src={trainer.image} alt={trainer.name} className="h-full w-full rounded-full object-cover" />
                ) : (
                  <Users className="h-8 w-8 text-muted-foreground" />
                )}
              </div>
              <h3 className="text-lg font-semibold text-foreground">{trainer.name}</h3>
              <p className="mt-1 text-sm font-medium text-muted-foreground">{trainer.role}</p>
              <p className="mt-2 text-xs text-muted-foreground/70">{trainer.specialty}</p>
            </div>
          ))}
        </div>

        <div className="mt-20 text-center">
          <p className="text-muted-foreground">Want to train with one of our experts?</p>
          <Link
            to="/contact"
            className="inline-flex items-center mt-4 px-8 py-3.5 rounded-[2px] bg-foreground text-background text-sm font-medium transition-colors hover:bg-foreground/90"
          >
            Book a Session
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Trainers;

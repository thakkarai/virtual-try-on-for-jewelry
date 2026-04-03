import heroBanner from "@/assets/hero-banner.jpg";
import { Sparkles } from "lucide-react";

const HeroSection = () => {
  return (
    <section className="relative h-[70vh] min-h-[500px] overflow-hidden">
      <img
        src={heroBanner}
        alt="Luxury jewelry collection"
        width={1920}
        height={800}
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-charcoal/70 via-charcoal/40 to-transparent" />
      <div className="relative z-10 container mx-auto h-full flex items-center px-6">
        <div className="max-w-xl space-y-6 animate-fade-in">
          <div className="flex items-center gap-2 text-gold-light">
            <Sparkles className="w-5 h-5" />
            <span className="text-sm font-medium tracking-widest uppercase">AI-Powered Try-On</span>
          </div>
          <h1 className="text-5xl md:text-6xl font-bold text-primary-foreground leading-tight">
            See How It<br />
            <span className="text-gold">Looks on You</span>
          </h1>
          <p className="text-lg text-primary-foreground/80 max-w-md">
            Upload your photo and virtually try on our exquisite jewelry collection. 
            Powered by facial recognition technology.
          </p>
          <a
            href="#collection"
            className="inline-block bg-primary text-primary-foreground px-8 py-3 rounded-lg font-medium hover:bg-gold-dark transition-colors"
          >
            Explore Collection
          </a>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;

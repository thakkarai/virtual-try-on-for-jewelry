import { useState } from "react";
import { products, Product } from "@/data/products";
import ProductCard from "@/components/ProductCard";
import TryOnModal from "@/components/TryOnModal";
import HeroSection from "@/components/HeroSection";
import { Gem } from "lucide-react";

const Index = () => {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const handleTryOn = (product: Product) => {
    setSelectedProduct(product);
    setModalOpen(true);
  };

  const earrings = products.filter((p) => p.type === "earring");
  const necklaces = products.filter((p) => p.type === "necklace");

  return (
    <div className="min-h-screen bg-background">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Gem className="w-6 h-6 text-primary" />
            <span className="text-xl font-bold tracking-wide text-foreground">LUXE</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-muted-foreground">
            <a href="#collection" className="hover:text-foreground transition-colors">Collection</a>
            <a href="#" className="hover:text-foreground transition-colors">About</a>
            <a href="#" className="hover:text-foreground transition-colors">Contact</a>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <HeroSection />

      {/* Products */}
      <main id="collection" className="container mx-auto px-6 py-16 space-y-16">
        {/* Earrings */}
        <section>
          <h2 className="text-3xl font-bold text-foreground mb-2">Earrings</h2>
          <p className="text-muted-foreground mb-8">Click "Try On" to see how they look on you</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {earrings.map((product) => (
              <ProductCard key={product.id} product={product} onTryOn={handleTryOn} />
            ))}
          </div>
        </section>

        {/* Necklaces */}
        <section>
          <h2 className="text-3xl font-bold text-foreground mb-2">Necklaces</h2>
          <p className="text-muted-foreground mb-8">Click "Try On" to see how they look on you</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {necklaces.map((product) => (
              <ProductCard key={product.id} product={product} onTryOn={handleTryOn} />
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card py-8">
        <div className="container mx-auto px-6 text-center text-sm text-muted-foreground">
          <p>© 2026 LUXE Jewelry. Virtual try-on powered by AI facial recognition.</p>
        </div>
      </footer>

      {/* Try-On Modal */}
      <TryOnModal product={selectedProduct} open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  );
};

export default Index;

import { Product } from "@/data/products";
import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";

interface ProductCardProps {
  product: Product;
  onTryOn: (product: Product) => void;
}

const ProductCard = ({ product, onTryOn }: ProductCardProps) => {
  return (
    <div className="group bg-card rounded-lg border border-border overflow-hidden transition-all duration-300 hover:shadow-lg hover:shadow-gold/10 hover:-translate-y-1 animate-fade-in">
      {/* Product image */}
      <div className="relative aspect-square bg-cream overflow-hidden">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          width={512}
          height={512}
          className="w-full h-full object-contain p-6 transition-transform duration-500 group-hover:scale-110"
        />
        {/* Try On overlay button */}
        <div className="absolute inset-0 bg-charcoal/0 group-hover:bg-charcoal/10 transition-colors duration-300 flex items-end justify-center pb-4 opacity-0 group-hover:opacity-100">
          <Button
            onClick={() => onTryOn(product)}
            className="bg-primary text-primary-foreground hover:bg-gold-dark shadow-lg"
          >
            <Sparkles className="w-4 h-4 mr-2" />
            Try On
          </Button>
        </div>
      </div>

      {/* Product info */}
      <div className="p-4 space-y-2">
        <h3 className="font-semibold text-foreground">{product.name}</h3>
        <p className="text-sm text-muted-foreground">{product.description}</p>
        <div className="flex items-center justify-between pt-2">
          <span className="text-lg font-bold text-foreground">
            ${product.price.toLocaleString()}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onTryOn(product)}
            className="border-primary text-primary hover:bg-primary hover:text-primary-foreground"
          >
            <Sparkles className="w-3 h-3 mr-1" />
            Try On
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;

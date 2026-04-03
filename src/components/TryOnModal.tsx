import { useState, useRef, useCallback } from "react";
import { Product } from "@/data/products";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Upload, Download, Loader2, AlertCircle, RotateCcw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { processJewelryTryOn } from "@/lib/tryOnEngine";

interface TryOnModalProps {
  product: Product | null;
  open: boolean;
  onClose: () => void;
}

const TryOnModal = ({ product, open, onClose }: TryOnModalProps) => {
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const reset = useCallback(() => {
    setResultImage(null);
    setError(null);
    setLoading(false);
  }, []);

  const handleClose = useCallback(() => {
    reset();
    onClose();
  }, [reset, onClose]);

  const handleFileUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !product) return;

    if (!file.type.startsWith("image/")) {
      setError("Please upload a valid JPG or PNG image.");
      return;
    }

    setError(null);
    setLoading(true);
    setResultImage(null);

    const reader = new FileReader();
    reader.onload = async (ev) => {
      const dataUrl = ev.target?.result as string;

      try {
        const result = await processJewelryTryOn(dataUrl, product);
        setResultImage(result);
        toast({ title: "Try-on complete", description: "Your AI preview is ready." });
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to process image. Please try another photo.";
        console.error("Try-on error:", err);
        setError(message);
      } finally {
        setLoading(false);
      }
    };

    reader.readAsDataURL(file);
    e.target.value = "";
  }, [product, toast]);

  const handleDownload = useCallback(() => {
    if (!resultImage || !product) return;
    const link = document.createElement("a");
    link.download = `tryon-${product.name.replace(/\s+/g, "-").toLowerCase()}.png`;
    link.href = resultImage;
    link.click();
  }, [resultImage, product]);

  if (!product) return null;

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => !nextOpen && handleClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3 text-foreground">
            <img src={product.image} alt={product.name} className="h-10 w-10 object-contain" />
            Try On: {product.name}
          </DialogTitle>
          <DialogDescription>
            Upload a clear front-facing photo and Lovable Cloud AI will place this {product.type} on you.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {!resultImage && !loading && (
            <div
              className="cursor-pointer rounded-lg border-2 border-dashed border-primary/30 p-8 text-center transition-colors hover:border-primary/60 hover:bg-cream"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="mx-auto mb-4 h-12 w-12 text-primary" />
              <p className="text-lg font-medium text-foreground">Upload your photo</p>
              <p className="mt-1 text-sm text-muted-foreground">
                JPG or PNG • clear lighting • visible ears/neck for best results
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png"
                className="hidden"
                onChange={handleFileUpload}
              />
            </div>
          )}

          {loading && (
            <div className="flex flex-col items-center justify-center space-y-4 py-12">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
              <p className="font-medium text-foreground">AI is creating your try-on…</p>
              <p className="text-sm text-muted-foreground">Fitting {product.name} to your photo</p>
              <p className="text-xs text-muted-foreground">This may take 10–20 seconds</p>
            </div>
          )}

          {error && (
            <div className="flex items-start gap-3 rounded-lg border border-destructive/20 bg-destructive/10 p-4">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
              <div>
                <p className="text-sm font-medium text-destructive">{error}</p>
                <Button variant="outline" size="sm" className="mt-2" onClick={reset}>
                  <RotateCcw className="mr-1 h-3 w-3" /> Try Again
                </Button>
              </div>
            </div>
          )}

          {resultImage && (
            <div className="animate-scale-in space-y-4">
              <div className="overflow-hidden rounded-lg border border-border bg-cream">
                <img
                  src={resultImage}
                  alt="Try-on result"
                  className="max-h-[60vh] w-full object-contain"
                />
              </div>
              <div className="flex justify-center gap-3">
                <Button onClick={handleDownload} className="bg-primary text-primary-foreground hover:bg-gold-dark">
                  <Download className="mr-2 h-4 w-4" /> Download
                </Button>
                <Button
                  variant="outline"
                  onClick={reset}
                  className="border-primary text-primary hover:bg-primary hover:text-primary-foreground"
                >
                  <RotateCcw className="mr-2 h-4 w-4" /> Try Another Photo
                </Button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default TryOnModal;


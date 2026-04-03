/**
 * AI-Powered Jewelry Try-On Engine
 *
 * Uses Lovable AI's image editing model to realistically overlay
 * jewelry onto the user's photo.
 */

import { Product } from "@/data/products";
import { supabase } from "@/integrations/supabase/client";

type CompressOptions = {
  maxWidth?: number;
  quality?: number;
  mimeType?: "image/jpeg" | "image/png";
};

function compressImage(
  dataUrl: string,
  { maxWidth = 1024, quality = 0.8, mimeType = "image/jpeg" }: CompressOptions = {},
): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      let { width, height } = img;

      if (width > maxWidth) {
        height = Math.round((height * maxWidth) / width);
        width = maxWidth;
      }

      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");

      if (!ctx) {
        reject(new Error("Failed to create image canvas"));
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL(mimeType, quality));
    };
    img.onerror = () => reject(new Error("Failed to load image for compression"));
    img.src = dataUrl;
  });
}

async function imageToBase64(imageSrc: string): Promise<string> {
  if (imageSrc.startsWith("data:")) return imageSrc;

  const response = await fetch(imageSrc);
  const blob = await response.blob();

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error("Failed to convert jewelry image"));
    reader.readAsDataURL(blob);
  });
}

async function getFunctionErrorMessage(error: unknown): Promise<string> {
  const fallback = error instanceof Error ? error.message : "Failed to process try-on";

  if (!error || typeof error !== "object" || !("context" in error)) {
    return fallback;
  }

  const context = (error as { context?: Response }).context;
  if (!(context instanceof Response)) {
    return fallback;
  }

  try {
    const bodyText = await context.text();
    if (!bodyText) return fallback;

    try {
      const body = JSON.parse(bodyText);
      return body?.error || fallback;
    } catch {
      return bodyText;
    }
  } catch {
    return fallback;
  }
}

export async function processJewelryTryOn(
  userImageDataUrl: string,
  product: Product,
): Promise<string> {
  const [compressedUserImage, jewelryBase64Raw] = await Promise.all([
    compressImage(userImageDataUrl, { maxWidth: 1024, quality: 0.85, mimeType: "image/jpeg" }),
    imageToBase64(product.image),
  ]);

  const jewelryBase64 = await compressImage(jewelryBase64Raw, {
    maxWidth: 512,
    mimeType: "image/png",
  });

  const { data, error } = await supabase.functions.invoke("jewelry-tryon", {
    body: {
      userImage: compressedUserImage,
      jewelryImage: jewelryBase64,
      jewelryType: product.type,
      jewelryName: product.name,
    },
  });

  if (error) {
    throw new Error(await getFunctionErrorMessage(error));
  }

  if (data?.error) {
    throw new Error(data.error);
  }

  if (!data?.resultImage) {
    throw new Error("No result image received from AI");
  }

  return data.resultImage;
}

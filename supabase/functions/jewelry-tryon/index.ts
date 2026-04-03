import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const AI_GATEWAY_URL = "https://ai.gateway.lovable.dev/v1/chat/completions";
const PRIMARY_MODEL = "google/gemini-2.5-flash-image";
const FALLBACK_MODEL = "google/gemini-3.1-flash-image-preview";

type JewelryType = "earring" | "necklace";

type TryOnRequest = {
  userImage: string;
  jewelryImage: string;
  jewelryType: JewelryType;
  jewelryName?: string;
};

export function normalizeImageDataUrl(value: string): string {
  const cleaned = value.trim().replace(/\s/g, "");

  if (cleaned.startsWith("data:")) {
    return cleaned;
  }

  if (/^[A-Za-z0-9+/]*={0,2}$/.test(cleaned)) {
    return `data:image/png;base64,${cleaned}`;
  }

  return cleaned;
}

export function extractGeneratedImage(payload: any): string | null {
  const message = payload?.choices?.[0]?.message;

  const directImage = message?.images?.[0]?.image_url?.url;
  if (typeof directImage === "string" && directImage.length > 0) {
    return normalizeImageDataUrl(directImage);
  }

  const content = message?.content;
  if (typeof content === "string" && content.startsWith("data:image/")) {
    return normalizeImageDataUrl(content);
  }

  if (!Array.isArray(content)) {
    return null;
  }

  for (const part of content) {
    if (typeof part?.image_url === "string") {
      return normalizeImageDataUrl(part.image_url);
    }

    if (typeof part?.image_url?.url === "string") {
      return normalizeImageDataUrl(part.image_url.url);
    }

    if (typeof part?.url === "string" && part.url.startsWith("data:image/")) {
      return normalizeImageDataUrl(part.url);
    }

    if (typeof part?.data === "string" && part.type?.includes?.("image")) {
      return normalizeImageDataUrl(part.data);
    }

    if (typeof part?.inline_data?.data === "string") {
      const mimeType = part.inline_data.mime_type || "image/png";
      return `data:${mimeType};base64,${part.inline_data.data.replace(/\s/g, "")}`;
    }
  }

  return null;
}

function buildPlacementPrompt(jewelryType: JewelryType, jewelryName: string, strict = false) {
  const commonRules = [
    "Edit only the FIRST image.",
    "Use the SECOND image as the exact jewelry reference.",
    "Ignore the background around the jewelry reference image.",
    "Keep the person's face, skin, pose, hair, clothing, and background intact.",
    "Return an edited image only, never markdown or explanation.",
  ];

  const jewelrySpecificRules =
    jewelryType === "earring"
      ? [
          "Place the earring on BOTH earlobes.",
          "Mirror the earring naturally for the opposite ear.",
          "Match the scale to the face and keep the earrings vertical.",
        ]
      : [
          "Place the necklace around the base of the neck and collarbone.",
          "Keep the necklace centered and naturally draped.",
          "Ensure the full necklace remains visible and proportional.",
        ];

  const strictRules = strict
    ? [
        "You must respond with an edited image.",
        "Do not answer with text-only output.",
      ]
    : [];

  return [
    `Create a realistic virtual try-on for this ${jewelryType}.`,
    `Jewelry name: ${jewelryName}`,
    ...commonRules,
    ...jewelrySpecificRules,
    ...strictRules,
    "Blend lighting, shadow, reflections, and perspective so the jewelry looks physically worn by the person.",
  ].join("\n");
}

async function callAiImageEdit({
  apiKey,
  model,
  prompt,
  userImage,
  jewelryImage,
}: {
  apiKey: string;
  model: string;
  prompt: string;
  userImage: string;
  jewelryImage: string;
}) {
  const response = await fetch(AI_GATEWAY_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: prompt },
            { type: "image_url", image_url: { url: userImage } },
            { type: "image_url", image_url: { url: jewelryImage } },
          ],
        },
      ],
      modalities: ["image", "text"],
    }),
  });

  const rawText = await response.text();

  if (!response.ok) {
    return {
      ok: false as const,
      status: response.status,
      rawText,
    };
  }

  let data: any;
  try {
    data = JSON.parse(rawText);
  } catch {
    throw new Error(`AI gateway returned invalid JSON: ${rawText.slice(0, 300)}`);
  }

  return {
    ok: true as const,
    data,
    rawText,
  };
}

async function handleRequest(req: Request) {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { userImage, jewelryImage, jewelryType, jewelryName }: TryOnRequest = await req.json();

    if (!userImage || !jewelryImage) {
      return new Response(
        JSON.stringify({ error: "Both userImage and jewelryImage are required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    if (jewelryType !== "earring" && jewelryType !== "necklace") {
      return new Response(
        JSON.stringify({ error: "jewelryType must be either 'earring' or 'necklace'" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const attempts = [
      {
        model: PRIMARY_MODEL,
        prompt: buildPlacementPrompt(jewelryType, jewelryName ?? "Jewelry", false),
      },
      {
        model: FALLBACK_MODEL,
        prompt: buildPlacementPrompt(jewelryType, jewelryName ?? "Jewelry", true),
      },
    ];

    console.log("Try-on request", JSON.stringify({
      jewelryType,
      jewelryName,
      userImageSize: userImage.length,
      jewelryImageSize: jewelryImage.length,
    }));

    for (const [index, attempt] of attempts.entries()) {
      console.log(`AI attempt ${index + 1} using ${attempt.model}`);

      const result = await callAiImageEdit({
        apiKey: LOVABLE_API_KEY,
        model: attempt.model,
        prompt: attempt.prompt,
        userImage,
        jewelryImage,
      });

      if (!result.ok) {
        console.error(`AI gateway error on attempt ${index + 1}`, result.status, result.rawText.slice(0, 500));

        if (result.status === 429) {
          return new Response(
            JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }),
            { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } },
          );
        }

        if (result.status === 402) {
          return new Response(
            JSON.stringify({ error: "AI credits exhausted. Please add funds in Settings > Workspace > Usage." }),
            { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } },
          );
        }

        if (index === attempts.length - 1) {
          throw new Error(`AI gateway error [${result.status}]`);
        }

        continue;
      }

      const resultImage = extractGeneratedImage(result.data);
      if (resultImage) {
        console.log(`AI attempt ${index + 1} succeeded`, JSON.stringify({ model: attempt.model, resultSize: resultImage.length }));
        return new Response(
          JSON.stringify({ resultImage }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }

      console.warn(`AI attempt ${index + 1} returned no image`, result.rawText.slice(0, 700));
    }

    throw new Error("The AI model did not return an image. Please try another clear front-facing photo.");
  } catch (error) {
    console.error("Try-on error:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
}

if (import.meta.main) {
  serve(handleRequest);
}

export { handleRequest };

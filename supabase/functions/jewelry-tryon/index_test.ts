import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { extractGeneratedImage, normalizeImageDataUrl } from "./index.ts";

Deno.test("normalizeImageDataUrl keeps existing data URLs", () => {
  const input = "data:image/png;base64,AAAA BBBB\n";
  assertEquals(normalizeImageDataUrl(input), "data:image/png;base64,AAAABBBB");
});

Deno.test("extractGeneratedImage reads images array", () => {
  const payload = {
    choices: [
      {
        message: {
          images: [
            {
              image_url: {
                url: "data:image/png;base64,abc123",
              },
            },
          ],
        },
      },
    ],
  };

  assertEquals(extractGeneratedImage(payload), "data:image/png;base64,abc123");
});

Deno.test("extractGeneratedImage reads inline_data payloads", () => {
  const payload = {
    choices: [
      {
        message: {
          content: [
            {
              type: "output_image",
              inline_data: {
                mime_type: "image/png",
                data: "abc123",
              },
            },
          ],
        },
      },
    ],
  };

  assertEquals(extractGeneratedImage(payload), "data:image/png;base64,abc123");
});

Deno.test("extractGeneratedImage returns null for text-only responses", () => {
  const payload = {
    choices: [
      {
        message: {
          content: "`\n",
        },
      },
    ],
  };

  assertEquals(extractGeneratedImage(payload), null);
});

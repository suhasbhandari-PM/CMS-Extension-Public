import { z } from "zod";

const publicationSchema = z.enum(["dh", "prajavani"]);

const backgroundMediaSchema = z.object({
  type: z.enum(["none", "image", "video"]).default("none"),
  url: z.string().default(""),
  fit: z.enum(["cover", "contain"]).default("cover"),
  offsetX: z.number().default(0),
  offsetY: z.number().default(0),
  scale: z.number().default(1),
  trimStartMs: z.number().default(0),
  trimDurationMs: z.number().default(0),
}).partial().default({});

const renderedAssetSchema = z.object({
  type: z.enum(["image", "video"]),
  url: z.string().min(1),
}).optional();

const renderedLayerSchema = z.object({
  id: z.string().regex(/^(background|chrome|heading|title|body|arrow|point-\d+)$/),
  type: z.enum(["image", "video"]),
  url: z.string().min(1),
});

export const reelSceneSchema = z.object({
  type: z.string().min(1),
  headline: z.string().default(""),
  body: z.string().default(""),
  kicker: z.string().optional(),
  imageUrl: z.string().optional(),
  heroFitMode: z.enum(["cover", "contain"]).default("cover"),
  heroOffsetX: z.number().default(0),
  heroOffsetY: z.number().default(0),
  heroScale: z.number().default(1),
  titleScale: z.number().default(1),
  bodyScale: z.number().default(1),
  overlayAlpha: z.number().optional(),
  offsetY: z.number().default(0),
  renderedAsset: renderedAssetSchema,
  renderedLayers: z.array(renderedLayerSchema).optional(),
  backgroundMedia: backgroundMediaSchema,
});

export const reelRenderRequestSchema = z.object({
  payloadVersion: z.number().int().positive().default(1),
  publication: publicationSchema,
  format: z.literal("reel").default("reel"),
  storyId: z.string().optional(),
  sourceUrl: z.string().optional(),
  aspectRatio: z.string().default("9:16"),
  scenes: z.array(reelSceneSchema).min(1),
  timingHints: z.object({
    titleRevealSpeed: z.number().optional(),
    bodyRevealSpeed: z.number().optional(),
    sceneHoldMs: z.number().optional(),
  }).optional(),
});

export const reelRenderCompositionSchema = reelRenderRequestSchema.extend({
  sceneDurations: z.array(z.number().int().positive()).optional(),
});

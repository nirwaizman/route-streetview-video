import { z } from 'zod';

export const MAX_TEXT = 12_000;
/** ~6 MB of base64 ≈ 4.5 MB of image; the Messages API caps images well below that. */
export const MAX_IMAGE_B64 = 6_000_000;

export const analyzeRequestSchema = z
  .object({
    text: z.string().max(MAX_TEXT).optional(),
    imageBase64: z.string().max(MAX_IMAGE_B64).optional(),
    imageMimeType: z.enum(['image/jpeg', 'image/png', 'image/webp', 'image/gif']).optional(),
    sourceUrl: z.string().url().max(2048).optional(),
    language: z.string().max(16).optional(),
    candidateClaims: z.array(z.string().max(600)).max(10).default([]),
  })
  .refine((v) => Boolean(v.text?.trim()) || Boolean(v.imageBase64), {
    message: 'Either text or imageBase64 is required',
  });

export type AnalyzeRequest = z.infer<typeof analyzeRequestSchema>;

/** JSON Schema handed to the model via output_config.format. */
export const ANALYSIS_JSON_SCHEMA = {
  type: 'json_schema' as const,
  name: 'content_credibility_report',
  schema: {
    type: 'object',
    additionalProperties: false,
    required: ['aiLikelihood', 'truthScore', 'confidence', 'summary', 'claims', 'signals'],
    properties: {
      aiLikelihood: { type: 'integer', minimum: 0, maximum: 100 },
      truthScore: { type: 'integer', minimum: 0, maximum: 100 },
      confidence: { type: 'number', minimum: 0, maximum: 1 },
      summary: { type: 'string', maxLength: 600 },
      claims: {
        type: 'array',
        maxItems: 6,
        items: {
          type: 'object',
          additionalProperties: false,
          required: ['claim', 'status', 'explanation', 'sources'],
          properties: {
            claim: { type: 'string' },
            status: { enum: ['supported', 'disputed', 'unsupported', 'unverifiable'] },
            explanation: { type: 'string' },
            sources: {
              type: 'array',
              maxItems: 4,
              items: {
                type: 'object',
                additionalProperties: false,
                required: ['title', 'url'],
                properties: { title: { type: 'string' }, url: { type: 'string' } },
              },
            },
          },
        },
      },
      signals: {
        type: 'array',
        maxItems: 8,
        items: {
          type: 'object',
          additionalProperties: false,
          required: ['id', 'axis', 'impact', 'weight', 'label'],
          properties: {
            id: { type: 'string' },
            axis: { enum: ['ai', 'truth', 'both'] },
            impact: { type: 'number', minimum: -100, maximum: 100 },
            weight: { type: 'number', minimum: 0, maximum: 1 },
            label: { type: 'string' },
            evidence: { type: 'string' },
          },
        },
      },
    },
  },
};

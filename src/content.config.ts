import { defineCollection, z } from 'astro:content';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';

export const collections = {
	docs: defineCollection({
		loader: docsLoader(),
		schema: docsSchema({
			extend: z.object({
				supportedLanguages: z.array(z.enum(['js', 'go', 'dart', 'python'])).default(['js', 'go', 'dart', 'python']),
				isLanguageAgnostic: z.boolean().optional(),
				versions: z.object({
					js: z.object({ added: z.string().optional(), deprecated: z.string().optional(), removed: z.string().optional() }).optional(),
					go: z.object({ added: z.string().optional(), deprecated: z.string().optional(), removed: z.string().optional() }).optional(),
					dart: z.object({ added: z.string().optional(), deprecated: z.string().optional(), removed: z.string().optional() }).optional(),
					python: z.object({ added: z.string().optional(), deprecated: z.string().optional(), removed: z.string().optional() }).optional(),
				}).optional(),
			}),
		}),
	}),
};

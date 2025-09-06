
import { ai } from '@/ai/genkit';
import { z } from 'zod';

export const ImageAuthenticityScanInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo to be analyzed, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type ImageAuthenticityScanInput = z.infer<typeof ImageAuthenticityScanInputSchema>;

export const ImageAuthenticityScanOutputSchema = z.object({
  trustScore: z
    .number()
    .describe(
      'A score from 0 to 100 representing the likelihood that the image is authentic and not AI-generated. 100 is most likely authentic.'
    ),
  explanation: z
    .string()
    .describe(
      'A brief explanation for the given trust score, highlighting any detected artifacts or inconsistencies.'
    ),
});
export type ImageAuthenticityScanOutput = z.infer<typeof ImageAuthenticityScanOutputSchema>;

const imageAuthenticityPrompt = ai.definePrompt({
  name: 'imageAuthenticityPrompt',
  input: { schema: ImageAuthenticityScanInputSchema },
  output: { schema: ImageAuthenticityScanOutputSchema },
  prompt: `You are an expert in digital image forensics. Your task is to analyze the provided image for any signs of AI generation or digital manipulation.

Analyze the following image:
{{media url=photoDataUri}}

Based on your analysis, provide a trust score from 0 to 100, where 100 means the image is completely authentic and 0 means it is certainly AI-generated or heavily manipulated. Also, provide a brief, user-friendly explanation for your score, pointing out any specific artifacts, inconsistencies in lighting or shadows, unnatural textures, or other tell-tale signs you based your judgment on. Be concise.`,
});

const imageAuthenticityScanFlow = ai.defineFlow(
  {
    name: 'imageAuthenticityScanFlow',
    inputSchema: ImageAuthenticityScanInputSchema,
    outputSchema: ImageAuthenticityScanOutputSchema,
  },
  async (input) => {
    const { output } = await imageAuthenticityPrompt(input);
    return output!;
  }
);

export async function imageAuthenticityScan(
  input: ImageAuthenticityScanInput
): Promise<ImageAuthenticityScanOutput> {
  return imageAuthenticityScanFlow(input);
}

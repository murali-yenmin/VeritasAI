
import { ai } from '@/ai/genkit';
import { z } from 'zod';

export const TextAuthenticityInputSchema = z.object({
  text: z.string().describe('The text to be analyzed.'),
});
export type TextAuthenticityInput = z.infer<typeof TextAuthenticityInputSchema>;

export const TextAuthenticityOutputSchema = z.object({
  isAiWritten: z
    .boolean()
    .describe('Whether the text is likely written by an AI.'),
  confidenceScore: z
    .number()
    .describe(
      'A confidence score (0-1) for the isAiWritten determination. 1 indicates high confidence.'
    ),
  plagiarismAnalysis: z
    .string()
    .describe(
      'A brief analysis of whether the text appears to be plagiarized from known sources.'
    ),
});
export type TextAuthenticityOutput = z.infer<typeof TextAuthenticityOutputSchema>;

const textAuthenticityPrompt = ai.definePrompt({
  name: 'textAuthenticityPrompt',
  input: { schema: TextAuthenticityInputSchema },
  output: { schema: TextAuthenticityOutputSchema },
  prompt: `You are a sophisticated AI detection tool. Analyze the following text for signs of AI authorship and potential plagiarism.

Text to analyze:
"{{{text}}}"

1.  Determine if the text is likely written by an AI. Provide a boolean result and a confidence score between 0 and 1.
2.  Provide a brief, one-sentence analysis regarding potential plagiarism. You don't need to cite specific sources, just give a general assessment (e.g., "The text appears original," or "The text contains phrases commonly found in existing online articles.").`,
});

const textAuthenticityScanFlow = ai.defineFlow(
  {
    name: 'textAuthenticityScanFlow',
    inputSchema: TextAuthenticityInputSchema,
    outputSchema: TextAuthenticityOutputSchema,
  },
  async (input) => {
    const { output } = await textAuthenticityPrompt(input);
    return output!;
  }
);

export async function textAuthenticityScan(
  input: TextAuthenticityInput
): Promise<TextAuthenticityOutput> {
  return textAuthenticityScanFlow(input);
}

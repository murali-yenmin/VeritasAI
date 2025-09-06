// Text authenticity scan flow to determine the likelihood of AI authorship.

'use server';

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TextAuthenticityInputSchema = z.object({
  text: z.string().describe('The text to be analyzed for AI authorship.'),
});
export type TextAuthenticityInput = z.infer<typeof TextAuthenticityInputSchema>;

const TextAuthenticityOutputSchema = z.object({
  isAiWritten: z.boolean().describe('Whether the text is likely AI-written.'),
  confidenceScore: z.number().describe('The confidence score of AI authorship (0-1).'),
  plagiarismAnalysis: z.string().describe('Analysis of potential plagiarism in the text.'),
});
export type TextAuthenticityOutput = z.infer<typeof TextAuthenticityOutputSchema>;

export async function textAuthenticityScan(input: TextAuthenticityInput): Promise<TextAuthenticityOutput> {
  return textAuthenticityScanFlow(input);
}

const textAuthenticityPrompt = ai.definePrompt({
  name: 'textAuthenticityPrompt',
  input: {schema: TextAuthenticityInputSchema},
  output: {schema: TextAuthenticityOutputSchema},
  prompt: `Analyze the following text to determine the likelihood of AI authorship, provide a confidence score (0-1), and give a plagiarism analysis:\n\nText: {{{text}}}`,
});

const textAuthenticityScanFlow = ai.defineFlow(
  {
    name: 'textAuthenticityScanFlow',
    inputSchema: TextAuthenticityInputSchema,
    outputSchema: TextAuthenticityOutputSchema,
  },
  async input => {
    const {output} = await textAuthenticityPrompt(input);
    return output!;
  }
);

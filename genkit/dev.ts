import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/googleai';
import { genkitNext } from '@genkit-ai/next';

// Import flows
import '../src/ai/flows/image-authenticity-scan';
import '../src/ai/flows/text-authenticity-scan';

export default genkit({
  plugins: [
    googleAI(),
    genkitNext(),
  ],
  logLevel: 'debug',
  enableTracingAndMetrics: true,
});

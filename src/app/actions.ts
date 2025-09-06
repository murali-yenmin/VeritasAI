'use server';

import {
  imageAuthenticityScan,
  type ImageAuthenticityScanOutput,
} from '@/ai/flows/image-authenticity-scan';
import {
  textAuthenticityScan,
  type TextAuthenticityOutput,
} from '@/ai/flows/text-authenticity-scan';
import { z } from 'zod';

const readFileAsDataURI = (file: File): Promise<string> => {
  const fileBuffer = Buffer.from(await file.arrayBuffer());
  return `data:${file.type};base64,${fileBuffer.toString('base64')}`;
};

const imageSchema = z.object({
  image: z.instanceof(File).refine(file => file.size > 0, 'Image is required.'),
});

type ImageScanState = {
  result: ImageAuthenticityScanOutput | null;
  error: string | null;
};

export async function handleImageScan(
  prevState: ImageScanState | null,
  formData: FormData
): Promise<ImageScanState> {
  try {
    const validatedFields = imageSchema.safeParse({ image: formData.get('image') });

    if (!validatedFields.success) {
      return { result: null, error: validatedFields.error.errors[0].message };
    }

    const { image } = validatedFields.data;

    if (!image.type.startsWith('image/')) {
        return { result: null, error: 'Invalid file type. Please upload an image.'};
    }

    const photoDataUri = await readFileAsDataURI(image);
    const result = await imageAuthenticityScan({ photoDataUri });
    return { result, error: null };
  } catch (e) {
    console.error(e);
    const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
    return { result: null, error: `Image scan failed: ${errorMessage}` };
  }
}

const textSchema = z.object({
  text: z.string().min(50, { message: 'Text must be at least 50 characters long.' }),
});

type TextScanState = {
    result: TextAuthenticityOutput | null;
    error: string | null;
}

export async function handleTextScan(
  prevState: TextScanState | null,
  formData: FormData
): Promise<TextScanState> {
    try {
        const validatedFields = textSchema.safeParse({ text: formData.get('text') });
    
        if (!validatedFields.success) {
            return { result: null, error: validatedFields.error.errors[0].message };
        }
    
        const { text } = validatedFields.data;
        const result = await textAuthenticityScan({ text });
        return { result, error: null };
    } catch(e) {
        console.error(e);
        const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
        return { result: null, error: `Text scan failed: ${errorMessage}` };
    }
}

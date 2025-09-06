'use server';

import { imageAuthenticityScan } from "@/ai/flows/image-authenticity-scan";
import { textAuthenticityScan } from "@/ai/flows/text-authenticity-scan";

function toDataUri(buffer: Buffer, contentType: string): string {
  return `data:${contentType};base64,${buffer.toString('base64')}`;
}

export async function handleImageScan(prevState: any, formData: FormData) {
  const imageFile = formData.get('image') as File | null;
  
  if (!imageFile || imageFile.size === 0) {
    return { error: "Please provide an image file." };
  }

  try {
    const imageBuffer = Buffer.from(await imageFile.arrayBuffer());
    const photoDataUri = toDataUri(imageBuffer, imageFile.type);
    
    const result = await imageAuthenticityScan({ photoDataUri });
    return { result };
  } catch (e: any) {
    console.error(e);
    return { error: e.message || "An unexpected error occurred during the scan." };
  }
}

export async function handleTextScan(prevState: any, formData: FormData) {
  const text = formData.get('text') as string | null;

  if (!text || text.trim().length === 0) {
    return { error: "Please provide some text to analyze." };
  }

  try {
    const result = await textAuthenticityScan({ text });
    return { result };
  } catch (e: any) {
    console.error(e);
    return { error: e.message || "An unexpected error occurred during the scan." };
  }
}

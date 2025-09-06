"use client";

import { useState, useRef, useEffect, useActionState } from 'react';
import Image from 'next/image';
import { handleImageScan, handleTextScan } from '@/app/actions';
import { ScanResults } from '@/components/scan-results';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { FileImage, FileText, Loader2, Upload, X } from 'lucide-react';
import type { ImageAuthenticityScanOutput } from "@/ai/flows/image-authenticity-scan";
import type { TextAuthenticityOutput } from "@/ai/flows/text-authenticity-scan";
import { useToast } from "@/hooks/use-toast";
import { useFormStatus } from 'react-dom';

type FinalResult = (ImageAuthenticityScanOutput & { type: 'image' }) | (TextAuthenticityOutput & { type: 'text' });

export function ScanForm() {
  const [finalResult, setFinalResult] = useState<FinalResult | null>(null);
  const [activeTab, setActiveTab] = useState<'image' | 'text'>('image');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const textInputRef = useRef<HTMLTextAreaElement>(null);
  const { toast } = useToast();

  const [imageState, imageFormAction, isImagePending] = useActionState(handleImageScan, null);
  const [textState, textFormAction, isTextPending] = useActionState(handleTextScan, null);

  useEffect(() => {
    if (imageState?.result) {
      setFinalResult({ ...imageState.result, type: 'image' });
    } else if (imageState?.error) {
      toast({ variant: "destructive", title: "Image Scan Error", description: imageState.error });
    }
  }, [imageState, toast]);

  useEffect(() => {
    if (textState?.result) {
      setFinalResult({ ...textState.result, type: 'text' });
    } else if (textState?.error) {
      toast({ variant: "destructive", title: "Text Scan Error", description: textState.error });
    }
  }, [textState, toast]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (imagePreview) URL.revokeObjectURL(imagePreview);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const clearImage = () => {
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImagePreview(null);
    if (imageInputRef.current) {
      imageInputRef.current.value = "";
    }
  };
  
  const resetForm = () => {
    setFinalResult(null);
    clearImage();
    if (textInputRef.current) textInputRef.current.value = "";
  };
  
  if (finalResult) {
    return (
      <div className="w-full max-w-2xl space-y-4 flex flex-col items-center">
        <ScanResults result={finalResult} />
        <Button variant="outline" onClick={resetForm}>
          Scan Another
        </Button>
      </div>
    );
  }

  const SubmitButton = ({ pending }: { pending: boolean }) => {
    return (
      <Button type="submit" disabled={pending} className="w-full sm:w-auto">
        {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Scan'}
      </Button>
    );
  };

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle>Authenticity Check</CardTitle>
        <CardDescription>Upload an image or paste text to check for AI generation and manipulation.</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'image' | 'text')} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="image"><FileImage className="mr-2 h-4 w-4" />Image Scan</TabsTrigger>
            <TabsTrigger value="text"><FileText className="mr-2 h-4 w-4" />Text Scan</TabsTrigger>
          </TabsList>
          
          <TabsContent value="image" className="pt-6">
            <form action={imageFormAction} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="image-upload" className="sr-only">Image File</Label>
                {imagePreview ? (
                  <div className="relative w-full aspect-video rounded-lg overflow-hidden border bg-muted">
                    <Image src={imagePreview} alt="Image preview" fill className="object-contain" />
                    <Button variant="destructive" size="icon" className="absolute top-2 right-2 h-8 w-8 rounded-full shadow-md" onClick={clearImage} type="button">
                      <X className="h-4 w-4" />
                      <span className="sr-only">Remove image</span>
                    </Button>
                  </div>
                ) : (
                  <div className="flex items-center justify-center w-full">
                    <Label htmlFor="image-upload" className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer bg-card hover:bg-muted/50 transition-colors">
                      <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center">
                        <Upload className="w-8 h-8 mb-4 text-muted-foreground" />
                        <p className="mb-2 text-sm text-muted-foreground"><span className="font-semibold text-primary">Click to upload</span> or drag & drop</p>
                        <p className="text-xs text-muted-foreground">PNG, JPG, WEBP, etc.</p>
                      </div>
                      <Input id="image-upload" name="image" type="file" className="hidden" onChange={handleFileChange} accept="image/*" ref={imageInputRef} required />
                    </Label>
                  </div>
                )}
              </div>
              <div className="flex justify-end">
                <SubmitButton pending={isImagePending} />
              </div>
            </form>
          </TabsContent>

          <TabsContent value="text" className="pt-6">
            <form action={textFormAction} className="space-y-6">
              <div className="grid w-full gap-1.5">
                <Label htmlFor="text-input" className="sr-only">Text Content</Label>
                <Textarea
                  id="text-input"
                  name="text"
                  placeholder="Paste your text here to analyze..."
                  className="min-h-[160px] resize-y"
                  ref={textInputRef}
                  required
                />
              </div>
              <div className="flex justify-end">
                <SubmitButton pending={isTextPending} />
              </div>
            </form>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

"use client";

import type { ImageAuthenticityScanOutput } from "@/ai/flows/image-authenticity-scan";
import type { TextAuthenticityOutput } from "@/ai/flows/text-authenticity-scan";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, CheckCircle2, Bot } from "lucide-react";
import { CircularProgress } from "@/components/circular-progress";
import { useEffect, useState } from "react";

type ScanResultsProps = {
  result: (ImageAuthenticityScanOutput & { type: 'image' }) | (TextAuthenticityOutput & { type: 'text' });
};

export function ScanResults({ result }: ScanResultsProps) {
  const [animatedScore, setAnimatedScore] = useState(0);

  const score = result.type === 'image'
    ? result.trustScore
    : (1 - result.confidenceScore) * 100;
  
  const scoreLabel = result.type === 'image' ? "Authentic" : "Human";

  let resultTitle: string;
  let resultDescription: string;
  let ResultIcon: React.ElementType;

  if (score > 75) {
    resultTitle = `Likely ${scoreLabel}`;
    resultDescription = "Our analysis found no significant signs of AI generation or manipulation.";
    ResultIcon = CheckCircle2;
  } else if (score > 40) {
    resultTitle = 'Potentially Altered / AI-assisted';
    resultDescription = "Our analysis detected characteristics that may indicate AI involvement or editing.";
    ResultIcon = AlertCircle;
  } else {
    resultTitle = 'Likely AI-Generated / Manipulated';
    resultDescription = "Our analysis found strong evidence of AI generation or significant manipulation.";
    ResultIcon = Bot;
  }

  useEffect(() => {
    const timeout = setTimeout(() => setAnimatedScore(score), 100);
    return () => clearTimeout(timeout);
  }, [score]);


  return (
    <Card className="w-full max-w-2xl animate-in fade-in-50 slide-in-from-bottom-5 duration-500">
      <CardHeader className="text-center">
        <div className="flex justify-center">
            <ResultIcon className={`h-10 w-10 mb-2 ${score > 75 ? "text-chart-2" : score > 40 ? "text-chart-4" : "text-destructive"}`} />
        </div>
        <CardTitle>{resultTitle}</CardTitle>
        <CardDescription>{resultDescription}</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-6">
        <div className="flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-6 sm:gap-12 p-6 bg-muted/50 rounded-lg">
          <div className="relative">
            <CircularProgress value={animatedScore} />
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-bold text-foreground">{Math.round(score)}%</span>
              <span className="text-sm text-muted-foreground">{scoreLabel}</span>
            </div>
          </div>
          <div className="flex-1 text-center sm:text-left space-y-4">
            <h3 className="font-semibold text-lg border-b pb-2">Analysis Details</h3>
            {result.type === 'image' ? (
                <p className="text-muted-foreground text-sm pt-2">{result.explanation}</p>
            ) : (
                <div className="space-y-4 pt-2">
                    <div className="flex items-center justify-center sm:justify-start gap-2">
                        <Badge variant={result.isAiWritten ? "destructive" : "default"}>
                            {result.isAiWritten ? 'AI Authorship Detected' : 'Likely Human-Written'}
                        </Badge>
                        <span className="text-muted-foreground text-sm">({(result.confidenceScore * 100).toFixed(0)}% confidence)</span>
                    </div>
                    <div>
                        <h4 className="font-medium mt-4 mb-1">Plagiarism Analysis</h4>
                        <p className="text-muted-foreground text-sm">{result.plagiarismAnalysis}</p>
                    </div>
                </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

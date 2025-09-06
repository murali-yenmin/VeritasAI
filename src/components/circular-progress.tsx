import * as React from "react";
import { cn } from "@/lib/utils";

interface CircularProgressProps extends React.SVGProps<SVGSVGElement> {
  value?: number;
}

const CircularProgress = React.forwardRef<SVGSVGElement, CircularProgressProps>(
  ({ className, value = 0, ...props }, ref) => {
    const r = 45;
    const circ = 2 * Math.PI * r;
    const strokePct = ((100 - value) * circ) / 100;
    
    let strokeColor;
    if (value > 75) {
        strokeColor = "hsl(var(--chart-2))";
    } else if (value > 40) {
        strokeColor = "hsl(var(--chart-4))";
    } else {
        strokeColor = "hsl(var(--destructive))";
    }

    return (
      <svg
        ref={ref}
        width="120"
        height="120"
        viewBox="0 0 100 100"
        className={cn("transform -rotate-90", className)}
        {...props}
      >
        <circle
          cx="50"
          cy="50"
          r={r}
          fill="transparent"
          stroke="hsl(var(--border))"
          strokeWidth="8"
        />
        <circle
          cx="50"
          cy="50"
          r={r}
          fill="transparent"
          stroke={strokeColor}
          strokeWidth="8"
          strokeDasharray={circ}
          strokeDashoffset={strokePct}
          strokeLinecap="round"
          className="transition-[stroke-dashoffset] duration-700 ease-out"
        />
      </svg>
    );
  }
);
CircularProgress.displayName = "CircularProgress";

export { CircularProgress };

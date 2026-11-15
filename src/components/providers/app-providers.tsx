"use client";

import { MotionConfig } from "motion/react";
import { ThemeProvider } from "next-themes";
import { TooltipProvider } from "@/components/ui/tooltip";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="light"
      enableSystem={false}
      disableTransitionOnChange
    >
      {/* "user" = honour prefers-reduced-motion for every motion component */}
      <MotionConfig reducedMotion="user">
        <TooltipProvider delayDuration={250}>{children}</TooltipProvider>
      </MotionConfig>
    </ThemeProvider>
  );
}

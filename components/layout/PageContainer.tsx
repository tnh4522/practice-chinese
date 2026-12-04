import React from "react";
import { cn } from "@/lib/utils";

interface PageContainerProps {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  hideHeader?: boolean;
}

export function PageContainer({
  title,
  actions,
  children,
  className,
}: PageContainerProps) {
  return (
    <div
      className={cn(
        "mx-auto w-full max-w-7xl px-3.5 py-4 sm:px-6 sm:py-5 lg:px-8 lg:py-5",
        className
      )}
    >
      <h1 className="sr-only">{title}</h1>
      {actions && (
        <div className="mb-5 flex flex-wrap items-center justify-end gap-2">
          {actions}
        </div>
      )}
      <div className="space-y-5 sm:space-y-7">{children}</div>
    </div>
  );
}

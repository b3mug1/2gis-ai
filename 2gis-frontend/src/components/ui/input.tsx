import * as React from "react";
import { cn } from "@/utils/cn";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  leftIcon?: React.ReactNode;
  rightElement?: React.ReactNode;
  containerClassName?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, containerClassName, leftIcon, rightElement, type, ...props }, ref) => {
    return (
      <div className={cn("relative flex items-center w-full", containerClassName)}>
        {leftIcon && (
          <span className="pointer-events-none absolute left-3 flex items-center text-[hsl(var(--muted-foreground))]">
            {leftIcon}
          </span>
        )}
        <input
          type={type}
          ref={ref}
          className={cn(
            "flex h-9 w-full rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] px-3 py-1.5 text-sm text-[hsl(var(--foreground))] shadow-2xs transition-colors",
            "placeholder:text-[hsl(var(--muted-foreground)/0.75)]",
            "focus:border-[hsl(var(--primary))] focus:outline-none focus:ring-2 focus:ring-[hsl(var(--primary)/0.15)]",
            "disabled:cursor-not-allowed disabled:opacity-50",
            leftIcon && "pl-9",
            rightElement && "pr-9",
            className
          )}
          {...props}
        />
        {rightElement && (
          <span className="absolute right-2 flex items-center">{rightElement}</span>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";

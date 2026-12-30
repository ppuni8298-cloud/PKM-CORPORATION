import * as React from "react";
import { Button, type ButtonProps } from "./button";
import { cn } from "@/lib/utils/cn";

export interface IconButtonProps extends Omit<ButtonProps, "size"> {
  /** Required accessible label for icon-only buttons */
  "aria-label": string;
  size?: "sm" | "md" | "lg";
}

export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ className, variant = "outline", size = "md", ...props }, ref) => {
    return (
      <Button
        ref={ref}
        variant={variant}
        size="icon"
        className={cn(
          size === "sm" && "h-9 w-9",
          size === "md" && "h-10 w-10",
          size === "lg" && "h-11 w-11",
          className
        )}
        {...props}
      />
    );
  }
);
IconButton.displayName = "IconButton";

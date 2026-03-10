/**
 * cn — className merge utility
 * Combines clsx + tailwind-merge for conditional + conflict-free class strings.
 */

import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

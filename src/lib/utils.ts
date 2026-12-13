import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getCategoryBadgeClasses(category: string): {
  bg: string;
  text: string;
  border: string;
  iconBg: string;
} {
  switch (category) {
    case 'recyclable':
      return {
        bg: 'bg-[#E5EBD8] text-[#30483B]',
        text: 'text-[#30483B]',
        border: 'border-[#91A779]/50',
        iconBg: 'bg-[#E5EBD8] text-[#30483B]',
      };
    case 'organic':
      return {
        bg: 'bg-[#F0F0E7] text-[#526B50]',
        text: 'text-[#526B50]',
        border: 'border-[#91A779]/50',
        iconBg: 'bg-[#E5EBD8] text-[#526B50]',
      };
    case 'ewaste':
      return {
        bg: 'bg-[#30483B] text-[#FFFFFF]',
        text: 'text-[#30483B]',
        border: 'border-[#30483B]/40',
        iconBg: 'bg-[#30483B] text-[#E5EBD8]',
      };
    case 'hazardous':
      return {
        bg: 'bg-[#303832] text-[#F0F0E7]',
        text: 'text-[#303832]',
        border: 'border-[#303832]/40',
        iconBg: 'bg-[#303832] text-[#F0F0E7]',
      };
    case 'context_dependent':
      return {
        bg: 'bg-[#F0F0E7] text-[#303832]',
        text: 'text-[#526B50]',
        border: 'border-[#91A779]/60',
        iconBg: 'bg-[#E5EBD8] text-[#526B50]',
      };
    case 'general':
    default:
      return {
        bg: 'bg-[#F0F0E7] text-[#777E79]',
        text: 'text-[#777E79]',
        border: 'border-[#777E79]/30',
        iconBg: 'bg-[#F0F0E7] text-[#777E79]',
      };
  }
}

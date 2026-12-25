import type { HTMLAttributes } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap transition-colors',
  {
    variants: {
      variant: {
        default: 'border-[#DCE3EE] bg-[#EEF3F9] text-[#0F1B2D]',
        navy: 'border-[#132542] bg-[#132542] text-white',
        primary: 'border-[#3B6EA5]/25 bg-[#3B6EA5]/10 text-[#2E5A8A]',
        ice: 'border-[#9FD0FF]/35 bg-[#9FD0FF]/15 text-[#9FD0FF]',
        success: 'border-[#17734A]/25 bg-[#ECF7F1] text-[#17734A]',
        warning: 'border-[#8A5A00]/25 bg-[#FEF6E6] text-[#8A5A00]',
        danger: 'border-[#B42318]/25 bg-[#FDF2F1] text-[#B42318]',
        outline: 'border-[#DCE3EE] bg-white text-[#52627A]',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export interface BadgeProps
  extends HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

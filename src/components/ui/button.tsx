import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B6EA5] disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'bg-[#3B6EA5] text-white hover:bg-[#2E5A8A]',
        navy: 'bg-[#132542] text-white hover:bg-[#0B172B]',
        outline:
          'border border-[#DCE3EE] bg-white text-[#0F1B2D] hover:bg-[#EEF3F9]',
        ghost: 'text-[#52627A] hover:bg-[#EEF3F9] hover:text-[#0F1B2D]',
        destructive: 'bg-[#B42318] text-white hover:bg-[#911C13]',
        destructiveOutline:
          'border border-[#B42318]/30 bg-white text-[#B42318] hover:bg-[#FDF2F1]',
        link: 'text-[#3B6EA5] underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-9 px-4 py-2',
        sm: 'h-8 rounded-md px-3 text-xs',
        lg: 'h-10 px-5',
        icon: 'h-9 w-9',
        iconSm: 'h-8 w-8 rounded-md',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        ref={ref}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';

export { buttonVariants };

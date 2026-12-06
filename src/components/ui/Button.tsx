import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Loader } from './Loader';

export type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'ghost' | 'inverse' | 'outline-inverse';
export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon';

const base =
  'btn-premium group relative inline-flex select-none items-center justify-center gap-2 overflow-hidden rounded-lg font-semibold ' +
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-500 ' +
  'disabled:pointer-events-none disabled:opacity-50';

const variants: Record<ButtonVariant, string> = {
  primary: 'btn-sheen bg-teal-900 text-white shadow-sm ring-1 ring-inset ring-white/10 hover:bg-teal-800 hover:shadow-[0_12px_28px_-12px_rgba(9,26,52,0.7),0_0_0_1px_rgba(193,154,69,0.35)]',
  secondary: 'border border-slate-300 bg-white text-teal-900 hover:border-gold-500 hover:shadow-[0_10px_24px_-14px_rgba(9,26,52,0.35)]',
  inverse: 'btn-sheen-dark bg-gold-400 text-teal-950 hover:bg-gold-300 hover:shadow-[0_12px_30px_-10px_rgba(210,170,87,0.55)]',
  'outline-inverse': 'border border-white/25 text-white hover:border-gold-300/80 hover:bg-white/10',
  tertiary: 'bg-transparent text-inherit underline-offset-4 hover:underline',
  ghost: 'bg-transparent text-inherit hover:bg-slate-100',
};

const sizes: Record<ButtonSize, string> = {
  sm: 'h-8 px-4 text-xs',
  md: 'h-10 px-5 text-sm',
  lg: 'h-12 px-6 text-[15px]',
  icon: 'h-10 w-10',
};

/** One class recipe for every button and button-shaped link in the product. */
export function buttonClasses(variant: ButtonVariant = 'primary', size: ButtonSize = 'md', className = '') {
  return `${base} ${variants[variant]} ${sizes[size]} ${className}`.trim();
}

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className = '', variant = 'primary', size = 'md', isLoading = false, children, disabled, ...props }, ref) => (
    <button ref={ref} className={buttonClasses(variant, size, className)} disabled={disabled || isLoading} {...props}>
      {isLoading && <Loader size="sm" className="mr-1" />}
      {children}
    </button>
  ),
);
Button.displayName = 'Button';

/** Same look as Button, rendered as a Next link. `arrow` adds a trailing arrow that nudges on hover. */
export function ButtonLink({
  href,
  variant = 'primary',
  size = 'lg',
  arrow = false,
  className = '',
  children,
}: {
  href: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  arrow?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Link href={href} className={buttonClasses(variant, size, className)}>
      {children}
      {arrow && <ArrowRight className="h-4 w-4 transition-transform duration-300 ease-out-expo group-hover:translate-x-1" aria-hidden />}
    </Link>
  );
}

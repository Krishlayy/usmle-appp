import React from 'react';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  elevation?: 'flat' | 'subtle' | 'elevated';
  /** Lifts and brightens on hover; use for cards that are links or buttons. */
  interactive?: boolean;
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className = '', elevation = 'subtle', interactive = false, children, ...props }, ref) => {

    // Light surfaces: hairline border, soft shadow on elevated.
    const elevations = {
      flat: 'border border-transparent bg-slate-50',
      subtle: 'border border-slate-200 bg-white',
      elevated: 'border border-slate-200 bg-white shadow-[0_8px_30px_rgba(15,23,42,0.06)]',
    };

    const combinedClasses = `rounded-2xl text-slate-900 ${elevations[elevation]} ${interactive ? 'hover-lift' : ''} ${className}`;

    return (
      <div ref={ref} className={combinedClasses} {...props}>
        {children}
      </div>
    );
  }
);

Card.displayName = 'Card';
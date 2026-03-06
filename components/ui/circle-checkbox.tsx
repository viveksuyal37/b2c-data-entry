'use client'

import * as CheckboxPrimitive from '@radix-ui/react-checkbox'
import * as React from 'react'

import { cn } from '@/components/ui/utils'
import { Check } from 'lucide-react'

const CircleCheckbox = React.forwardRef<
  React.ElementRef<typeof CheckboxPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root>
>(({ className, color = 'green', ...props }, ref) => {
  const indicatorColorClass =
    color === 'red' ? 'bg-red-500 text-current' : 'bg-btn-green-gradient text-current'
  const focusShadowClass =
    color === 'red'
      ? 'focus:shadow-[0_0_0_4px_rgba(255,0,0,0.2)]'
      : 'focus:shadow-[0_0_0_4px_rgba(0,161,133,0.2)]'

  return (
    <CheckboxPrimitive.Root
      ref={ref}
      className={cn(
        'peer relative size-3.5 shrink-0 overflow-hidden rounded-full focus:border-transparent focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary data-[state=checked]:text-white',
        className,
        focusShadowClass,
      )}
      {...props}
    >
      <span className="flex-center absolute inset-0 z-10 size-full bg-gray71 text-white">
        <Check className="size-3" />
      </span>
      <CheckboxPrimitive.Indicator
        className={cn('flex-center relative z-10 size-3.5', indicatorColorClass)}
      >
        <Check className="size-3" />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
})
CircleCheckbox.displayName = CheckboxPrimitive.Root.displayName

export { CircleCheckbox }

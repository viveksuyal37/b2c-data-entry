'use client'

import * as CircleRadioGroupPrimitive from '@radix-ui/react-radio-group'
import { Check } from 'lucide-react'
import * as React from 'react'

import { cn } from '@/components/ui/utils'

const CircleRadioGroup = React.forwardRef<
  React.ElementRef<typeof CircleRadioGroupPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof CircleRadioGroupPrimitive.Root>
>(({ className, ...props }, ref) => {
  return (
    <CircleRadioGroupPrimitive.Root className={cn('grid gap-2', className)} {...props} ref={ref} />
  )
})
CircleRadioGroup.displayName = CircleRadioGroupPrimitive.Root.displayName

const CircleRadioGroupItem = React.forwardRef<
  React.ElementRef<typeof CircleRadioGroupPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof CircleRadioGroupPrimitive.Item>
>(({ className, ...props }, ref) => {
  return (
    <CircleRadioGroupPrimitive.Item
      ref={ref}
      className={cn(
        'peer relative size-4 shrink-0 overflow-hidden rounded-full disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary data-[state=checked]:text-white',
        className,
      )}
      {...props}
    >
      <span className="flex-center absolute inset-0 z-10 size-full bg-gray71 text-background">
        <Check className="size-2.5" />
      </span>
      <CircleRadioGroupPrimitive.Indicator className="flex-center relative z-10 size-3 bg-btn-green-gradient text-current 2xl:size-4">
        <Check className="size-2.5" />
      </CircleRadioGroupPrimitive.Indicator>
    </CircleRadioGroupPrimitive.Item>
  )
})
CircleRadioGroupItem.displayName = CircleRadioGroupPrimitive.Item.displayName

export { CircleRadioGroup, CircleRadioGroupItem }

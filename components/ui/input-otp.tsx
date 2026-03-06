'use client'

import { OTPInput, OTPInputContext } from 'input-otp'
import { Dot } from 'lucide-react'
import * as React from 'react'

import { cn } from '@/components/ui/utils'
import { Div } from './div'

const InputOTP = React.forwardRef<
  React.ElementRef<typeof OTPInput>,
  React.ComponentPropsWithoutRef<typeof OTPInput> & { masked?: boolean }
>(({ className, containerClassName, ...props }, ref) => (
  <OTPInput
    ref={ref}
    containerClassName={cn(
      'flex items-center gap-2 has-[:disabled]:opacity-50',
      containerClassName,
    )}
    className={cn('disabled:cursor-not-allowed', className)}
    {...props}
  />
))
InputOTP.displayName = 'InputOTP'

const InputOTPGroup = React.forwardRef<
  React.ElementRef<'div'>,
  React.ComponentPropsWithoutRef<'div'>
>(({ className, ...props }, ref) => (
  <Div ref={ref} className={cn('flex-between mx-auto w-full', className)} {...props} />
))
InputOTPGroup.displayName = 'InputOTPGroup'

const InputOTPSlot = React.forwardRef<
  React.ElementRef<'div'>,
  React.ComponentPropsWithoutRef<'div'> & {
    index: number
    masked?: boolean
  }
>(({ index, className, masked = false, ...props }, ref) => {
  const inputOTPContext = React.useContext(OTPInputContext)
  const { char, hasFakeCaret, isActive } = inputOTPContext.slots[index]

  const displayChar = masked && char ? '•' : char

  return (
    <Div
      ref={ref}
      className={cn(
        'relative flex size-10 items-center justify-center rounded-lg border border-input text-sm transition-all',
        isActive && 'z-10 border-primary',
        className,
      )}
      {...props}
    >
      {displayChar}
      {hasFakeCaret && (
        <Div className="flex-center pointer-events-none absolute inset-0">
          <Div className="animate-caret-blink h-4 w-px bg-foreground duration-1000" />
        </Div>
      )}
    </Div>
  )
})
InputOTPSlot.displayName = 'InputOTPSlot'

const InputOTPSeparator = React.forwardRef<
  React.ElementRef<'div'>,
  React.ComponentPropsWithoutRef<'div'>
>(({ ...props }, ref) => (
  <Div ref={ref} role="separator" {...props}>
    <Dot />
  </Div>
))
InputOTPSeparator.displayName = 'InputOTPSeparator'

export { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot }

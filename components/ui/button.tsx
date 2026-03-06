import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import * as React from 'react'

import { cn } from '@/components/ui/utils'
import { Loader2 } from 'lucide-react'
import Image, { StaticImageData } from 'next/image'

const buttonVariants = cva(
  'inline-flex items-center justify-center whitespace-nowrap outline-none rounded-lg text-sm font-medium transition-colors disabled:pointer-events-none disabled:opacity-80 gap-1.5',
  {
    variants: {
      variant: {
        default: 'bg-primary text-white hover:bg-primary dark:bg-darkBlack dark:text-gray48',
        destructive: 'bg-destructive text-white hover:bg-black',
        outline: 'border border-input',
        secondary:
          'bg-gray5 text-black hover:bg-black hover:text-white dark:hover:bg-grayBlue dark:bg-whiteSmoke ',
        success: 'bg-green-gradient text-white',
        ghost: 'hover:text-accent-foreground text-sm !p-0 font-normal text-primary ',
        link: 'text-primary underline-offset-4 hover:underline',
      },
      size: {
        default: 'px-4 lg:px-4 py-3',
        sm: 'h-9 rounded-md px-3',
        lg: 'h-[50px] rounded-lg px-4 py-3',
        icon: 'h-8 w-8 sm:h-10 sm:w-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
  VariantProps<typeof buttonVariants> {
  asChild?: boolean
  icon?: string | StaticImageData
  iconClassName?: string
  isLoading?: boolean
  title?: string
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      asChild = false,
      icon,
      iconClassName,
      isLoading = false,
      title,
      children,
      ...props
    },
    ref,
  ) => {
    const Comp = asChild ? Slot : 'button'

    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        type="button"
        disabled={isLoading}
        title={title}
        {...props}
      >
        {isLoading ? (
          <Loader2 className="mx-auto size-5 animate-spin" />
        ) : (
          <div className="flex items-center gap-1 cursor-pointer">
            {icon && (
              <Image
                src={icon}
                alt="icon"
                width={14}
                height={14}
                className={iconClassName}
              />
            )}

            {children}
            {title && <span>{title}</span>}
          </div>
        )}
      </Comp>
    )
  },
)

Button.displayName = 'Button'

Button.displayName = 'Button'

export { Button, buttonVariants }

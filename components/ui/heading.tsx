import { cn } from '@/components/ui/utils'
import React, { CSSProperties, FC, memo, ReactNode } from 'react'

interface HeadingProps {
  variant: 1 | 2 | 3 | 4 | 5 | 6
  children: ReactNode
  className?: string
  style?: CSSProperties
}

const Heading: FC<HeadingProps> = memo(({ variant, children, className, style }) => {
  const HeadingTag = `h${variant}` as keyof React.JSX.IntrinsicElements

  return (
    <HeadingTag className={cn(className)} style={style}>
      {children}
    </HeadingTag>
  )
})

Heading.displayName = 'Heading'

export default Heading

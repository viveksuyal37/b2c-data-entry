import { cn } from '@/components/ui/utils'
import React, { CSSProperties, FC, memo, ReactNode } from 'react'

interface DivProps extends React.HTMLProps<HTMLDivElement> {
  children?: ReactNode
  className?: string
  style?: CSSProperties
}

const DivComponent: FC<DivProps> = ({ children, className, style, ...props }) => {
  return (
    <div className={cn(className)} style={style} {...props}>
      {children}
    </div>
  )
}

export const Div = memo(DivComponent)

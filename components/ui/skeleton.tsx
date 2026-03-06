import { cn } from '@/components/ui/utils'
import React from 'react'
import { Div } from './div'

function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <Div
      className={cn('animate-pulse rounded-md bg-muted dark:bg-gray800', className)}
      {...props}
    />
  )
}

export { Skeleton }

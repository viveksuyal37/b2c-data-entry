import { cn } from '@/components/ui/utils'
import { RotateCcw } from 'lucide-react'
import React from 'react'
import { Button } from './button'

interface RefreshProps {
  clickAction: () => void
  isFetching: boolean
  iconClassName?: string
  variant?: string
  className?: string
}

const RefreshButton: React.FC<RefreshProps> = ({
  clickAction,
  isFetching,
  variant,
  iconClassName,
  className,
}: any) => {
  return (
    <Button
      onClick={clickAction}
      className={cn(
        '!h-[50px] w-12 !p-0 2xl:w-14',
        isFetching && 'animate-spin spin-out',
        className,
      )}
      variant={variant || 'ghost'}
    >
      <RotateCcw className={cn('size-5', 'text-iconCurrentColor', iconClassName)} />
    </Button>
  )
}

export { RefreshButton }

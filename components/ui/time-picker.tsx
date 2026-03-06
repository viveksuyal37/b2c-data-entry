'use client'

import { cn } from '@/components/ui/utils'
import { Clock } from 'lucide-react'
import * as React from 'react'
import { Div } from './div'

interface TimePickerProps {
  value?: string
  onChange?: (time: string) => void
  className?: string
  disabled?: boolean
}

const TimePicker: React.FC<TimePickerProps> = ({
  value,
  onChange,
  className,
  disabled = false,
}) => {
  const [open, setOpen] = React.useState(false)
  const [hour, setHour] = React.useState<string>('')
  const [minute, setMinute] = React.useState<string>('')

  React.useEffect(() => {
    if (value) {
      const [h, m] = value.split(':')
      setHour(h)
      setMinute(m)
    }
  }, [value])

  const handleSelect = (h: string, m: string) => {
    if (disabled) return
    setHour(h)
    setMinute(m)
    onChange?.(`${h}:${m}`)
    setOpen(false)
  }

  const handleToggle = () => {
    if (!disabled) setOpen((prev) => !prev)
  }

  const hours = Array.from({ length: 24 }, (_, i) => i.toString().padStart(2, '0'))
  const minutes = Array.from({ length: 60 }, (_, i) => i.toString().padStart(2, '0'))

  return (
    <Div className="relative w-full">
      <button
        type="button"
        className={cn(
          'peer flex h-12 w-full items-center justify-between rounded border border-input bg-transparent px-4 text-sm font-medium text-primary transition-colors placeholder:font-normal focus:border-primary focus-visible:outline-none sm:rounded-lg',
          disabled
            ? 'cursor-not-allowed bg-input text-muted-foreground opacity-60'
            : 'hover:border-primary',
          className,
        )}
        onClick={handleToggle}
        disabled={disabled}
      >
        {hour && minute ? `${hour}:${minute}` : '--:--'}
        <Clock className="h-4 w-4 text-gray-500" />
      </button>

      {open && !disabled && (
        <Div className="dark:bg-dark absolute z-50 mt-1 flex w-full rounded border bg-white shadow-lg">
          {/* Hours */}
          <Div className="max-h-48 w-1/2 overflow-y-auto">
            {hours.map((h) => (
              <div
                key={h}
                className={cn(
                  'cursor-pointer px-4 py-2 hover:bg-black hover:text-white dark:hover:bg-gray-700',
                  h === hour ? 'bg-primary text-white' : '',
                )}
                onClick={() => handleSelect(h, minute || '00')}
              >
                {h}
              </div>
            ))}
          </Div>

          <Div className="max-h-48 w-1/2 overflow-y-auto border-l">
            {minutes.map((m) => (
              <div
                key={m}
                className={cn(
                  'cursor-pointer px-4 py-2 hover:bg-black hover:text-white dark:hover:bg-gray-700',
                  m === minute ? 'bg-primary text-white' : '',
                )}
                onClick={() => handleSelect(hour || '00', m)}
              >
                {m}
              </div>
            ))}
          </Div>
        </Div>
      )}
    </Div>
  )
}

export default TimePicker

export { TimePicker }

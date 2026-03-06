'use client'

import { cn } from '@/components/ui/utils'
import { ComponentProps, createContext, useContext, useEffect, useRef, useState } from 'react'
import { DayPicker } from 'react-day-picker'
import 'react-day-picker/style.css'

const DropdownContext = createContext<{
  openDropdown: string | null
  setOpenDropdown: (_: string | null) => void
} | null>(null)

type CalendarProps = ComponentProps<typeof DayPicker>

const CustomCaption = (props: any) => {
  const { options, components, classNames, ...selectProps } = props
  const { openDropdown, setOpenDropdown } = useContext(DropdownContext)!
  const ariaLabel = selectProps['aria-label'] as unknown as string
  const isOpen = openDropdown === ariaLabel

  const toggleDropdown = (ariaLabel: string) => {
    setOpenDropdown(isOpen ? null : ariaLabel)
  }

  const handleSelect = (value: string) => {
    setOpenDropdown(null)
    if (selectProps.onChange) {
      selectProps.onChange({ target: { value } } as any)
    }
  }

  const selectedOption = options?.find(({ value }: any) => value === selectProps.value)

  return (
    <div className={classNames?.dropdown}
      style={{ position: 'relative' }}>
      <components.Select
        className={classNames?.dropdown}
        {...selectProps}
        value={selectProps.value}
        style={{
          position: 'absolute',
          opacity: 0,
          pointerEvents: 'none',
          height: 0,
          width: 0,
        }}
      >
        {options?.map(({ value, label, disabled }: any) => (
          <components.Option key={value} value={value} disabled={disabled}>
            {label}
          </components.Option>
        ))}
      </components.Select>

      <div
        className="custom-dropdown"
        onClick={() => toggleDropdown(ariaLabel)}
        style={{ cursor: 'pointer', padding: '10px' }}
      >
        {selectedOption?.label}
        <components.Chevron
          orientation={isOpen ? 'up' : 'down'}
          size={18}
          className={classNames?.Chevron}

        />
      </div>

      {isOpen && (
        <div
          className="custom-dropdown-options mt-2 rounded-lg bg-gradient-to-b from-gray-500 to-primary text-white shadow-lg"
          style={{
            maxHeight: 240,
            overflowY: 'auto',
            position: 'absolute',
            top: 30,
            left: 5,
            zIndex: 100,
            padding: 5,
          }}
          onWheel={(e) => {
            e.stopPropagation()
            const target = e.currentTarget
            target.scrollTop += e.deltaY
          }}
        >
          {options?.map(({ value, label }: any) => (
            <div
              key={value}
              className="custom-option text-sm"
              data-value={value}
              onClick={() => handleSelect(value)}
              style={{ padding: '5px', cursor: 'pointer' }}
            >
              {label}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function Calendar({ className, showOutsideDays = true, ...props }: CalendarProps) {
  const [openDropdown, setOpenDropdown] = useState<string | null>(null)
  const calendarRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleVisibility = () => {
      if (calendarRef.current) {
        document.body.classList.add('calendar-visible')
      } else {
        document.body.classList.remove('calendar-visible')
      }
    }

    handleVisibility()

    return () => {
      document.body.classList.remove('calendar-visible')
    }
  }, [])

  return (
    <DropdownContext.Provider value={{ openDropdown, setOpenDropdown }}>
      <div ref={calendarRef}>
        <DayPicker
          components={{ Dropdown: CustomCaption }}
          captionLayout="dropdown"
          showOutsideDays={showOutsideDays}
          className={cn('p-3, !pointer-events-auto !z-[18]', className)}
          classNames={{
            nav_button_next: '*:!fill-primary *:size-4 size-7 flex-center bg-white rounded-sm',
            nav_button_previous: '*:!fill-primary *:size-4 size-7 flex-center bg-white rounded-sm',
            day_selected: cn(`border-gray48 !text-white`, {
              'bg-green-gradient': props.mode !== 'range',
              'rounded-full': props.mode !== 'range',
            }),
            day_range_start: `left-rounded !text-white`,
            day_range_end: `right-rounded !text-white`,
            day_range_middle: `bg-green !text-white`,
            caption: 'flex items-center justify-between p-2',
            caption_label: 'font-medium text-base text-white',
            month: 'border-0',
            day: cn(
              'disabled:bg-transparent disabled:text-gray48 hover:text-white text-white *:!size-10 p-0',
            ),
            day_today: 'is-today !text-white',
            dropdown_month: '!px-2 text-sm *:!h-[20px]',
            dropdown_year: '!px-2 text-sm',
          }}
          // fromYear={new Date().getFullYear() - 10}
          toYear={new Date().getFullYear() + 30}
          {...props}
        />
      </div>
    </DropdownContext.Provider>
  )
}

Calendar.displayName = 'Calendar'

export { Calendar }

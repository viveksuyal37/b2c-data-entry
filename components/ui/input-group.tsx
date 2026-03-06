import { FC } from 'react'
import { Input } from './input'

import { cn } from '@/components/ui/utils'
import { Div } from './div'
import { FormField, FormItem, FormLabel, FormMessage } from './form'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './select'

interface InputGroupProps {
  selectOptions?: string[]
  label: string
  inputName: string
  selectName: string
  defaultSelect?: string
  inputType?: string
  onSelectChange?: (_: string) => void
  [key: string]: any
  inputPlaceholder?: string
  required?: boolean
  className?: string
  selectDisable?: boolean
}

const InputGroup: FC<InputGroupProps> = ({
  inputType = 'text',
  label = '',
  selectOptions = [],
  onSelectChange,
  defaultSelect = '',
  form,
  selectName = '',
  inputName = '',
  inputPlaceholder = '',
  placeholder = '-',
  required = false,
  selectDisable = false,
  className,
  ...props
}) => {
  return (
    <Div className={cn(className)}>
      <FormLabel className={required ? 'required' : ''}>{label}</FormLabel>
      <Div className="flex" dir="ltr">
        <FormField
          control={form.control}
          name={inputName}
          render={({ field }) => (
            <FormItem className="w-full flex-1">
              <Input
                onChange={field.onChange}
                value={field.value}
                type={inputType}
                placeholder={inputPlaceholder}
                className={cn('!rounded-e-none', selectDisable && 'border-r-input')}
                {...props}
              />
              {(form.formState.errors[selectName] || form.formState.errors[inputName]) && (
                <FormMessage>
                  {form.formState.errors[selectName]?.message ||
                    form.formState.errors[inputName]?.message}
                </FormMessage>
              )}
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name={selectName}
          render={({ field }) => (
            <FormItem>
              <Select
                disabled={selectDisable}
                onValueChange={(value: string) => {
                  if (value) {
                    if (onSelectChange) {
                      onSelectChange(value)
                    } else {
                      field.onChange(value)
                    }
                  }
                }}
                value={field.value}
                defaultValue={defaultSelect}
              >
                <SelectTrigger
                  className={cn(
                    'h-12.5 w-fit min-w-28 max-w-36 gap-2 !rounded-l-none rounded-s-none border-l-0 text-left focus:outline-none 3xl:w-36',
                    !field.value
                      ? 'text-sm font-normal text-gray71'
                      : 'text-sm font-medium text-black',
                  )}
                >
                  <SelectValue placeholder={placeholder} />
                </SelectTrigger>
                <SelectContent className="select-clip relative right-1 min-w-[6rem] overflow-visible before:absolute before:-top-3 before:right-0 before:h-4 before:w-4 before:bg-popover">
                  {selectOptions?.map((option: string) => (
                    <SelectItem key={option} value={option}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormItem>
          )}
        />
      </Div>
    </Div>
  )
}

export default InputGroup

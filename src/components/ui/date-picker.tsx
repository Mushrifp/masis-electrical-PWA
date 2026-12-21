import { useRef, useState } from 'react'
import { CalendarDays } from 'lucide-react'
import { DayPicker } from 'react-day-picker'
import { Button } from './button'
import { formatExpenseDate } from '@/lib/expenseDate'
import 'react-day-picker/style.css'
import './date-picker.css'

interface DatePickerProps {
  id: string
  value: string
  onChange: (value: string) => void
}

export function DatePicker({ id, value, onChange }: DatePickerProps) {
  const [open, setOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const selected = value ? new Date(`${value}T12:00:00`) : undefined

  function selectDate(date: Date | undefined) {
    const nextValue = date
      ? `${String(date.getFullYear()).padStart(4, '0')}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
      : ''
    onChange(nextValue)
    setOpen(false)
    triggerRef.current?.focus()
  }

  return (
    <div className="grid gap-2">
      <Button
        ref={triggerRef}
        id={id}
        type="button"
        variant="outline"
        aria-expanded={open}
        aria-controls={open ? `${id}-calendar` : undefined}
        onClick={() => setOpen((previous) => !previous)}
        className="h-12 w-full justify-between border-input bg-white px-3 text-base font-normal"
      >
        <span className={value ? 'tabular-nums' : 'text-muted-foreground'}>
          {value ? formatExpenseDate(value) : 'DD/MM/YYYY'}
        </span>
        <CalendarDays className="size-5 text-muted-foreground" aria-hidden="true" />
      </Button>
      {open && (
        <div id={`${id}-calendar`} className="expense-datepicker flex flex-col items-center rounded-lg border bg-white p-2">
          <DayPicker
            mode="single"
            selected={selected}
            defaultMonth={selected}
            onSelect={selectDate}
            autoFocus
          />
          {value && (
            <Button type="button" variant="ghost" className="mt-1 h-11 text-sm" onClick={() => selectDate(undefined)}>
              Clear date
            </Button>
          )}
        </div>
      )}
    </div>
  )
}

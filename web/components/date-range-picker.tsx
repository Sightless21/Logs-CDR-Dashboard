"use client";

import * as React from "react";
import { format, startOfDay, endOfDay, subDays } from "date-fns";
import { CalendarIcon, X } from "lucide-react";
import { type DateRange } from "react-day-picker";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

interface DatePickerWithRangeProps {
  value?: DateRange;
  onChange?: (range: DateRange | undefined) => void;
  className?: string;
  placeholder?: string;
}

const PRESETS = [
  {
    label: "Today",
    getRange: () => ({
      from: startOfDay(new Date()),
      to: endOfDay(new Date()),
    }),
  },
  {
    label: "Yesterday",
    getRange: () => {
      const y = subDays(new Date(), 1);
      return { from: startOfDay(y), to: endOfDay(y) };
    },
  },
  {
    label: "7 days",
    getRange: () => ({
      from: startOfDay(subDays(new Date(), 6)),
      to: endOfDay(new Date()),
    }),
  },
  {
    label: "30 days",
    getRange: () => ({
      from: startOfDay(subDays(new Date(), 29)),
      to: endOfDay(new Date()),
    }),
  },
];

export function DatePickerWithRange({
  value,
  onChange,
  className,
  placeholder = "Pick a date range",
}: DatePickerWithRangeProps) {
  const [open, setOpen] = React.useState(false);

  const handleSelect = (range: DateRange | undefined) => {
    onChange?.(range);
  };

  const handlePreset = (getRange: () => DateRange) => {
    onChange?.(getRange());
    setOpen(false);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange?.(undefined);
  };

  return (
    <div className={cn("flex items-center gap-1", className)}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            className={cn(
              "h-8 justify-start px-2.5 text-xs font-normal min-w-[200px]",
              !value?.from && "text-muted-foreground",
            )}
          >
            <CalendarIcon className="mr-2 h-3.5 w-3.5 shrink-0" />
            {value?.from ? (
              value.to ? (
                <>
                  {format(value.from, "dd MMM yy")} –{" "}
                  {format(value.to, "dd MMM yy")}
                </>
              ) : (
                format(value.from, "dd MMM yy")
              )
            ) : (
              placeholder
            )}
          </Button>
        </PopoverTrigger>

        <PopoverContent className="w-auto p-0" align="start">
          {/* Preset buttons */}
          <div className="flex gap-1 border-b p-2">
            {PRESETS.map(({ label, getRange }) => (
              <Button
                key={label}
                variant="outline"
                size="sm"
                className="h-7 text-xs"
                onClick={() => handlePreset(getRange)}
              >
                {label}
              </Button>
            ))}
          </div>
          <Calendar
            mode="range"
            defaultMonth={value?.from}
            selected={value}
            onSelect={handleSelect}
            numberOfMonths={2}
          />
        </PopoverContent>
      </Popover>

      {value?.from && (
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 shrink-0"
          onClick={handleClear}
          title="Clear date range"
        >
          <X className="h-3 w-3" />
        </Button>
      )}
    </div>
  );
}

import * as SelectPrimitive from "@radix-ui/react-select";
import { useState } from "react";
import { ChevronDownIcon } from "./Icons";

interface SelectProps<T> {
  options: T[];
  renderOption: (option: T) => React.ReactNode;
  onSelect: (option: T) => void;
  isSelected: (option: T) => boolean;
  value: string | null | undefined;
  placeholder?: string;
  disabled?: boolean;
}

export function Select<T>(props: SelectProps<T>) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <SelectPrimitive.Root
      disabled={props.disabled}
      open={isOpen}
      onOpenChange={setIsOpen}
    >
      <SelectPrimitive.Trigger className="w-full text-white text-sm sm:text-base bg-zinc-700 py-3 px-4 sm:px-6 rounded-lg cursor-pointer flex items-center justify-between h-fit disabled:opacity-50 min-h-[44px]">
        <div className={`${props.value ? "text-white" : "text-zinc-400"} truncate`}>
          {props.value ? props.value : props.placeholder}
        </div>
        <ChevronDownIcon className="w-4 h-4 flex-shrink-0 ml-2" />
      </SelectPrimitive.Trigger>

      <SelectPrimitive.Portal>
        {/* 
          🔥 BIGGER ON MOBILE:
          - w-[95vw] on mobile (full screen width)
          - max-h-[60vh] on mobile (60% of screen height)
          - align="center" to center it on screen
        */}
        <SelectPrimitive.Content
          className="z-50 w-[95vw] sm:w-[var(--radix-select-trigger-width)] max-w-[95vw] max-h-[60vh] sm:max-h-[50vh] overflow-y-auto"
          position="popper"
          side="bottom"
          align="center" // Center the dropdown horizontally
          sideOffset={4}
        >
          <SelectPrimitive.Viewport className="rounded-lg border border-zinc-600 bg-zinc-700 shadow-lg py-1">
            {props.options.map((option) => {
              const isSelected = props.isSelected(option);

              return (
                <div
                  key={props.renderOption(option)?.toString()}
                  className={`py-3 px-4 cursor-pointer hover:bg-zinc-600 outline-none text-sm sm:text-base ${
                    isSelected ? "text-white bg-zinc-500" : "text-zinc-400"
                  }`}
                  onClick={() => {
                    props.onSelect(option);
                    setIsOpen(false);
                  }}
                >
                  {props.renderOption(option)}
                </div>
              );
            })}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}
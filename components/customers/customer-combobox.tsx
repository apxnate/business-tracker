"use client";

import { useState } from "react";
import { Check, ChevronsUpDown, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

export function CustomerCombobox({
  customers,
  value,
  onChange,
  onCreate,
}: {
  customers: { id: string; name: string }[];
  value: string | null;
  onChange: (customerId: string | null) => void;
  onCreate?: (name: string) => Promise<string | null>;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [creating, setCreating] = useState(false);

  const selected = customers.find((c) => c.id === value);
  const trimmed = search.trim();
  const exactMatch = customers.some(
    (c) => c.name.toLowerCase() === trimmed.toLowerCase()
  );

  async function handleCreate() {
    if (!trimmed || creating || !onCreate) return;
    setCreating(true);
    const id = await onCreate(trimmed);
    setCreating(false);
    if (id) {
      onChange(id);
      setOpen(false);
      setSearch("");
    }
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="h-11 w-full justify-between font-normal md:h-9"
        >
          <span className="truncate">{selected?.name ?? "No customer"}</span>
          <ChevronsUpDown className="size-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-[var(--radix-popover-trigger-width)] p-0"
        align="start"
      >
        <Command>
          <CommandInput
            placeholder="Search customers..."
            value={search}
            onValueChange={setSearch}
          />
          <CommandList>
            <CommandEmpty>
              {onCreate
                ? "No customers yet. Type a name to create one."
                : "No customers found."}
            </CommandEmpty>
            <CommandGroup>
              <CommandItem
                value="__none__"
                onSelect={() => {
                  onChange(null);
                  setOpen(false);
                }}
              >
                <Check
                  className={cn("size-4", value ? "opacity-0" : "opacity-100")}
                />
                No customer
              </CommandItem>
              {customers.map((customer) => (
                <CommandItem
                  key={customer.id}
                  value={customer.name}
                  onSelect={() => {
                    onChange(customer.id);
                    setOpen(false);
                  }}
                >
                  <Check
                    className={cn(
                      "size-4",
                      value === customer.id ? "opacity-100" : "opacity-0"
                    )}
                  />
                  {customer.name}
                </CommandItem>
              ))}
            </CommandGroup>
            {onCreate && trimmed && !exactMatch && (
              <CommandGroup>
                <CommandItem
                  value={`create-${trimmed}`}
                  onSelect={handleCreate}
                  disabled={creating}
                >
                  <Plus className="size-4" />
                  {creating ? "Creating..." : `Create "${trimmed}"`}
                </CommandItem>
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

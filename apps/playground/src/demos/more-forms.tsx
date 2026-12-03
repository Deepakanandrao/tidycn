import { useState } from "react";
import { ArrowRightIcon, CreditCardIcon, MailIcon, SettingsIcon, UserIcon } from "lucide-react";
import * as TidyAspectRatio from "../../../../registry/ui/aspect-ratio";
import * as TidyButton from "../../../../registry/ui/button";
import * as TidyCalendar from "../../../../registry/ui/calendar";
import * as TidyCombobox from "../../../../registry/ui/combobox";
import * as TidyCommand from "../../../../registry/ui/command";
import * as TidyDirection from "../../../../registry/ui/direction";
import * as TidyInput from "../../../../registry/ui/input";
import * as TidyLabel from "../../../../registry/ui/label";
import * as TidySlider from "../../../../registry/ui/slider";
import * as UpstreamAspectRatio from "../upstream/aspect-ratio";
import * as UpstreamButton from "../upstream/button";
import * as UpstreamCalendar from "../upstream/calendar";
import * as UpstreamCombobox from "../upstream/combobox";
import * as UpstreamCommand from "../upstream/command";
import * as UpstreamDirection from "../upstream/direction";
import * as UpstreamInput from "../upstream/input";
import * as UpstreamLabel from "../upstream/label";
import * as UpstreamSlider from "../upstream/slider";
import { demoPair, type ComponentDemo } from "./types";

/* ---------------------------------- Combobox ---------------------------------- */

// The compare test opens every [aria-haspopup] element in turn (each combobox
// input and each trigger button), in both themes, in one browser that lives for
// about 30 seconds. This demo is kept to three such elements for that reason.

type ComboboxModules = {
  combobox: typeof UpstreamCombobox;
};

const FRAMEWORKS = ["Next.js", "SvelteKit", "Nuxt.js", "Remix", "Astro"];
const TIMEZONES = [
  { value: "Americas", items: ["New York (EST)", "Chicago (CST)", "Los Angeles (PST)"] },
  { value: "Europe", items: ["London (GMT)", "Paris (CET)", "Berlin (CET)"] },
];

/**
 * Multiple selection: chips (with and without a remove button) and the chips input.
 * The typed query matches no item, so the popup opens on the empty message.
 */
function ComboboxChipsExample({ ui }: { ui: ComboboxModules }) {
  const C = ui.combobox;
  const anchor = C.useComboboxAnchor();
  return (
    <C.Combobox
      multiple
      items={FRAMEWORKS}
      defaultValue={["Next.js", "Remix", "Astro"]}
      defaultInputValue="Qwik"
    >
      <C.ComboboxChips ref={anchor}>
        <C.ComboboxValue>
          {(values: string[]) => (
            <>
              {values.map((value) => (
                <C.ComboboxChip key={value} showRemove={value !== "Astro"}>
                  {value}
                </C.ComboboxChip>
              ))}
              <C.ComboboxChipsInput placeholder="Add framework" />
            </>
          )}
        </C.ComboboxValue>
      </C.ComboboxChips>
      <C.ComboboxContent anchor={anchor}>
        <C.ComboboxEmpty>No frameworks found.</C.ComboboxEmpty>
        <C.ComboboxList>
          {(item: string) => (
            <C.ComboboxItem key={item} value={item}>
              {item}
            </C.ComboboxItem>
          )}
        </C.ComboboxList>
      </C.ComboboxContent>
    </C.Combobox>
  );
}

/* ----------------------------------- Command ---------------------------------- */

type CommandModules = {
  command: typeof UpstreamCommand;
  button: typeof UpstreamButton;
};

/** The palette opens in a CommandDialog, closed until the button is clicked. */
function CommandPalette({ ui }: { ui: CommandModules }) {
  const C = ui.command;
  const [open, setOpen] = useState(false);
  return (
    <>
      <ui.button.Button variant="outline" data-compare-click onClick={() => setOpen(true)}>
        Open command palette
      </ui.button.Button>
      <C.CommandDialog open={open} onOpenChange={setOpen}>
        <C.Command>
          <C.CommandInput placeholder="Search actions..." />
          <C.CommandList>
            <C.CommandEmpty>No actions found.</C.CommandEmpty>
            <C.CommandGroup heading="Actions">
              <C.CommandItem>
                <UserIcon />
                Invite teammate
              </C.CommandItem>
              <C.CommandItem>
                Toggle theme
                <C.CommandShortcut>⌘T</C.CommandShortcut>
              </C.CommandItem>
            </C.CommandGroup>
          </C.CommandList>
        </C.Command>
      </C.CommandDialog>
    </>
  );
}

/* ---------------------------------- Direction --------------------------------- */

type DirectionModules = {
  direction: typeof UpstreamDirection;
  label: typeof UpstreamLabel;
  input: typeof UpstreamInput;
  button: typeof UpstreamButton;
  slider: typeof UpstreamSlider;
};

function DirectionReadout({ ui }: { ui: DirectionModules }) {
  const direction = ui.direction.useDirection();
  return <p className="text-xs text-muted-foreground">Reading direction: {direction}</p>;
}

/* ------------------------------------ Demos ----------------------------------- */

export const MORE_FORMS_DEMOS: ComponentDemo[] = [
  demoPair("calendar", "Calendar", { calendar: UpstreamCalendar }, { calendar: TidyCalendar }, (ui) => (
    <div className="flex flex-wrap items-start gap-4">
      {/* Single selection with custom day content through the exported CalendarDayButton:
          selected day, today, outside days and disabled days. */}
      <ui.calendar.Calendar
        mode="single"
        defaultMonth={new Date(2026, 0, 1)}
        today={new Date(2026, 0, 10)}
        selected={new Date(2026, 0, 15)}
        disabled={[new Date(2026, 0, 20), new Date(2026, 0, 21)]}
        className="rounded-lg border [--cell-size:--spacing(10)]"
        components={{
          DayButton: ({ children, modifiers, day, ...props }) => (
            <ui.calendar.CalendarDayButton day={day} modifiers={modifiers} {...props}>
              {children}
              {!modifiers.outside && (
                <span>{day.date.getDay() === 0 || day.date.getDay() === 6 ? "$120" : "$90"}</span>
              )}
            </ui.calendar.CalendarDayButton>
          ),
        }}
      />
      {/* Range selection with dropdown caption, week numbers and outline navigation buttons;
          "previous" is disabled because the first month is shown. */}
      <ui.calendar.Calendar
        mode="range"
        defaultMonth={new Date(2026, 1, 1)}
        today={new Date(2026, 1, 5)}
        selected={{ from: new Date(2026, 1, 10), to: new Date(2026, 1, 13) }}
        captionLayout="dropdown"
        startMonth={new Date(2026, 1, 1)}
        endMonth={new Date(2026, 6, 1)}
        showWeekNumber
        buttonVariant="outline"
        className="rounded-lg border"
      />
    </div>
  )),

  demoPair("combobox", "Combobox", { combobox: UpstreamCombobox }, { combobox: TidyCombobox }, (ui) => (
    <div className="grid grid-cols-2 items-start gap-4">
      {/* Input with the built-in trigger button: groups, labels, separator,
          a selected item and a disabled item. */}
      <ui.combobox.Combobox items={TIMEZONES} defaultValue="Paris (CET)">
        <ui.combobox.ComboboxInput placeholder="Select a timezone" />
        <ui.combobox.ComboboxContent>
          <ui.combobox.ComboboxEmpty>No timezones found.</ui.combobox.ComboboxEmpty>
          <ui.combobox.ComboboxList>
            {(group: (typeof TIMEZONES)[number], index: number) => (
              <ui.combobox.ComboboxGroup key={group.value} items={group.items}>
                <ui.combobox.ComboboxLabel>{group.value}</ui.combobox.ComboboxLabel>
                <ui.combobox.ComboboxCollection>
                  {(item: string) => (
                    <ui.combobox.ComboboxItem key={item} value={item} disabled={item === "Chicago (CST)"}>
                      {item}
                    </ui.combobox.ComboboxItem>
                  )}
                </ui.combobox.ComboboxCollection>
                {index < TIMEZONES.length - 1 && <ui.combobox.ComboboxSeparator />}
              </ui.combobox.ComboboxGroup>
            )}
          </ui.combobox.ComboboxList>
        </ui.combobox.ComboboxContent>
      </ui.combobox.Combobox>

      {/* Multiple selection with chips; its popup shows the empty message. */}
      <ComboboxChipsExample ui={ui} />
    </div>
  )),

  demoPair(
    "command",
    "Command",
    { command: UpstreamCommand, button: UpstreamButton },
    { command: TidyCommand, button: TidyButton },
    (ui) => (
      <div className="grid grid-cols-2 items-start gap-4">
        {/* Inline menu: input, groups, items (with icon, checked, disabled), separator, shortcuts. */}
        <div className="rounded-xl border">
          <ui.command.Command>
            <ui.command.CommandInput placeholder="Type a command or search..." />
            <ui.command.CommandList>
              <ui.command.CommandEmpty>No results found.</ui.command.CommandEmpty>
              <ui.command.CommandGroup heading="Account">
                <ui.command.CommandItem>
                  <UserIcon />
                  Profile
                </ui.command.CommandItem>
                <ui.command.CommandItem data-checked="true">
                  <CreditCardIcon />
                  Billing
                </ui.command.CommandItem>
                <ui.command.CommandItem disabled>
                  <SettingsIcon />
                  Settings
                </ui.command.CommandItem>
              </ui.command.CommandGroup>
              <ui.command.CommandSeparator />
              <ui.command.CommandGroup heading="Shortcuts">
                <ui.command.CommandItem>
                  New file
                  <ui.command.CommandShortcut>⌘N</ui.command.CommandShortcut>
                </ui.command.CommandItem>
                <ui.command.CommandItem>
                  Search
                  <ui.command.CommandShortcut>⌘K</ui.command.CommandShortcut>
                </ui.command.CommandItem>
              </ui.command.CommandGroup>
            </ui.command.CommandList>
          </ui.command.Command>
        </div>
        <div className="grid gap-4">
          {/* No items: only the empty message is listed. */}
          <div className="rounded-xl border">
            <ui.command.Command>
              <ui.command.CommandInput placeholder="Search files..." />
              <ui.command.CommandList>
                <ui.command.CommandEmpty>No files found.</ui.command.CommandEmpty>
              </ui.command.CommandList>
            </ui.command.Command>
          </div>
          <div>
            <CommandPalette ui={ui} />
          </div>
        </div>
      </div>
    )
  ),

  demoPair(
    "label",
    "Label",
    { label: UpstreamLabel, input: UpstreamInput },
    { label: TidyLabel, input: TidyInput },
    (ui, side) => (
      <div className="grid max-w-sm gap-5">
        <div className="grid gap-2">
          <ui.label.Label htmlFor={`${side}-label-email`}>Email</ui.label.Label>
          <ui.input.Input id={`${side}-label-email`} type="email" placeholder="you@example.com" />
        </div>
        <ui.label.Label>
          <MailIcon className="size-4" />
          Label with an icon
        </ui.label.Label>
        {/* peer-disabled: the label follows the disabled input in the DOM. */}
        <div className="flex flex-col-reverse gap-2">
          <ui.input.Input id={`${side}-label-peer`} className="peer" placeholder="Disabled input" disabled />
          <ui.label.Label htmlFor={`${side}-label-peer`}>Label of a disabled input</ui.label.Label>
        </div>
        {/* group-data-[disabled=true]: the label sits in a disabled group. */}
        <div className="group grid gap-2" data-disabled="true">
          <ui.label.Label htmlFor={`${side}-label-group`}>Label in a disabled group</ui.label.Label>
          <ui.input.Input id={`${side}-label-group`} placeholder="Disabled group" disabled />
        </div>
      </div>
    )
  ),

  demoPair(
    "aspect-ratio",
    "Aspect Ratio",
    { aspectRatio: UpstreamAspectRatio },
    { aspectRatio: TidyAspectRatio },
    (ui) => (
      <div className="grid grid-cols-3 items-start gap-4">
        {[
          { ratio: 16 / 9, text: "16 / 9" },
          { ratio: 4 / 3, text: "4 / 3" },
          { ratio: 1, text: "1 / 1" },
        ].map(({ ratio, text }) => (
          <ui.aspectRatio.AspectRatio key={text} ratio={ratio} className="overflow-hidden rounded-lg bg-muted">
            <div className="absolute inset-0 flex items-center justify-center text-sm text-muted-foreground">
              {text}
            </div>
          </ui.aspectRatio.AspectRatio>
        ))}
      </div>
    )
  ),

  demoPair(
    "direction",
    "Direction",
    {
      direction: UpstreamDirection,
      label: UpstreamLabel,
      input: UpstreamInput,
      button: UpstreamButton,
      slider: UpstreamSlider,
    },
    {
      direction: TidyDirection,
      label: TidyLabel,
      input: TidyInput,
      button: TidyButton,
      slider: TidySlider,
    },
    (ui, side) => (
      <div className="grid grid-cols-2 items-start gap-4">
        {(["ltr", "rtl"] as const).map((dir) => (
          <ui.direction.DirectionProvider key={dir} direction={dir}>
            <div dir={dir} className="grid gap-3 rounded-lg border p-4">
              <DirectionReadout ui={ui} />
              <div className="grid gap-2">
                <ui.label.Label htmlFor={`${side}-direction-${dir}`}>Full name</ui.label.Label>
                <ui.input.Input id={`${side}-direction-${dir}`} placeholder="Jane Doe" />
              </div>
              <ui.slider.Slider defaultValue={[30]} max={100} step={1} />
              <div className="flex gap-2">
                <ui.button.Button>
                  Continue
                  <ArrowRightIcon data-icon="inline-end" className="rtl:rotate-180" />
                </ui.button.Button>
                <ui.button.Button variant="outline">Cancel</ui.button.Button>
              </div>
            </div>
          </ui.direction.DirectionProvider>
        ))}
      </div>
    )
  ),
];

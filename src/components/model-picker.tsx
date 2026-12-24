"use client"

import * as React from "react"
import { flushSync } from "react-dom"
import { Select as SelectPrimitive } from "@base-ui/react/select"
import { cn } from "cn"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  AiChipIcon,
  Alert02Icon,
  ArrowDown01Icon,
  PinIcon,
  PinOffIcon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  ArrowTurnBackwardIcon,
  Image01Icon,
  Clock01Icon,
  PlusSignIcon,
  Settings01Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons"

import { Button } from "@/components/ui/button"
import {
  CoverPageAction,
  CoverPageHeader,
  CoverPageTitle,
} from "@/components/cover-page"
import {
  ComposerSelect,
  ComposerSelectContent,
  ComposerSelectItem,
  ComposerSelectList,
  ComposerSelectTrigger,
  ComposerSelectValue,
  composerSelectRow,
} from "@/components/composer-select"
import { useIsMobile } from "@/hooks/use-mobile"
import { useTouchFirst } from "@/hooks/use-touch-first"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
} from "@/components/ui/empty"
import { Kbd } from "@/components/ui/kbd"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Spinner } from "@/components/ui/spinner"
import { Switch } from "@/components/ui/switch"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

/** A step of how hard a model thinks: "Low", "High". */
type ModelEffort = { value: string; label: string }

/** A model to pick, as the app describes it. */
type ModelOption = {
  id: string
  label: string
  /**
   * Before its name in the list and in the trigger: e.g. the model's
   * maker's mark, for a group that mixes models from several makers.
   */
  icon?: React.ReactNode
  /** What sets it apart, on the right: "200k · $15". */
  detail?: string
  /**
   * A short tag after its name, in the list and in the trigger: the
   * route it takes ("OpenRouter"), "no tools".
   */
  badge?: string
  /** Its thinking steps, in order, if it has them. */
  efforts?: ModelEffort[]
  /** The step it uses unless one is chosen. */
  defaultEffort?: string
  /**
   * Its thinking only turns on or off: a switch, off its first step and
   * on its second.
   */
  effortToggle?: boolean
  /** It cannot be used now; as the conversation's, the trigger says so. */
  disabled?: boolean
  /**
   * Why it cannot be used now ("Not in your plan"): it is disabled, and
   * this is said at its row's end, in its name too.
   */
  disabledReason?: string
  /**
   * Its part of its group, e.g. its family: "Claude Opus". A group's
   * models with one are listed under its name, in the order they first
   * come, after those with none; a search lists them by group alone.
   */
  section?: string
}

/**
 * A group of models: where they come from (a provider) or what they are
 * (a family), as the app sorts them; its label is the group's name alone.
 * Families of several sources: each family's `section`, its source.
 */
type ModelGroup = {
  id: string
  label: string
  /**
   * What it is part of, e.g. the source of a family's models: the rail's
   * groups under a heading of it, in the app's order; said with its
   * label, "Local · Claude", in the search's headings and its tab's name.
   */
  section?: string
  /**
   * Before its section's heading in the rail, e.g. a machine's mark: the
   * section's first group's.
   */
  sectionIcon?: React.ReactNode
  /** Before its name in the rail, e.g. the provider's or family's mark. */
  icon?: React.ReactNode
  /**
   * After its name, in the rail, its tab and its headings: the app's, e.g.
   * how much of the provider's quota is used. Part of the heading's name.
   */
  labelEnd?: React.ReactNode
  /**
   * Over its models, while they are shown: its tab's pane, or under its
   * heading in a list of all; not in a search's results. The app's,
   * e.g. its provider's plan and usage.
   */
  header?: React.ReactNode
  /**
   * A line under its name on its page on a touch-first screen, the
   * app's: "Signed in as sam@example.com".
   */
  subtitle?: React.ReactNode
  /** The `places` entry it is listed under, by id; under every one if none. */
  place?: string
  /** The `scopes` entry it is listed under, by id; under every one if none. */
  scope?: string
  models: ModelOption[]
}

/**
 * A scope the models are chosen in, e.g. who answers: an icon in a rail
 * at the popup's start, its name on hover; a row opening a list of them
 * on a touch-first screen. Its groups are those whose `scope` is its id.
 */
type ModelScope = {
  id: string
  label: string
  icon: React.ReactNode
}

/**
 * A place the requests go, e.g. a machine or an account: one of a row of
 * them over the lists (pills on a touch-first screen). Its groups are
 * those whose `place` is its id.
 */
type ModelPlace = {
  id: string
  label: string
  icon?: React.ReactNode
  /** A neutral dot after its label, e.g. "connected". */
  dot?: boolean
  /** Its groups are still coming: the spinner row, in place of them. */
  loading?: boolean
}

/**
 * A page of further groups, opened by a row under the list (its label,
 * a chevron), with a back header: e.g. another machine's models. Its
 * models are picked as the list's are.
 */
type ModelPickerPage = {
  id: string
  label: string
  icon?: React.ReactNode
  /** At the row's end, faint: "12 models". */
  detail?: string
  groups: ModelGroup[]
  /**
   * Its groups are still coming, e.g. fetched as it opens
   * (`onPageChange`): `labels.loading` with a spinner on it, and no "No
   * models found".
   */
  loading?: boolean
}

/**
 * Where a model id was typed (`onCustomModel`): the group whose pane the
 * field was under, none from a list of all, the recent ones or a search
 * across groups; and the page, none for the main one.
 */
type ModelCustomPlace = {
  group?: string | undefined
  page?: string | undefined
  /** The `places` and `scopes` entries shown, where there are some. */
  place?: string | undefined
  scope?: string | undefined
}

/** A setting of a purpose's model for this conversation: "Aspect". */
type ModelSetting = {
  id: string
  label: string
  value: string
  options: {
    value: string
    label: string
    /** After its label in the list, faint, e.g. "Default"; not in the row. */
    hint?: string
  }[]
}

/**
 * What the agent uses a model for besides the conversation, each with its
 * own default: making images, video, speech.
 */
type ModelPurpose = {
  id: string
  label: string
  icon?: React.ReactNode
  /** The model it uses, by id. */
  value: string | null
  models: ModelOption[]
  settings?: ModelSetting[]
  /** A line under it, e.g. what it costs: "About $0.06 an image." */
  note?: string
  /**
   * With no models for it, under `labels.purposeEmpty`: the app's next
   * step, e.g. a button to add a provider that has some.
   */
  empty?: React.ReactNode
}

/**
 * A choice of no model, over the list, outside its groups: e.g. "Auto",
 * to follow a default, in a settings form.
 */
type ModelUnset = {
  /** Its name, in the row and in the trigger while chosen: "Auto". */
  label: string
  /** At the row's end, faint: what it follows, "Opus 5.5". */
  detail?: React.ReactNode
  /** Chosen: the app sets the value to null. */
  onSelect: () => void
}

type ModelPickerLabels = {
  /** The popover's name. */
  title: string
  /** The trigger's name: "Model: Opus 5.5 · High". */
  trigger: (shown: string) => string
  /** The trigger with no model to use, or one that cannot be used now. */
  unavailable: string
  search: string
  /** At the search's end while typing: "3 of 49". */
  count: (shown: number, total: number) => string
  /** Under a group's list cut short (`groupLimit`). */
  more: (count: number) => string
  empty: string
  recent: string
  groups: string
  effort: string
  /** The model's default step, as the slider says it: "Medium, the default". */
  effortDefault: (label: string) => string
  /** A line under the thinking slider; none by default. */
  effortNote: string | null
  /** The step chosen for the conversation is not one the model has. */
  effortMissing: (label: string) => string
  /** The button that puts the thinking back to the model's default. */
  effortReset: (label: string) => string
  purposes: string
  purposesSet: (count: number) => string
  /** A purpose's row with no model set. */
  purposeNotSet: string
  /** A purpose's page with no models for it. */
  purposeEmpty: string
  /** Under the purposes: what they are. */
  purposesNote: string | null
  conversation: string
  back: string
  manage: string
  /** The row while `loading`: "Refreshing models…". */
  loading: string
  /** The row that takes a model id typed by hand: "Use “my-model”". */
  custom: (id: string) => string
  /** The field at the list's bottom for a model id (`customInput`). */
  customInput: string
  /** Closes the sheet it is in on a phone. */
  done: string
  /** The trigger's model that cannot be used now: "Opus 4, not available". */
  unavailableValue: (name: string) => string
  /** Over the list, the chosen model gone from it or not usable now. */
  valueGone: (name: string) => string
  /** The list with no models at all (not a search's). */
  none: string
  /** The models could not be fetched (`error`): its Retry. */
  retry: string
  /** The button that keeps the chosen model (`onPinnedChange`). */
  pin: string
  /** The button that lets it follow its default again. */
  unpin: string
  /** While pinning or unpinning is saved. */
  saving: string
  /** Pinning or unpinning failed. */
  saveFailed: string
  /** The rail of `scopes`, its name; the touch row's label and its page's title. */
  scope: string
  /** The row of `places`, its name. */
  places: string
  /** A folded section's row: how many groups it has, "4 groups". */
  sectionGroups: (count: number) => string
  /** On a touch-first screen, the page's button that drops what was changed. */
  cancel: string
}

const defaultLabels: ModelPickerLabels = {
  title: "Model",
  trigger: (shown) => `Model: ${shown}`,
  unavailable: "Pick a model",
  search: "Search models",
  count: (shown, total) =>
    `${shown.toLocaleString()} of ${total.toLocaleString()}`,
  more: (count) => `${count.toLocaleString()} more · type to search`,
  empty: "No models found",
  recent: "Recent",
  groups: "Model groups",
  effort: "Thinking",
  effortDefault: (label) => `${label}, the default`,
  effortNote: null,
  effortMissing: (label) =>
    `You picked ${label} for this conversation; this model doesn't have it, so it runs at its default.`,
  effortReset: (label) => `Back to the default, ${label}`,
  purposes: "Images, video and speech",
  purposesSet: (count) => `${count} set`,
  purposeNotSet: "Not set",
  purposeEmpty: "No models for this yet.",
  purposesNote:
    "What the agent uses when it makes an image, a video or audio. Set for every conversation.",
  conversation: "This conversation",
  back: "Back",
  manage: "Manage models",
  loading: "Refreshing models…",
  custom: (id) => `Use “${id}”`,
  customInput: "Another model's id",
  done: "Done",
  unavailableValue: (name) => `${name}, not available`,
  valueGone: (name) =>
    `${name} is not available now. It stays chosen until you pick another.`,
  none: "No models yet",
  retry: "Retry",
  pin: "Pin",
  unpin: "Unpin",
  saving: "Saving…",
  saveFailed: "Couldn't save",
  scope: "Scope",
  places: "Places",
  sectionGroups: (count) => `${count} ${count === 1 ? "group" : "groups"}`,
  cancel: "Cancel",
}

/** An element's height as it changes, by a ref to put on it; 0 without. */
function useHeight() {
  const [height, setHeight] = React.useState(0)
  const measure = React.useCallback((node: HTMLElement | null) => {
    if (!node) return
    const update = () => setHeight(node.offsetHeight)
    update()
    const sizes = new ResizeObserver(update)
    sizes.observe(node)
    return () => {
      sizes.disconnect()
      setHeight(0)
    }
  }, [])
  return [height, measure] as const
}

/** A group's own header, over its models, where it is shown. */
function GroupHeader({
  group,
  ref,
  className,
}: {
  group: ModelGroup
  ref?: React.Ref<HTMLDivElement>
  className?: string
}) {
  if (group.header === undefined || group.header === null) return null
  return (
    <div
      ref={ref}
      data-slot="model-picker-group-header"
      className={cn("px-2 pb-1", className)}
    >
      {group.header}
    </div>
  )
}

/** A group's heading: its full name, and the app's after it. */
const headingOf = (group: ModelGroup) =>
  group.labelEnd === undefined || group.labelEnd === null ? (
    fullName(group)
  ) : (
    <span className="flex min-w-0 items-center gap-1">
      <span className="min-w-0 truncate">{fullName(group)}</span>
      {group.labelEnd}
    </span>
  )

/** A group's name with its section's, where it has one: "Local · Claude". */
const fullName = (group: Pick<ModelGroup, "label" | "section">) =>
  group.section === undefined
    ? group.label
    : `${group.section} · ${group.label}`

/** A model's tag after its name: a hairline, small and grey. */
const modelBadge =
  "shrink-0 rounded-sm px-1 text-2xs leading-4 font-normal text-subtle-foreground ring-1 ring-border ring-inset"

/**
 * A section's heading in the rail: its mark and name, in the text's
 * colour, as a row of the rail's.
 */
const sectionRow =
  "flex h-7 items-center gap-2 px-2 text-xs font-medium text-foreground [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5"

/** A heading over a run of rows: "Recent", "This conversation". */
const sectionHeading =
  "flex h-6 items-center px-2 text-2xs font-medium text-subtle-foreground"

/** A line of grey words under rows: what they are, what it costs. */
// At the rows' words' start, 16px in.
const sectionNote = "px-4 pt-1 pb-3 text-xs text-subtle-foreground"

function ModelLabel({
  model,
  query = "",
}: {
  model: ModelOption
  query?: string
}) {
  const at = query ? model.label.toLowerCase().indexOf(query) : -1
  const text = (
    <span className="flex min-w-0 items-center gap-1">
      <span className="truncate">
        {at < 0 ? (
          model.label
        ) : (
          <>
            {model.label.slice(0, at)}
            <span className="font-semibold">
              {model.label.slice(at, at + query.length)}
            </span>
            {model.label.slice(at + query.length)}
          </>
        )}
      </span>
      {model.badge && <span className={modelBadge}>{model.badge}</span>}
    </span>
  )
  if (model.icon === undefined || model.icon === null) return text
  return (
    <span className="flex min-w-0 items-center gap-2">
      <span
        aria-hidden="true"
        data-slot="model-picker-model-icon"
        className="flex shrink-0 items-center text-muted-foreground [&_svg:not([class*='size-'])]:size-4"
      >
        {model.icon}
      </span>
      {text}
    </span>
  )
}

/**
 * The picker's search as the design has it: a flush row over the list,
 * a hairline under it, no field, 13px; group names small and faint, 24px,
 * a group's heading right under the last row of the one before; rows
 * 13px, the chosen model's name a step bolder.
 */
const searchLook =
  "rounded-none! bg-transparent [&_[data-slot=command-input-wrapper]]:border-b [&_[data-slot=command-input-wrapper]]:p-0 [&_[data-slot=command-input-wrapper]>[data-slot=input-group]]:border-transparent [&_[data-slot=command-input-wrapper]>[data-slot=input-group]]:bg-transparent [&_[data-slot=command-input-wrapper]>[data-slot=input-group]]:ps-2 dark:[&_[data-slot=command-input-wrapper]>[data-slot=input-group]]:bg-transparent [&_[data-slot=command-input]]:text-2sm [&_[data-slot=command-list]]:py-1 [&_[data-slot=command-group]]:py-0 [&_[data-slot=command-group]_[cmdk-group-heading]]:py-1 [&_[data-slot=command-group]_[cmdk-group-heading]]:text-2xs **:data-[slot=command-item]:text-2sm **:data-[slot=command-item]:data-[checked=true]:font-medium"

// The rest of a row after its name, details at its end: the name is never
// cut for them, they are cut first. A model's (`reveal`) shows on the row
// highlighted, by the pointer or the keys, a row being its name and tick;
// still in its name, for a screen reader.
function Detail({
  reveal = false,
  children,
}: {
  reveal?: boolean
  children?: React.ReactNode
}) {
  return (
    <span
      data-slot="model-picker-detail"
      className={cn(
        "min-w-0 flex-1 truncate ps-2 text-end text-xs font-normal text-subtle-foreground tabular-nums group-data-[selected=true]/command-item:text-muted-foreground",
        reveal &&
          "opacity-0 group-data-[selected=true]/command-item:opacity-100"
      )}
    >
      {children}
    </span>
  )
}

/** A model row shared by the main list and a group's list. */
function ModelItem({
  model,
  group,
  value,
  query = "",
  onSelect,
}: {
  model: ModelOption
  group: ModelGroup
  value: string | null
  query?: string
  onSelect: (id: string) => void
}) {
  // Its route is the group's own: said by where it is.
  const { badge, ...rest } = model
  return (
    <CommandItem
      value={`model:${model.id}`}
      disabled={(model.disabled ?? false) || model.disabledReason !== undefined}
      data-checked={model.id === value}
      onSelect={() => onSelect(model.id)}
      // 44px under a finger, as a suggestion's row.
      className="pointer-coarse:min-h-11"
    >
      <ModelLabel model={badge === group.label ? rest : model} query={query} />
      {model.disabledReason !== undefined ? (
        <Detail>{model.disabledReason}</Detail>
      ) : (
        <Detail reveal>{model.detail}</Detail>
      )}
    </CommandItem>
  )
}

/**
 * A group's models in runs of their `section`: those with none first,
 * then each section's, in the order it first comes.
 */
function sectionsOf(models: ModelOption[]) {
  const runs = new Map<string | undefined, ModelOption[]>([[undefined, []]])
  for (const model of models) {
    const run = runs.get(model.section)
    if (run) run.push(model)
    else runs.set(model.section, [model])
  }
  return [...runs].map(([section, models]) => ({ section, models }))
}

/**
 * A group's models as listed: under its heading (if any) its header and
 * those with no section, then each section's under its name.
 */
function GroupModels({
  group,
  models,
  heading,
  header,
  value,
  onSelect,
}: {
  group: ModelGroup
  models: ModelOption[]
  heading?: React.ReactNode
  header?: React.ReactNode
  value: string | null
  onSelect: (id: string) => void
}) {
  const [first, ...rest] = sectionsOf(models)
  const item = (model: ModelOption) => (
    <ModelItem
      key={model.id}
      model={model}
      group={group}
      value={value}
      onSelect={onSelect}
    />
  )
  return (
    <>
      {(heading !== undefined ||
        header !== undefined ||
        first!.models.length > 0) && (
        <CommandGroup heading={heading}>
          {header}
          {first!.models.map(item)}
        </CommandGroup>
      )}
      {rest.map((run) => (
        <CommandGroup key={run.section} heading={run.section}>
          {run.models.map(item)}
        </CommandGroup>
      ))}
    </>
  )
}

/** Under a list cut short at `groupLimit`: how many more there are. */
function MoreModels({
  count,
  labels,
}: {
  count: number
  labels: ModelPickerLabels
}) {
  return count > 0 ? (
    <p
      data-slot="model-picker-more"
      className="px-3 pt-1 pb-2 text-xs text-subtle-foreground"
    >
      {labels.more(count)}
    </p>
  ) : null
}

/** At a search's end: its key, or how many match while typing. */
function SearchEnd({ children }: { children?: React.ReactNode }) {
  if (children === undefined || children === null || children === "")
    return null
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute end-3 top-3 z-10 text-2xs leading-4 text-subtle-foreground tabular-nums"
    >
      {children}
    </span>
  )
}

/**
 * The thinking slider's look, as the design draws it: a 4px track with a
 * hairline, filled in grey to the thumb; a 16px white thumb that floats
 * over the step's dots.
 */
const effortSliderLook =
  "[&_[data-slot=slider-range]]:bg-muted-foreground [&_[data-slot=slider-thumb]]:z-10 [&_[data-slot=slider-thumb]]:size-4 [&_[data-slot=slider-thumb]]:border-0 [&_[data-slot=slider-thumb]]:shadow-float [&_[data-slot=slider-track]]:bg-muted [&_[data-slot=slider-track]]:ring-1 [&_[data-slot=slider-track]]:ring-border [&_[data-slot=slider-track]]:ring-inset"

/**
 * How hard a model thinks: a slider of named steps, a dot on the track
 * and a name under each, the model's default step circled in a dashed
 * line; the step chosen at the end of its heading. A model that only
 * turns thinking on or off (`toggle`) has a switch instead. A line under
 * it can say what it sets (`note`) or what went wrong (`warning`).
 */
function EffortSlider({
  efforts,
  value,
  defaultValue,
  onValueChange,
  label = "Thinking",
  toggle = false,
  note,
  warning,
  formatDefault = defaultLabels.effortDefault,
  formatReset = defaultLabels.effortReset,
  steps = false,
  className,
}: {
  efforts: ModelEffort[]
  value: string
  /** The step the model uses unless one is chosen: circled. */
  defaultValue?: string | undefined
  onValueChange: (value: string) => void
  label?: string
  /**
   * Thinking only turns on or off: a switch, off at the first of
   * `efforts` and on at the second.
   */
  toggle?: boolean
  /** A line under it, in grey: what it sets. */
  note?: React.ReactNode
  /** A line under it after a warning sign, e.g. a step it does not have. */
  warning?: React.ReactNode
  /** The default step as the slider says it: "Medium, the default". */
  formatDefault?: (label: string) => string
  /** The button back to the default: "Back to the default, Medium". */
  formatReset?: (label: string) => string
  /**
   * Its steps as buttons side by side, one tapped to choose it, in
   * place of a slider: for a finger, on a touch-first screen.
   */
  steps?: boolean
  className?: string
}) {
  const id = React.useId()
  const index = Math.max(
    0,
    efforts.findIndex((effort) => effort.value === value)
  )
  const last = efforts.length - 1
  // The dots sit where the thumb's center does: half its 16px in from
  // each end (thumbAlignment="edge").
  const at = (step: number) =>
    `calc(8px + (100% - 16px) * ${last ? step / last : 0})`

  const heading = (end: React.ReactNode) => (
    <div className="flex h-7 items-center gap-2">
      <span id={id} className="text-2sm font-medium text-foreground">
        {label}
      </span>
      {end}
    </div>
  )
  const lines =
    note || warning ? (
      <div className="grid gap-1 pt-1 text-xs text-subtle-foreground">
        {warning ? (
          <p
            data-slot="effort-slider-warning"
            className="flex items-start gap-1 [&>svg]:mt-0.5 [&>svg]:size-3.5 [&>svg]:shrink-0"
          >
            <HugeiconsIcon icon={Alert02Icon} strokeWidth={2} aria-hidden />
            <span>{warning}</span>
          </p>
        ) : null}
        {note ? <p data-slot="effort-slider-note">{note}</p> : null}
      </div>
    ) : null

  if (toggle) {
    const on = efforts[1]
    return (
      <div
        data-slot="effort-slider"
        data-variant="toggle"
        className={cn("grid", className)}
      >
        {heading(
          <Switch
            aria-labelledby={id}
            className="ms-auto"
            checked={on !== undefined && value === on.value}
            onCheckedChange={(checked) => {
              const next = efforts[checked ? 1 : 0]
              if (next && next.value !== value) onValueChange(next.value)
            }}
          />
        )}
        {lines}
      </div>
    )
  }

  if (steps) {
    // Its name over a row of its steps, each as wide, the chosen one
    // raised; ←→ move among them, as radios.
    const move = (event: React.KeyboardEvent<HTMLDivElement>) => {
      const forward = ["ArrowRight", "ArrowDown"].includes(event.key)
      const backward = ["ArrowLeft", "ArrowUp"].includes(event.key)
      if (!forward && !backward) return
      event.preventDefault()
      // Mirrored right to left, across.
      const mirrored =
        getComputedStyle(event.currentTarget).direction === "rtl" &&
        event.key.startsWith("ArrowL") !== event.key.startsWith("ArrowR")
      const by = (forward ? 1 : -1) * (mirrored ? -1 : 1)
      const step = Math.min(last, Math.max(0, index + by))
      const effort = efforts[step]
      if (!effort) return
      if (effort.value !== value) onValueChange(effort.value)
      event.currentTarget
        .querySelector<HTMLElement>(`[data-step="${step}"]`)
        ?.focus()
    }
    return (
      <div
        data-slot="effort-slider"
        data-variant="steps"
        className={cn("grid gap-2", className)}
      >
        {heading(null)}
        <div
          role="radiogroup"
          aria-labelledby={id}
          onKeyDown={move}
          className="grid auto-cols-fr grid-flow-col gap-1 rounded-lg bg-muted p-1"
        >
          {efforts.map((effort, step) => {
            const checked = step === index
            return (
              <button
                key={effort.value}
                type="button"
                role="radio"
                data-step={step}
                data-default={effort.value === defaultValue ? "" : undefined}
                aria-checked={checked}
                aria-label={
                  effort.value === defaultValue
                    ? formatDefault(effort.label)
                    : effort.label
                }
                tabIndex={checked ? 0 : -1}
                onClick={() => {
                  if (effort.value !== value) onValueChange(effort.value)
                }}
                className="flex h-9 min-w-0 cursor-pointer items-center justify-center rounded-md px-2 text-2sm text-muted-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50 aria-checked:bg-background aria-checked:font-medium aria-checked:text-foreground aria-checked:shadow-sm"
              >
                <span className="truncate">{effort.label}</span>
              </button>
            )
          })}
        </div>
        {lines}
      </div>
    )
  }

  // One row, as tall as the picker's others: its name, the slider with
  // a dot at each step, the step chosen, and, off the model's default, a
  // button back to it.
  const fallback = efforts.find((effort) => effort.value === defaultValue)
  return (
    <div data-slot="effort-slider" className={cn("grid", className)}>
      <div className="flex h-8 items-center gap-3">
        <span id={id} className="shrink-0 text-2sm font-medium text-foreground">
          {label}
        </span>
        <div className="relative min-w-0 flex-1">
          <Slider
            className={effortSliderLook}
            aria-labelledby={id}
            min={0}
            max={last}
            step={1}
            value={[index]}
            onValueChange={(next) => {
              const step = Array.isArray(next) ? next[0] : next
              const effort = efforts[step ?? 0]
              if (effort && effort.value !== value) onValueChange(effort.value)
            }}
            getAriaValueText={(_formatted, step) => {
              const effort = efforts[step]
              if (!effort) return ""
              return effort.value === defaultValue
                ? formatDefault(effort.label)
                : effort.label
            }}
          />
          {efforts.map((effort, step) => (
            <span
              key={effort.value}
              aria-hidden
              data-slot="effort-slider-step"
              data-default={effort.value === defaultValue ? "" : undefined}
              className={cn(
                // grid: mark (a status dot)
                "pointer-events-none absolute top-1/2 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full",
                step <= index
                  ? "bg-muted-foreground"
                  : "bg-popover ring-1 ring-subtle-foreground ring-inset"
              )}
              style={{ left: at(step) }}
            />
          ))}
        </div>
        <span
          data-slot="effort-slider-value"
          className="min-w-12 shrink-0 text-end text-xs text-subtle-foreground"
        >
          {efforts[index]?.label}
        </span>
        {/* Its place kept: the slider does not move as it comes. */}
        <span className="-me-1 flex size-6 shrink-0 items-center justify-center">
          {fallback && fallback.value !== value && (
            <Tooltip>
              <TooltipTrigger
                render={
                  <InputGroupButton
                    size="icon-xs"
                    data-slot="effort-slider-reset"
                    aria-label={formatReset(fallback.label)}
                    onClick={() => onValueChange(fallback.value)}
                    className="text-subtle-foreground hover:text-foreground"
                  />
                }
              >
                <HugeiconsIcon icon={ArrowTurnBackwardIcon} strokeWidth={2} />
              </TooltipTrigger>
              <TooltipContent>{formatReset(fallback.label)}</TooltipContent>
            </Tooltip>
          )}
        </span>
      </div>
      {lines}
    </div>
  )
}

/**
 * The scopes, a rail of their icons at the popup's start: each named,
 * its name on hover, the chosen one marked; ↑↓ Home End move and choose.
 * It scrolls where they are more than its height.
 */
function ScopeRail({
  scopes,
  value,
  onValueChange,
  label,
}: {
  scopes: ModelScope[]
  value: string | undefined
  onValueChange: (id: string) => void
  label: string
}) {
  const choose = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const keys = ["ArrowDown", "ArrowUp", "Home", "End"]
    if (!keys.includes(event.key)) return
    event.preventDefault()
    const at = scopes.findIndex((item) => item.id === value)
    const to =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? scopes.length - 1
          : Math.min(
              scopes.length - 1,
              Math.max(0, at + (event.key === "ArrowDown" ? 1 : -1))
            )
    const next = scopes[to]
    if (!next) return
    onValueChange(next.id)
    event.currentTarget
      .querySelector<HTMLElement>(`[data-scope="${CSS.escape(next.id)}"]`)
      ?.focus()
  }
  return (
    // As tall as the page beside it, its icons scrolling in it.
    <div
      data-slot="model-picker-scopes"
      className="relative w-12 shrink-0 border-e"
    >
      <div
        role="tablist"
        aria-orientation="vertical"
        aria-label={label}
        onKeyDown={choose}
        className="absolute inset-0 flex flex-col items-center gap-1 overflow-y-auto overscroll-contain py-1"
      >
        {scopes.map((item) => {
          const chosen = item.id === value
          return (
            <Tooltip key={item.id}>
              <TooltipTrigger
                render={
                  <button
                    type="button"
                    role="tab"
                    data-scope={item.id}
                    aria-label={item.label}
                    aria-selected={chosen}
                    tabIndex={
                      chosen || (value === undefined && item === scopes[0])
                        ? 0
                        : -1
                    }
                    onClick={() => onValueChange(item.id)}
                    className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 aria-selected:bg-muted aria-selected:text-foreground [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5"
                  />
                }
              >
                {item.icon}
              </TooltipTrigger>
              <TooltipContent side="right">{item.label}</TooltipContent>
            </Tooltip>
          )
        })}
      </div>
    </div>
  )
}

/**
 * The places, a row of them over the lists (pills on a phone or a
 * touch-first screen): each its icon, its name and its dot; the chosen
 * one on the list's chosen row's grey. It scrolls sideways where they
 * are more than its width.
 */
function PlaceRow({
  places,
  value,
  onValueChange,
  label,
  pills = false,
}: {
  places: ModelPlace[]
  value: string | undefined
  onValueChange: (id: string) => void
  label: string
  pills?: boolean
}) {
  return (
    <div
      role="group"
      aria-label={label}
      data-slot="model-picker-places"
      className={cn(
        "flex [scrollbar-width:none] gap-1 overflow-x-auto overscroll-x-contain",
        pills ? "gap-2 px-4 py-2" : "border-b px-1 py-1"
      )}
    >
      {places.map((item) => (
        <button
          key={item.id}
          type="button"
          aria-pressed={item.id === value}
          onClick={() => onValueChange(item.id)}
          className={cn(
            "flex shrink-0 cursor-pointer items-center gap-2 text-2sm whitespace-nowrap outline-none focus-visible:ring-3 focus-visible:ring-ring/50 [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
            pills
              ? "h-9 rounded-full border px-3 text-foreground aria-pressed:border-transparent aria-pressed:bg-muted aria-pressed:font-medium"
              : "h-7 rounded-md px-2 text-muted-foreground hover:bg-muted hover:text-foreground aria-pressed:bg-muted aria-pressed:font-medium aria-pressed:text-foreground"
          )}
        >
          {item.icon}
          {item.label}
          {item.dot && (
            <span
              aria-hidden="true"
              data-slot="model-picker-place-dot"
              // grid: mark (a status dot)
              className="size-1.5 shrink-0 rounded-full bg-muted-foreground"
            />
          )}
          {item.loading && (
            <Spinner
              aria-hidden="true"
              className="size-3.5 text-muted-foreground"
            />
          )}
        </button>
      ))}
    </div>
  )
}

/** Moves focus among a list's rows with the arrow keys, Home and End. */
function moveFocus(event: React.KeyboardEvent<HTMLElement>) {
  const keys = ["ArrowDown", "ArrowUp", "Home", "End"]
  if (!keys.includes(event.key)) return
  const rows = Array.from(
    event.currentTarget.querySelectorAll<HTMLElement>("[data-row]")
  )
  const from = rows.indexOf(document.activeElement as HTMLElement)
  const to =
    event.key === "Home"
      ? 0
      : event.key === "End"
        ? rows.length - 1
        : Math.min(
            rows.length - 1,
            Math.max(0, from + (event.key === "ArrowDown" ? 1 : -1))
          )
  event.preventDefault()
  rows[to]?.focus()
}

/** A page's header: back, and where it is. */
function PageHeader({
  title,
  back,
  onBack,
}: {
  title: string
  back: string
  onBack: () => void
}) {
  return (
    <div className="flex h-8 items-center gap-1 border-b px-1">
      <InputGroupButton
        size="icon-xs"
        aria-label={back}
        onClick={onBack}
        className="text-muted-foreground"
      >
        <HugeiconsIcon icon={ArrowLeft01Icon} strokeWidth={2} />
      </InputGroupButton>
      <span className="truncate text-2sm font-medium">{title}</span>
    </div>
  )
}

/** What a touch-first screen's page holds till Done. */
type Draft = {
  value: string | null
  effort: string | null | undefined
  scope: string | undefined
  place: string | undefined
}

/** The page of `pages` a page is in, by id; none on the main one. */
const pageOf = (page: Page): string | null =>
  page.kind === "groups"
    ? page.id
    : page.kind === "group"
      ? pageOf(page.from)
      : null

type Page =
  | { kind: "main" }
  | { kind: "purposes" }
  | { kind: "purpose"; id: string }
  | { kind: "groups"; id: string }
  | { kind: "scopes" }
  /** A touch-first screen's page of a group's models, by its rail key. */
  | { kind: "group"; key: string; from: Page }

/**
 * Picks a conversation's model and how hard it thinks, from a trigger in
 * a composer's toolbar. With several groups, a rail of them (recent
 * models first) beside the list shows one group's models at a time, a
 * row of tabs above it on a phone; a single group's models are listed
 * directly under its name, recent ones first only while its list is cut
 * short (`groupLimit`). Typing searches them all. The thinking steps
 * follow the model, a slider (←→ from the list with one group) or, for a
 * model that only turns it on or off, a switch. A last row turns the
 * popover to the models the agent uses for images, video and speech,
 * each with its own page; rows of the app's (`pages`) to pages of further
 * groups. Models, groups, steps and purposes are the app's data.
 */
function ModelPicker({
  groups: allMainGroups,
  pages = [],
  recent = [],
  value: valueProp,
  onValueChange,
  effort: effortProp,
  onEffortChange,
  scopes = [],
  scope: scopeProp,
  onScopeChange,
  places = [],
  place: placeProp,
  onPlaceChange,
  sectionOpen,
  onSectionOpenChange,
  triggerLead,
  scopesSubtitle,
  purposes = [],
  onPurposeChange,
  onPurposeSettingChange,
  onManage,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  onCustomModel,
  onPageChange,
  customInput = false,
  showEffort: showEffortProp,
  showGroupIcon = false,
  showGroup = false,
  groupLimit,
  searchFrom = 10,
  loading = false,
  error,
  onRetry,
  valueLabel,
  source,
  pinned,
  onPinnedChange,
  shortcut,
  triggerEnd,
  header,
  unset,
  field = false,
  labels: labelsProp,
  className,
  children,
}: {
  /**
   * A single group lists its models directly under its name, with no
   * recent models unless `groupLimit` cuts it short. With `scopes` or
   * `places`, every group of every one: those of the chosen ones are
   * listed, all of them searched.
   */
  groups: ModelGroup[]
  /**
   * Scopes the models are chosen in (who answers, say): a rail of their
   * icons at the popup's start, a row opening a list of them on a
   * touch-first screen. `scope` is the chosen one; `onScopeChange` says
   * the reader chose another, or a search's model in another.
   */
  scopes?: ModelScope[]
  scope?: string
  onScopeChange?: (scope: string) => void
  /**
   * Places the requests go (a machine, an account): a row of them over
   * the lists, pills on a touch-first screen. `place` is the chosen one;
   * `onPlaceChange` says the reader chose another, or a search's model in
   * another. The picker only says so: what each means is the app's.
   */
  places?: ModelPlace[]
  place?: string
  onPlaceChange?: (place: string) => void
  /**
   * Which of the rail's sections are open, by name; with
   * `onSectionOpenChange`, its headings fold them: a folded section is
   * one row, its name and how many groups, that opens it. Open unless
   * said.
   */
  sectionOpen?: Record<string, boolean>
  onSectionOpenChange?: (section: string, open: boolean) => void
  /**
   * The trigger's start, before the group's icon and the model's name,
   * never cut short: e.g. who answers. Its `label` is said in the
   * trigger's name, before the model's.
   */
  triggerLead?: { icon?: React.ReactNode; label?: string }
  /**
   * The scope page's line under its heading, on a touch-first screen:
   * e.g. where they are installed.
   */
  scopesSubtitle?: React.ReactNode
  /**
   * Further groups, each page's under a row of its own under the list,
   * opened with a back header (Escape goes back too): e.g. another
   * machine's models.
   */
  pages?: ModelPickerPage[]
  /** Ids of the models used lately, most recent first. */
  recent?: string[]
  /**
   * The conversation's model, by id; null for none yet. None (but with
   * `unset`, which it is then), or a disabled one, the trigger asks to
   * pick a model.
   */
  value: string | null
  onValueChange: (id: string) => void
  /**
   * The conversation's thinking step; the model's default when unset. One
   * the model does not have runs at its default, and the slider says so.
   */
  effort?: string | null
  onEffortChange?: (effort: string) => void
  purposes?: ModelPurpose[]
  onPurposeChange?: (purpose: string, model: string) => void
  onPurposeSettingChange?: (
    purpose: string,
    setting: string,
    value: string
  ) => void
  /** Opens the app's own place to manage models. */
  onManage?: () => void
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /**
   * Takes a model id typed into the search that matches none of the list:
   * a row offers to use it as it is.
   */
  onCustomModel?: (id: string, place: ModelCustomPlace) => void
  /**
   * A page of `pages` opened, by its id, or left (null), also as the
   * picker closes on one: e.g. to fetch its groups then.
   */
  onPageChange?: (page: string | null) => void
  /**
   * A field kept at the bottom of the list for a model id that is not in
   * it (`labels.customInput`), Enter or its button giving it to
   * `onCustomModel`; with that only.
   */
  customInput?: boolean
  /** The key that opens it, the app's to bind: shown on the search, "⌘M". */
  shortcut?: string
  /**
   * Whether the trigger says the effort; not where a toolbar folds. By
   * default it does, but as a form's field (`field`) without
   * `onEffortChange` (the effort chosen elsewhere, e.g. a `Select`
   * beside it).
   */
  showEffort?: boolean
  /**
   * Whether the trigger shows the chosen model's group's `icon` before
   * its name, where groups look alike (a provider's models once per
   * agent): the first group with it, if that has an icon.
   */
  showGroupIcon?: boolean
  /**
   * Whether the trigger names the chosen model's group before it, in
   * grey ("Pro plan · Opus 5.5"): narrowed, the group drops whole
   * first (not cut short), the model's name is cut short last.
   */
  showGroup?: boolean
  /**
   * How many of a group's models its list shows, then how many more
   * there are; typing searches them all. All of them by default.
   */
  groupLimit?: number
  /**
   * From how many models it has a search and, with several groups, a
   * rail of them; with as many or fewer, they are one list, under their
   * groups' names (not with `onCustomModel`, which is typed). 10 by
   * default; 0 always searches.
   */
  searchFrom?: number
  /**
   * The app is fetching its models: a row under the list says so
   * (`labels.loading`), with a spinner, while it shows what it has.
   */
  loading?: boolean
  /**
   * Why the models could not be fetched: a row under the list says so,
   * with a Retry (`onRetry`); what it has stays listed.
   */
  error?: React.ReactNode
  onRetry?: () => void
  /**
   * The chosen model's name where it is not in the list (gone, or not
   * fetched): shown, marked not available, and kept until the reader
   * picks another; never replaced on its own.
   */
  valueLabel?: string
  /**
   * Where the chosen model comes from, in the app's words, under the
   * list: "The project's default", "Pinned to this conversation".
   */
  source?: React.ReactNode
  /** Whether the chosen model is kept, not following its default. */
  pinned?: boolean
  /**
   * Pins or unpins it: a button by `source`. A promise says saving
   * (`labels.saving`) until it settles; a rejection, that it failed,
   * the button there to try again.
   */
  onPinnedChange?: (pinned: boolean) => void | Promise<unknown>
  /**
   * At the end of its button, after the model's name: the app's, e.g. a
   * ring of the provider's quota. Not in the button's name, its label
   * (`labels.trigger`) is: say there what it shows.
   */
  triggerEnd?: React.ReactNode
  /** At the top of its menu, over its search and list: the app's. */
  header?: React.ReactNode
  /**
   * A first row, over the groups and outside them, for no model (`value`
   * null): "Auto", following a default. Chosen, the trigger says its
   * label, not that a model is wanted.
   */
  unset?: ModelUnset
  /**
   * A form's field, as a `Select`'s trigger, where it sits among fields
   * (a settings form); else a composer toolbar's quiet pill.
   */
  field?: boolean
  labels?: Partial<ModelPickerLabels>
  className?: string
  /**
   * The app's own content under the list, e.g. a row that manages its
   * endpoints (`composerSelectRow` gives it the list's look).
   */
  children?: React.ReactNode
}) {
  const labels = { ...defaultLabels, ...labelsProp }
  const showEffort = showEffortProp ?? !(field && !onEffortChange)
  // A sheet, as on a phone, on any touch-first screen: anchored, the
  // keyboard would cover it. There a page over its pane, in fact: its
  // search stays under its header, its list ends at the keyboard.
  const touch = useTouchFirst()
  const mobile = useIsMobile() || touch
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen)
  const open = openProp ?? uncontrolledOpen
  // On a touch-first screen's page, what the reader changes is held till
  // Done, Cancel dropping it: the scope, the place, the model and its
  // thinking. Elsewhere each change is said at once.
  const [draft, setDraft] = React.useState<Draft | null>(null)
  if (touch && open && draft === null)
    setDraft({
      value: valueProp,
      effort: effortProp,
      scope: scopeProp ?? scopes[0]?.id,
      place: placeProp ?? places[0]?.id,
    })
  if ((!open || !touch) && draft !== null) setDraft(null)
  // What the list shows chosen: the draft's while there is one.
  const value = draft ? draft.value : valueProp
  const effort = draft ? draft.effort : effortProp
  const scope = draft ? draft.scope : (scopeProp ?? scopes[0]?.id)
  const place = draft ? draft.place : (placeProp ?? places[0]?.id)
  const shownScope = scopes.find((item) => item.id === scope)
  const shownPlace = places.find((item) => item.id === place)
  // With scopes or places, the groups of the chosen ones; all searched.
  const scoped = scopes.length > 0 || places.length > 0
  const inScope = (group: ModelGroup) =>
    (scopes.length === 0 ||
      group.scope === undefined ||
      group.scope === scope) &&
    (places.length === 0 || group.place === undefined || group.place === place)
  const mainGroups = scoped ? allMainGroups.filter(inScope) : allMainGroups
  const [page, setPage] = React.useState<Page>({ kind: "main" })
  const [railChoice, setRailChoice] = React.useState<string | null>(null)
  const [query, setQuery] = React.useState("")
  // The id typed into `customInput`'s field.
  const [typed, setTyped] = React.useState("")
  // What the arrow keys did to the thinking step, said to a screen reader.
  const [said, setSaid] = React.useState("")
  const search = React.useRef<HTMLInputElement>(null)
  const rail = React.useRef<HTMLDivElement>(null)
  const railId = React.useId()
  const pageRef = React.useRef<HTMLDivElement>(null)
  // Turned to since it opened: a page fades in as it comes.
  const [turned, setTurned] = React.useState(false)

  // The groups shown: the main page's, or a further page's.
  const subPageId = pageOf(page)
  const subPage =
    subPageId === null ? undefined : pages.find((item) => item.id === subPageId)
  const groups = subPage?.groups ?? mainGroups
  // Refreshing, or a page's or a place's groups still coming.
  const busy =
    loading ||
    subPage?.loading === true ||
    (!subPage && shownPlace?.loading === true)
  const single = groups.length === 1 ? groups[0] : undefined
  const singleModels =
    single?.models.slice(
      0,
      groupLimit === undefined ? undefined : Math.max(0, groupLimit)
    ) ?? []
  const all = groups.flatMap((group) =>
    group.models.map((model) => ({ model, group }))
  )
  // Every model, of every page, scope and place: the chosen one may be
  // on another.
  const allGroups = [...allMainGroups, ...pages.flatMap((item) => item.groups)]
  const everything = allGroups.flatMap((group) =>
    group.models.map((model) => ({ model, group }))
  )
  const byId = new Map(everything.map((entry) => [entry.model.id, entry]))
  const here = new Set(all.map((entry) => entry.model.id))
  // Few: one list to look down, nothing to search. No groups at all, as
  // where every model is on another page, once none are still coming: no
  // rail or search; the page says it has none, with `customInput`'s field
  // under it if set.
  const flat =
    (groups.length === 0 && !busy && (!scoped || subPage !== undefined)) ||
    (all.length <= searchFrom && !onCustomModel && !scoped)
  // The popup's width and first focus: its main page's; kept wide where a
  // page of `pages` has groups to show in a rail (or may load them).
  const mainSingle = mainGroups.length === 1
  const mainFlat =
    (mainGroups.length === 0 && !loading && !scoped) ||
    (mainGroups.reduce((count, group) => count + group.models.length, 0) <=
      searchFrom &&
      !onCustomModel &&
      !scoped)
  const widePages =
    (mainGroups.length === 0 && pages.length > 0) ||
    pages.some(
      (item) =>
        (item.groups.length === 0 && (item.loading || Boolean(onPageChange))) ||
        (item.groups.length > 1 &&
          (Boolean(onCustomModel) ||
            item.groups.reduce(
              (count, group) => count + group.models.length,
              0
            ) > searchFrom))
    )
  const list = React.useRef<HTMLDivElement>(null)
  // The model the list shows chosen (the draft's on a touch page), and
  // the conversation's, which the trigger says.
  const selected = value === null ? undefined : byId.get(value)?.model
  const chosen = valueProp === null ? undefined : byId.get(valueProp)?.model
  // The chosen model's group's mark, for the trigger: the first with it.
  const groupIcon =
    valueProp === null
      ? undefined
      : allGroups.find((group) =>
          group.models.some((model) => model.id === valueProp)
        )?.icon
  const selectedIcon = showGroupIcon ? groupIcon : undefined
  const selectedGroup =
    showGroup && valueProp !== null
      ? allGroups.find((group) =>
          group.models.some((model) => model.id === valueProp)
        )?.label
      : undefined
  const selectedModelIcon =
    !selectedIcon || selectedGroup ? chosen?.icon : undefined
  // The chosen model gone from the list, or not usable now: kept, said.
  const gone =
    valueProp !== null &&
    (chosen === undefined
      ? !loading
      : chosen.disabled === true || chosen.disabledReason !== undefined)
  const goneName = valueLabel ?? chosen?.label ?? valueProp ?? ""
  const unsetChosen = valueProp === null && unset !== undefined
  const unavailable = (valueProp === null && !unset) || gone
  const [pinSave, setPinSave] = React.useState<"saving" | "failed" | null>(null)
  const pin = (next: boolean) => {
    const result = onPinnedChange?.(next)
    if (!(result instanceof Promise)) return
    setPinSave("saving")
    result.then(
      () => setPinSave(null),
      () => setPinSave("failed")
    )
  }
  // A model's thinking: its steps, the conversation's step or else its
  // default, and a step chosen for the conversation that it does not
  // have, by its name in any model that has it.
  const thinkingOf = (
    model: ModelOption | undefined,
    effort: string | null | undefined
  ) => {
    const steps = model?.efforts ?? []
    const chosen = steps.find((step) => step.value === effort)
    const current =
      chosen ??
      steps.find((step) => step.value === model?.defaultEffort) ??
      steps[0]
    const missing =
      effort && steps.length > 0 && !chosen
        ? (everything
            .flatMap((entry) => entry.model.efforts ?? [])
            .find((step) => step.value === effort)?.label ?? effort)
        : null
    return { steps, current, missing }
  }
  const currentEffort = thinkingOf(chosen, effortProp).current
  // The slider shows the thinking of the model the keyboard or the search
  // is on, to see what it has before choosing it; else the chosen one's.
  // A pointer passing over the rows does not change it.
  const [highlight, setHighlight] = React.useState("")
  const [browsed, setBrowsed] = React.useState<string | null>(null)
  const browsing = React.useRef(false)
  const sliderModel =
    (browsed === null ? undefined : byId.get(browsed)?.model) ?? selected
  const slider = thinkingOf(sliderModel, effort)
  const efforts = slider.steps
  const thinking =
    efforts.length > 0 && slider.current !== undefined && !!onEffortChange
  const triggerText = unsetChosen
    ? unset.label
    : valueProp === null
      ? labels.unavailable
      : gone
        ? labels.unavailableValue(goneName)
        : [
            // Its group, where the trigger shows it.
            selectedGroup,
            // Its route's tag, which the trigger shows, in its name too.
            [chosen?.label ?? valueLabel ?? valueProp, chosen?.badge]
              .filter(Boolean)
              .join(" "),
            showEffort ? currentEffort?.label : undefined,
          ]
            .filter(Boolean)
            .join(" · ")
  // Its lead's words first, as the trigger shows them.
  const shown = triggerLead?.label
    ? `${triggerLead.label} · ${triggerText}`
    : triggerText

  const needle = query.trim().toLowerCase()
  // A search's groups: with scopes or places, every one's.
  const searchGroups = scoped && !subPage ? allMainGroups : groups
  const searchSingle = searchGroups.length === 1
  const searched = searchGroups.flatMap((group) =>
    group.models.map((model) => ({ model, group }))
  )
  // A search's heading: where it is, then its group, "linux-box · Local
  // · Claude": its scope too where it is not the shown one.
  const searchHeading = (group: ModelGroup) => {
    if (!scoped) return headingOf(group)
    const where = [
      group.scope !== undefined && group.scope !== scope
        ? scopes.find((item) => item.id === group.scope)?.label
        : undefined,
      group.place === undefined
        ? undefined
        : places.find((item) => item.id === group.place)?.label,
    ].filter(Boolean)
    return where.length > 0 ? (
      <span className="flex min-w-0 items-center gap-1">
        <span className="min-w-0 truncate">
          {[...where, fullName(group)].join(" · ")}
        </span>
        {group.labelEnd}
      </span>
    ) : (
      headingOf(group)
    )
  }
  const matches = needle
    ? searched.filter(({ model, group }) =>
        `${model.label} ${model.badge ?? ""} ${searchSingle ? "" : `${group.section ?? ""} ${group.label}`}`
          .toLowerCase()
          .includes(needle)
      )
    : []
  // With one group, recent models only while its list is cut short:
  // otherwise every one of them is right under them.
  const recentModels =
    single && singleModels.length === single.models.length
      ? []
      : recent.flatMap((id) => {
          const entry = here.has(id) ? byId.get(id) : undefined
          return entry ? [entry.model] : []
        })

  // The rail's entries, keyed apart from the app's group ids: a group
  // may be called "recent" too.
  const entries: (ModelGroup & { key: string; recent?: boolean })[] = [
    ...(recentModels.length
      ? [
          {
            key: "recent",
            recent: true,
            id: "recent",
            label: labels.recent,
            icon: <HugeiconsIcon icon={Clock01Icon} strokeWidth={2} />,
            models: recentModels,
          },
        ]
      : []),
    ...groups.map((group) => ({ ...group, key: `group:${group.id}` })),
  ]
  // The rail's sections: open unless the app says not; folded, one row.
  const foldable = onSectionOpenChange !== undefined
  const sectionIsOpen = (section: string) => sectionOpen?.[section] !== false
  // The rail's runs of groups, each under its section's heading (if any).
  const runs: {
    section: string | undefined
    icon: React.ReactNode
    entries: typeof entries
  }[] = []
  for (const entry of entries) {
    const last = runs.at(-1)
    if (last && last.section === entry.section) last.entries.push(entry)
    else
      runs.push({
        section: entry.section,
        icon: entry.sectionIcon,
        entries: [entry],
      })
  }
  // The tabs shown: not a folded section's (but on a phone's tabs).
  const railEntries = mobile
    ? entries
    : entries.filter(
        (entry) => entry.section === undefined || sectionIsOpen(entry.section)
      )
  const shownOf = (entry: (typeof entries)[number] | undefined) =>
    entry?.recent || groupLimit === undefined
      ? (entry?.models ?? [])
      : (entry?.models.slice(0, Math.max(0, groupLimit)) ?? [])
  const active =
    railEntries.find((entry) => entry.key === railChoice) ??
    railEntries.find(
      (entry) =>
        !entry.recent && entry.models.some((model) => model.id === value)
    ) ??
    railEntries[0]
  const paneModels = shownOf(active)
  // The shown group's header, measured: its height is the app's; and
  // the pane's foot (the field for an id, the thinking).
  const [headerHeight, measureHeader] = useHeight()
  const [footHeight, measureFoot] = useHeight()
  // The panes are as tall as the taller of the rail and the shown
  // group's list with its header, up to 80 spacing units (320px), the
  // rest scrolled to: no room kept for a longer group's. The rail: 32px
  // rows in 4px of padding, and 28px for each section's heading; a list:
  // 32px rows in 4px, 28px for how many more and 41px for a custom id's
  // field (40 and its hairline).
  // Each section's heading 28px, and 9px (a rule and room) after the
  // first run.
  const sectionHeadings = runs.filter((run) => run.section !== undefined).length
  const separated = runs.filter(
    (run, index) => index > 0 && run.section !== undefined
  ).length
  const railUnits =
    2 + 8 * railEntries.length + 7 * sectionHeadings + 2 * separated
  const paneSections = active?.recent
    ? 0
    : sectionsOf(paneModels).filter((run) => run.section !== undefined).length
  const listUnits =
    2 +
    8 * Math.max(1, paneModels.length) +
    7 * paneSections +
    ((active?.models.length ?? 0) > paneModels.length ? 7 : 0)
  const paneHeight = `min(calc(var(--spacing) * 80), max(calc(var(--spacing) * ${railUnits} + ${separated}px), calc(var(--spacing) * ${listUnits} + ${headerHeight + footHeight}px)))`
  const panelId = `${railId}-panel`
  const tabId = (key: string) => `${railId}-tab-${key}`
  // Its content changes at once, and over its trigger its bottom stays:
  // the positioner places it a frame later, and its top would hold for
  // that frame instead.
  const keepBottom = (change: () => void) => {
    const positioner = pageRef.current?.closest<HTMLElement>(
      "[role=presentation][data-side=top]"
    )
    const bottom = positioner?.getBoundingClientRect().bottom
    flushSync(change)
    if (positioner && bottom !== undefined) {
      const by = bottom - positioner.getBoundingClientRect().bottom
      const at = new DOMMatrix(getComputedStyle(positioner).transform)
      if (by)
        positioner.style.transform = `translate(${at.e}px, ${at.f + by}px)`
    }
  }

  const activate = (key: string) => {
    const entry = entries.find((entry) => entry.key === key)
    const models = shownOf(entry)
    const model =
      models.find((model) => model.id === value && !model.disabled) ??
      models.find((model) => !model.disabled)
    // Another group's list, its height its own: the popup keeps its
    // bottom as it grows or shrinks.
    keepBottom(() => {
      setRailChoice(key)
      setQuery("")
      setHighlight(
        model ? `${entry?.recent ? "recent" : "model"}:${model.id}` : ""
      )
      setBrowsed(model?.id ?? null)
    })
  }

  const setOpen = (next: boolean) => {
    if (openProp === undefined) setUncontrolledOpen(next)
    onOpenChange?.(next)
    // One list: it opens on the chosen model.
    if (next && flat && value !== null) setHighlight(`model:${value}`)
    else if (next && flat && unset) setHighlight("unset")
    if (!next) {
      if (pageOf(page) !== null) onPageChange?.(null)
      setPage({ kind: "main" })
      setTurned(false)
      setRailChoice(null)
      setQuery("")
      setSaid("")
      setHighlight("")
      setBrowsed(null)
      setTyped("")
      browsing.current = false
    }
  }

  // A page turns at once and focus goes into it, its search or first
  // row: left on a row of the page that went, it would go to the popup.
  const go = (next: Page) => {
    keepBottom(() => {
      // Into or out of a page of groups: its own rail and search.
      if (pageOf(next) !== pageOf(page)) {
        setRailChoice(null)
        setQuery("")
        setHighlight("")
        setBrowsed(null)
      }
      setPage(next)
      setTurned(true)
    })
    if (pageOf(next) !== pageOf(page)) onPageChange?.(pageOf(next))
    const root = pageRef.current
    const target =
      root?.querySelector<HTMLElement>(
        "[data-row][tabindex='0'], [data-slot=composer-select-item][tabindex='0']"
      ) ??
      // On a touch-first screen not its search: the keyboard would come.
      root?.querySelector<HTMLElement>(
        touch ? "[cmdk-list][tabindex]" : "[cmdk-input], [cmdk-list][tabindex]"
      ) ??
      root?.querySelector<HTMLElement>("[data-row]")
    target?.focus()
  }

  const back = () => {
    if (page.kind === "purpose") go({ kind: "purposes" })
    else if (page.kind === "group") go(page.from)
    else go({ kind: "main" })
  }
  // A group's own page, on a touch-first screen: its models, the field
  // for an id and the thinking.
  const openGroup = (key: string) => {
    go({ kind: "group", key, from: page })
    setRailChoice(key)
  }

  // The scope and the place of a model's group, where they are not the
  // shown ones: a search's model in another goes there too.
  const movesFor = (id: string): Partial<Draft> => {
    const group = allMainGroups.find((item) =>
      item.models.some((model) => model.id === id)
    )
    return {
      ...(scopes.length > 0 &&
      group?.scope !== undefined &&
      group.scope !== scope
        ? { scope: group.scope }
        : {}),
      ...(places.length > 0 &&
      group?.place !== undefined &&
      group.place !== place
        ? { place: group.place }
        : {}),
    }
  }
  // Another scope or place shown: its own groups, from its first.
  const showOther = () => {
    setRailChoice(null)
    setHighlight("")
    setBrowsed(null)
  }
  const chooseScope = (id: string) => {
    if (id === scope) return
    if (draft) setDraft({ ...draft, scope: id })
    else onScopeChange?.(id)
    showOther()
  }
  const choosePlace = (id: string) => {
    if (id === place) return
    if (draft) setDraft({ ...draft, place: id })
    else onPlaceChange?.(id)
    showOther()
  }
  const chooseEffort = (next: string) => {
    if (draft) setDraft({ ...draft, effort: next })
    else onEffortChange?.(next)
  }
  // On a touch page, held (its tick moves); else said, and closed.
  const choose = (id: string) => {
    const moves = movesFor(id)
    if (draft) {
      setDraft({ ...draft, ...moves, value: id })
      if (moves.scope !== undefined || moves.place !== undefined) showOther()
      return
    }
    if (moves.scope !== undefined) onScopeChange?.(moves.scope)
    if (moves.place !== undefined) onPlaceChange?.(moves.place)
    onValueChange(id)
    setOpen(false)
  }
  const chooseUnset = () => {
    if (draft) {
      setDraft({ ...draft, value: null })
      return
    }
    unset?.onSelect()
    setOpen(false)
  }
  // Done: what was changed on the touch page, said; then closed.
  const commit = ({ model = true }: { model?: boolean } = {}) => {
    if (draft) {
      if (
        draft.scope !== undefined &&
        draft.scope !== (scopeProp ?? scopes[0]?.id)
      )
        onScopeChange?.(draft.scope)
      if (
        draft.place !== undefined &&
        draft.place !== (placeProp ?? places[0]?.id)
      )
        onPlaceChange?.(draft.place)
      if (model && draft.value !== valueProp) {
        if (draft.value === null) unset?.onSelect()
        else onValueChange(draft.value)
      }
      if (
        draft.effort !== undefined &&
        draft.effort !== null &&
        draft.effort !== effortProp
      )
        onEffortChange?.(draft.effort)
    }
    setOpen(false)
  }
  // The unset row, while not searching or as the search finds it.
  const unsetShown =
    unset !== undefined &&
    (!needle || unset.label.toLowerCase().includes(needle))
  const unsetItem = unsetShown && (
    <CommandGroup data-slot="model-picker-unset">
      <CommandItem
        value="unset"
        data-checked={value === null}
        onSelect={chooseUnset}
        className="pointer-coarse:min-h-11"
      >
        <span className="min-w-0 truncate">{unset.label}</span>
        <Detail>{unset.detail}</Detail>
      </CommandItem>
    </CommandGroup>
  )

  // ←→ from the list: a step less or more thinking, or off and on.
  const stepEffort = (by: 1 | -1) => {
    const current = slider.current
    if (!thinking || !current) return
    const at = efforts.indexOf(current)
    const next = sliderModel?.effortToggle
      ? efforts[by > 0 ? 1 : 0]
      : efforts[Math.min(efforts.length - 1, Math.max(0, at + by))]
    if (!next || next === current) return
    chooseEffort(next.value)
    setSaid(`${labels.effort}: ${next.label}`)
  }

  // Where an id was typed: the pane's group (one group's, or the rail's
  // or the tabs' shown one, not the recent ones), none in a search across
  // groups.
  const customPlace = (searching: boolean): ModelCustomPlace => {
    const group =
      single?.id ?? (searching || active?.recent ? undefined : active?.id)
    return {
      ...(group === undefined ? {} : { group }),
      ...(subPage ? { page: subPage.id } : {}),
      ...(place === undefined ? {} : { place }),
      ...(scope === undefined ? {} : { scope }),
    }
  }

  // `customInput`'s field: its keys its own, not the list's (Enter would
  // choose the highlighted model); Escape still closes.
  const submitTyped = () => {
    const id = typed.trim()
    if (!id || !onCustomModel) return
    // On a touch page, as Done with this id for the model.
    const at = customPlace(false)
    commit({ model: false })
    onCustomModel(id, at)
  }
  const customField = customInput && onCustomModel && (
    <form
      data-slot="model-picker-custom-input"
      className={cn(
        // On a group's own page, inset as its cards; elsewhere a row
        // under the list's hairline.
        page.kind === "group" ? "px-4" : "border-t bg-popover p-1",
        // Kept in view at the pane's bottom as its list scrolls.
        page.kind !== "group" &&
          !flat &&
          ((!single && !mobile) || touch) &&
          "sticky bottom-0"
      )}
      onSubmit={(event) => {
        event.preventDefault()
        submitTyped()
      }}
    >
      <InputGroup>
        <InputGroupInput
          value={typed}
          onChange={(event) => setTyped(event.target.value)}
          placeholder={labels.customInput}
          aria-label={labels.customInput}
          autoComplete="off"
          spellCheck={false}
          className="md:text-2sm"
          onKeyDown={(event) => {
            if (event.key !== "Escape") event.stopPropagation()
          }}
        />
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            type="submit"
            size="icon-xs"
            aria-label={labels.custom(typed.trim())}
            disabled={!typed.trim()}
          >
            <HugeiconsIcon icon={PlusSignIcon} strokeWidth={2} />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </form>
  )

  // The thinking: under the list, or last in the pane beside the rail.
  const paneThinking = !single && !mobile && !flat
  // On a touch-first screen with groups, on a group's own page.
  const groupThinking = touch && !single && !flat
  const thinkingElsewhere = paneThinking || groupThinking
  const effortSlider = thinking && slider.current && (
    <EffortSlider
      // Another model's steps: a slider of its own.
      key={sliderModel?.id}
      efforts={efforts}
      value={slider.current.value}
      defaultValue={sliderModel?.defaultEffort}
      onValueChange={chooseEffort}
      label={labels.effort}
      toggle={sliderModel?.effortToggle ?? false}
      note={labels.effortNote}
      warning={slider.missing ? labels.effortMissing(slider.missing) : null}
      formatDefault={labels.effortDefault}
      formatReset={labels.effortReset}
      steps={touch}
      // Its label on the rows' text, at 16px.
      className="px-4"
    />
  )

  const purpose =
    page.kind === "purpose"
      ? purposes.find((item) => item.id === page.id)
      : undefined
  const setCount = purposes.filter((item) => item.value !== null).length

  const onPopupOpenChange = (next: boolean, reason: string) => {
    // Escape goes back a page first.
    if (!next && reason === "escape-key" && page.kind !== "main") {
      back()
      return
    }
    setOpen(next)
  }

  // The scopes, at the popup's start beside the main page; a row that
  // opens a list of them on a phone or a touch-first screen.
  const scopeRail = scopes.length > 0 && !mobile && page.kind === "main" && (
    <ScopeRail
      scopes={scopes}
      value={scope}
      onValueChange={chooseScope}
      label={labels.scope}
    />
  )
  const scopeRow = scopes.length > 0 && mobile && page.kind === "main" && (
    <button
      type="button"
      data-slot="model-picker-scope"
      onClick={() => go({ kind: "scopes" })}
      className={cn(composerSelectRow, "pointer-coarse:min-h-11")}
    >
      <span className="shrink-0 text-muted-foreground">{labels.scope}</span>
      <span className="ms-auto flex min-w-0 items-center gap-2">
        {shownScope?.icon}
        <span className="min-w-0 truncate">{shownScope?.label}</span>
      </span>
      <HugeiconsIcon
        icon={ArrowRight01Icon}
        strokeWidth={2}
        className="text-muted-foreground rtl:-scale-x-100"
      />
    </button>
  )
  const placeRow = places.length > 0 && page.kind === "main" && (
    <PlaceRow
      places={places}
      value={place}
      onValueChange={choosePlace}
      label={labels.places}
      pills={mobile}
    />
  )

  // A page's header: a back arrow and its title; on a touch-first
  // screen the page's own nav bar says them.
  const pageHeaderOf = (title: string) =>
    touch ? null : <PageHeader title={title} back={labels.back} onBack={back} />

  // A touch-first screen's page of a group, by its key.
  const groupEntry =
    page.kind === "group"
      ? entries.find((entry) => entry.key === page.key)
      : undefined
  // Its nav bar: Cancel (Back on a further page), its title, and Done,
  // which says what was changed.
  const touchTitle =
    page.kind === "group"
      ? (groupEntry?.label ?? labels.title)
      : page.kind === "scopes"
        ? labels.scope
        : page.kind === "purposes"
          ? labels.purposes
          : page.kind === "purpose"
            ? (purposes.find((item) => item.id === page.id)?.label ??
              labels.title)
            : (subPage?.label ?? labels.title)
  const touchHeader = touch && (
    <CoverPageHeader data-slot="model-picker-nav">
      <CoverPageAction start>
        {page.kind === "main" ? (
          <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>
            {labels.cancel}
          </Button>
        ) : (
          <Button variant="ghost" size="sm" onClick={back}>
            <HugeiconsIcon
              icon={ArrowLeft01Icon}
              strokeWidth={2}
              className="rtl:-scale-x-100"
            />
            {labels.back}
          </Button>
        )}
      </CoverPageAction>
      <CoverPageTitle>{touchTitle}</CoverPageTitle>
      <CoverPageAction>
        <Button size="sm" onClick={() => commit()}>
          {labels.done}
        </Button>
      </CoverPageAction>
    </CoverPageHeader>
  )

  // A touch-first screen's groups: each section's in a card, a row a
  // group (its name, the app's words at its end and the chosen model's
  // name where it holds it, a chevron) opening its own page.
  const touchGroups = (
    <div data-slot="model-picker-groups" className="flex flex-col gap-4 py-3">
      {runs.map((run, index) => {
        const open = run.section === undefined || sectionIsOpen(run.section)
        return (
          <div
            key={run.section ?? `run-${index}`}
            role="group"
            aria-label={run.section ?? labels.groups}
            className="flex flex-col gap-1"
          >
            {run.section !== undefined &&
              (foldable ? (
                <button
                  type="button"
                  data-slot="model-picker-section"
                  aria-expanded={open}
                  onClick={() => onSectionOpenChange?.(run.section!, !open)}
                  className={cn(
                    sectionRow,
                    "mx-4 h-8 cursor-pointer rounded-md px-1 text-2sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                  )}
                >
                  {run.icon}
                  <span className="min-w-0 flex-1 truncate text-start">
                    {run.section}
                  </span>
                  {!open && (
                    // How many, its words said: the name keeps the room.
                    <span className="shrink-0 font-normal text-subtle-foreground tabular-nums">
                      <span aria-hidden="true">{run.entries.length}</span>
                      <span className="sr-only">
                        {labels.sectionGroups(run.entries.length)}
                      </span>
                    </span>
                  )}
                  <HugeiconsIcon
                    icon={open ? ArrowDown01Icon : ArrowRight01Icon}
                    strokeWidth={2}
                    className="text-muted-foreground rtl:-scale-x-100"
                  />
                </button>
              ) : (
                <div
                  aria-hidden="true"
                  data-slot="model-picker-section"
                  className={cn(sectionRow, "mx-4 h-8 px-1 text-2sm")}
                >
                  {run.icon}
                  <span className="min-w-0 truncate">{run.section}</span>
                </div>
              ))}
            {open && (
              <ul className="mx-4 divide-y overflow-hidden rounded-xl border">
                {run.entries.map((entry) => {
                  const holds = entry.recent
                    ? undefined
                    : entry.models.find((model) => model.id === value)
                  const end = [
                    entry.labelEnd !== undefined && entry.labelEnd !== null
                      ? entry.labelEnd
                      : null,
                    holds ? holds.label : null,
                  ].filter((part) => part !== null)
                  return (
                    <li key={entry.key}>
                      <button
                        type="button"
                        data-slot="model-picker-group-row"
                        onClick={() => openGroup(entry.key)}
                        className="flex min-h-11 w-full cursor-pointer items-center gap-3 px-3 text-start text-sm outline-none focus-visible:bg-muted active:bg-muted [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4"
                      >
                        {entry.icon}
                        <span className="min-w-0 shrink-0 truncate">
                          {entry.label}
                        </span>
                        <span
                          data-slot="model-picker-group-row-end"
                          className="ms-auto flex min-w-0 items-center gap-1 text-2sm text-muted-foreground"
                        >
                          {end.map((part, at) => (
                            <React.Fragment key={at}>
                              {at > 0 && <span aria-hidden="true">·</span>}
                              <span className="min-w-0 truncate">{part}</span>
                            </React.Fragment>
                          ))}
                        </span>
                        <HugeiconsIcon
                          icon={ArrowRight01Icon}
                          strokeWidth={2}
                          className="text-muted-foreground rtl:-scale-x-100"
                        />
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        )
      })}
    </div>
  )

  // A group's own page: the app's line under its title, its header as a
  // card, its models (the chosen one ticked), the field for an id, and
  // the thinking last.
  const groupPage = groupEntry && (
    <div
      data-slot="model-picker-group-page"
      className="flex flex-col gap-3 pt-3 pb-4"
    >
      {groupEntry.subtitle !== undefined && groupEntry.subtitle !== null && (
        <p
          data-slot="model-picker-group-subtitle"
          className="px-4 text-2sm text-muted-foreground"
        >
          {groupEntry.subtitle}
        </p>
      )}
      {groupEntry.header !== undefined && groupEntry.header !== null && (
        <div
          data-slot="model-picker-group-header"
          className="mx-4 rounded-xl border p-3"
        >
          {groupEntry.header}
        </div>
      )}
      <Command
        label={groupEntry.label}
        shouldFilter={false}
        className={cn(searchLook, "overflow-visible")}
        value={highlight}
        onValueChange={setHighlight}
      >
        <CommandList label={groupEntry.label} className="max-h-none">
          {groupEntry.recent ? (
            <CommandGroup>
              {groupEntry.models.map((model) => (
                <CommandItem
                  key={model.id}
                  value={`recent:${model.id}`}
                  disabled={model.disabled ?? false}
                  data-checked={model.id === value}
                  onSelect={() => choose(model.id)}
                  className="pointer-coarse:min-h-11"
                >
                  <ModelLabel model={model} />
                  <Detail>{model.detail}</Detail>
                </CommandItem>
              ))}
            </CommandGroup>
          ) : (
            <GroupModels
              group={groupEntry}
              models={groupEntry.models}
              value={value}
              onSelect={choose}
            />
          )}
        </CommandList>
      </Command>
      {!groupEntry.recent && customField}
      {thinking && effortSlider}
    </div>
  )

  // The main page (or a page of groups): its search, places and lists.
  const mainPart = (
    <>
      {page.kind === "main" && header !== undefined && header !== null && (
        <div data-slot="model-picker-header" className="border-b">
          {header}
        </div>
      )}
      {page.kind === "main" && gone && (
        <p
          data-slot="model-picker-gone"
          // A line of the list's look, over it, its mark a warning's.
          className="mx-2 mt-1 flex items-start gap-2 px-2 py-1 text-2sm text-muted-foreground [&>svg]:mt-0.5 [&>svg]:size-4 [&>svg]:shrink-0"
        >
          <HugeiconsIcon icon={Alert02Icon} strokeWidth={2} />
          {labels.valueGone(goneName)}
        </p>
      )}
      {subPage && pageHeaderOf(subPage.label)}
      {scopeRow && <div className="border-b p-1">{scopeRow}</div>}
      {(page.kind === "main" || page.kind === "groups") && (
        <div className="relative">
          <SearchEnd>
            {flat ? null : needle ? (
              labels.count(matches.length, searched.length)
            ) : shortcut && !mobile ? (
              <Kbd className="h-4 min-w-0 bg-transparent px-1 text-2xs text-subtle-foreground ring-1 ring-border ring-inset">
                {shortcut}
              </Kbd>
            ) : null}
          </SearchEnd>
          <Command
            label={flat ? labels.title : labels.search}
            shouldFilter={false}
            className={cn(
              searchLook,
              // On a page, the search stays as the page scrolls.
              touch &&
                "overflow-visible [&_[data-slot=command-input-wrapper]]:sticky [&_[data-slot=command-input-wrapper]]:top-0 [&_[data-slot=command-input-wrapper]]:z-10 [&_[data-slot=command-input-wrapper]]:bg-popover"
            )}
            // Controlled, for cmdk to say when the highlight moves.
            value={highlight}
            onValueChange={(next) => {
              setHighlight(next)
              // A recent row's value differs from its row in a single
              // group's list, for cmdk to tell the two apart.
              const id = next.startsWith("model:")
                ? next.slice("model:".length)
                : next.startsWith("recent:")
                  ? next.slice("recent:".length)
                  : null
              setBrowsed(browsing.current ? id : null)
            }}
            onPointerMoveCapture={() => {
              browsing.current = false
            }}
            onKeyDown={(event) => {
              // The keys move the highlight, or type a search.
              browsing.current = true
              if (event.key !== "ArrowRight" && event.key !== "ArrowLeft")
                return
              if (!single && !flat) {
                const rtl =
                  getComputedStyle(event.currentTarget).direction === "rtl"
                if (
                  !mobile &&
                  !query &&
                  event.target === search.current &&
                  event.key === (rtl ? "ArrowRight" : "ArrowLeft")
                ) {
                  event.preventDefault()
                  rail.current
                    ?.querySelector<HTMLElement>('[tabindex="0"]')
                    ?.focus()
                }
                return
              }
              // Typed, the arrows move the caret.
              if (query || !thinking) return
              event.preventDefault()
              stepEffort(event.key === "ArrowRight" ? 1 : -1)
            }}
          >
            {flat && all.length === 0 && !busy && !error ? (
              // No models at all: no list, as cmdk's empty state.
              <>
                <p
                  data-slot="model-picker-none"
                  className="py-6 text-center text-sm"
                >
                  {labels.none}
                </p>
                {customField}
              </>
            ) : flat ? (
              // Focus on the list itself, its highlight its active
              // descendant; the keys move it, Enter chooses.
              <>
                <CommandList
                  ref={list}
                  tabIndex={0}
                  label={labels.title}
                  className="max-h-80 outline-none"
                >
                  {unsetItem}
                  {groups.map(
                    (group) =>
                      group.models.length > 0 && (
                        <GroupModels
                          key={group.id}
                          group={group}
                          models={group.models}
                          heading={single ? undefined : headingOf(group)}
                          header={<GroupHeader group={group} />}
                          value={value}
                          onSelect={choose}
                        />
                      )
                  )}
                </CommandList>
                {customField}
              </>
            ) : (
              <>
                <CommandInput
                  ref={search}
                  value={query}
                  onValueChange={setQuery}
                  placeholder={labels.search}
                  aria-label={labels.search}
                />
                {placeRow}
                {!single && unsetShown && (
                  // Over the rail and the list, outside the groups.
                  <div data-slot="model-picker-unset" className="border-b p-1">
                    <button
                      type="button"
                      aria-pressed={value === null}
                      onClick={chooseUnset}
                      className={cn(
                        composerSelectRow,
                        "aria-pressed:font-medium pointer-coarse:min-h-11"
                      )}
                    >
                      <span className="min-w-0 truncate">{unset.label}</span>
                      <Detail>{unset.detail}</Detail>
                      {value === null && (
                        <HugeiconsIcon
                          icon={Tick02Icon}
                          strokeWidth={2}
                          className="ms-auto"
                        />
                      )}
                    </button>
                  </div>
                )}
                {touch && !single && !needle ? (
                  <>
                    {touchGroups}
                    {/* What the search controls, while it lists none. */}
                    <CommandList label={labels.title} hidden />
                  </>
                ) : (
                  <div
                    data-slot={single ? undefined : "model-picker-panes"}
                    // No empty panes while a page's groups are coming.
                    hidden={(busy && all.length === 0) || undefined}
                    className={!single && !mobile ? "flex min-h-0" : undefined}
                    style={
                      !single && !mobile ? { height: paneHeight } : undefined
                    }
                  >
                    {!single &&
                      (mobile ? (
                        !touch && (
                          <Tabs
                            value={needle ? "" : active?.key}
                            onValueChange={(id) => {
                              if (typeof id === "string") activate(id)
                            }}
                          >
                            <div className="overflow-x-auto px-2 py-1">
                              <TabsList
                                aria-label={labels.groups}
                                className="w-max"
                              >
                                {entries.map((entry) => (
                                  <TabsTrigger
                                    key={entry.key}
                                    value={entry.key}
                                    id={tabId(entry.key)}
                                    aria-controls={panelId}
                                  >
                                    {entry.icon}
                                    {entry.section !== undefined && (
                                      <span className="text-subtle-foreground">
                                        {entry.section} ·
                                      </span>
                                    )}
                                    {entry.label}
                                    {entry.labelEnd}
                                  </TabsTrigger>
                                ))}
                              </TabsList>
                            </div>
                          </Tabs>
                        )
                      ) : (
                        <div
                          ref={rail}
                          {...(foldable
                            ? { role: "group", "aria-label": labels.groups }
                            : {
                                role: "tablist",
                                "aria-orientation": "vertical" as const,
                                "aria-label": labels.groups,
                              })}
                          data-slot="model-picker-rail"
                          className="min-h-0 w-36 shrink-0 overflow-y-auto overscroll-contain border-e p-1"
                          onKeyDown={(event) => {
                            // Its own keys on a section's fold.
                            if (
                              (event.target as HTMLElement).dataset.slot ===
                              "model-picker-section"
                            )
                              return
                            const rtl =
                              getComputedStyle(event.currentTarget)
                                .direction === "rtl"
                            const at = railEntries.findIndex(
                              (entry) =>
                                tabId(entry.key) === document.activeElement?.id
                            )
                            const moves = [
                              "ArrowUp",
                              "ArrowDown",
                              "Home",
                              "End",
                            ]
                            if (moves.includes(event.key)) {
                              event.preventDefault()
                              event.stopPropagation()
                              // Automatic activation, clamped at either end.
                              const to =
                                event.key === "Home"
                                  ? 0
                                  : event.key === "End"
                                    ? railEntries.length - 1
                                    : Math.max(
                                        0,
                                        Math.min(
                                          railEntries.length - 1,
                                          at +
                                            (event.key === "ArrowDown" ? 1 : -1)
                                        )
                                      )
                              const entry = railEntries[to]
                              if (entry) {
                                activate(entry.key)
                                document
                                  .getElementById(tabId(entry.key))
                                  ?.focus()
                              }
                            } else if (
                              [
                                rtl ? "ArrowLeft" : "ArrowRight",
                                "Enter",
                                " ",
                              ].includes(event.key)
                            ) {
                              event.preventDefault()
                              event.stopPropagation()
                              search.current?.focus()
                            } else if (
                              event.key.length === 1 &&
                              !event.ctrlKey &&
                              !event.metaKey &&
                              !event.altKey
                            ) {
                              event.preventDefault()
                              event.stopPropagation()
                              setQuery((query) => query + event.key)
                              search.current?.focus()
                            }
                          }}
                        >
                          {runs.map((run, index) => {
                            const tabs = run.entries.map((entry) => (
                              <button
                                key={entry.key}
                                type="button"
                                role="tab"
                                id={tabId(entry.key)}
                                aria-controls={panelId}
                                aria-selected={
                                  !needle && active?.key === entry.key
                                }
                                tabIndex={active?.key === entry.key ? 0 : -1}
                                onClick={() => activate(entry.key)}
                                className={cn(
                                  composerSelectRow,
                                  "text-muted-foreground aria-selected:bg-muted aria-selected:font-medium aria-selected:text-foreground"
                                )}
                              >
                                {entry.icon}
                                <span
                                  className="min-w-0 flex-1 truncate"
                                  title={entry.label}
                                >
                                  {entry.section !== undefined && (
                                    // Said in its name, as its heading
                                    // over it is not.
                                    <span className="sr-only">
                                      {`${entry.section} · `}
                                    </span>
                                  )}
                                  {entry.label}
                                </span>
                                {entry.labelEnd}
                              </button>
                            ))
                            const open =
                              run.section === undefined ||
                              sectionIsOpen(run.section)
                            return (
                              <div
                                key={run.section ?? `run-${index}`}
                                // Set apart from the one before: a rule
                                // and room.
                                className={
                                  index > 0 && run.section !== undefined
                                    ? "mt-1 border-t pt-1"
                                    : undefined
                                }
                                {...(foldable ? {} : { role: "none" })}
                              >
                                {run.section !== undefined &&
                                  (foldable ? (
                                    <button
                                      type="button"
                                      data-slot="model-picker-section"
                                      aria-expanded={open}
                                      onClick={() =>
                                        onSectionOpenChange?.(
                                          run.section!,
                                          !open
                                        )
                                      }
                                      className={cn(
                                        sectionRow,
                                        "group/section w-full cursor-pointer rounded-md hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                                      )}
                                    >
                                      {run.icon}
                                      <span className="min-w-0 flex-1 truncate text-start">
                                        {run.section}
                                      </span>
                                      {!open && (
                                        // How many, its words said: the name keeps the room.
                                        <span className="shrink-0 font-normal text-subtle-foreground tabular-nums">
                                          <span aria-hidden="true">
                                            {run.entries.length}
                                          </span>
                                          <span className="sr-only">
                                            {labels.sectionGroups(
                                              run.entries.length
                                            )}
                                          </span>
                                        </span>
                                      )}
                                      <HugeiconsIcon
                                        icon={
                                          open
                                            ? ArrowDown01Icon
                                            : ArrowRight01Icon
                                        }
                                        strokeWidth={2}
                                        // Open, on hover or focus only: the name has the room.
                                        className={cn(
                                          "text-muted-foreground rtl:-scale-x-100",
                                          open &&
                                            "hidden group-hover/section:block group-focus-visible/section:block"
                                        )}
                                      />
                                    </button>
                                  ) : (
                                    // Its name over its groups; said in
                                    // each tab's name.
                                    <div
                                      aria-hidden="true"
                                      data-slot="model-picker-section"
                                      className={sectionRow}
                                      title={run.section}
                                    >
                                      {run.icon}
                                      <span className="min-w-0 truncate">
                                        {run.section}
                                      </span>
                                    </div>
                                  ))}
                                {foldable
                                  ? open && (
                                      <div
                                        role="tablist"
                                        aria-orientation="vertical"
                                        aria-label={
                                          run.section ?? labels.groups
                                        }
                                      >
                                        {tabs}
                                      </div>
                                    )
                                  : tabs}
                              </div>
                            )
                          })}
                        </div>
                      ))}
                    <div
                      className={
                        !single
                          ? // A column, its foot at its bottom however tall.
                            "flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto overscroll-contain *:shrink-0"
                          : undefined
                      }
                      {...(!single
                        ? {
                            role: "tabpanel",
                            id: panelId,
                            "aria-labelledby": needle
                              ? undefined
                              : active && tabId(active.key),
                            "aria-label": needle ? labels.search : undefined,
                            // A row moved to stops above the foot, not
                            // under it.
                            style: { scrollPaddingBottom: footHeight },
                          }
                        : {})}
                    >
                      {!single && !needle && active && !active.recent && (
                        // Its own, over the list (not in it: it may hold lists of its
                        // own), measured as it opens.
                        <GroupHeader
                          ref={measureHeader}
                          group={active}
                          // At the rows' words, under the pane's top.
                          className="px-3 pt-2"
                        />
                      )}
                      <CommandList
                        // Named, not cmdk's "Suggestions".
                        label={labels.title}
                        className={
                          (!single && !mobile) || touch
                            ? "max-h-none"
                            : "max-h-80"
                        }
                      >
                        {!busy && !error && !unsetShown && (
                          <CommandEmpty>
                            {all.length === 0 ? labels.none : labels.empty}
                          </CommandEmpty>
                        )}
                        {single && unsetItem}
                        {needle ? (
                          <>
                            {searchGroups.map((group) => {
                              const found = matches.filter(
                                (entry) => entry.group === group
                              )
                              return (
                                found.length > 0 && (
                                  <CommandGroup
                                    key={group.id}
                                    heading={
                                      searchSingle
                                        ? undefined
                                        : searchHeading(group)
                                    }
                                  >
                                    {found.map(({ model }) =>
                                      searchSingle ? (
                                        <CommandItem
                                          key={model.id}
                                          value={`model:${model.id}`}
                                          disabled={model.disabled ?? false}
                                          data-checked={model.id === value}
                                          onSelect={() => choose(model.id)}
                                        >
                                          <ModelLabel
                                            model={{
                                              id: model.id,
                                              label: model.label,
                                              ...(model.icon !== undefined
                                                ? { icon: model.icon }
                                                : {}),
                                            }}
                                            query={needle}
                                          />
                                          <Detail reveal>{model.detail}</Detail>
                                        </CommandItem>
                                      ) : (
                                        <ModelItem
                                          key={model.id}
                                          model={model}
                                          group={group}
                                          value={value}
                                          query={needle}
                                          onSelect={choose}
                                        />
                                      )
                                    )}
                                  </CommandGroup>
                                )
                              )
                            })}
                            {onCustomModel && matches.length === 0 && (
                              <CommandGroup>
                                <CommandItem
                                  value={`custom:${query.trim()}`}
                                  data-slot="model-picker-custom"
                                  onSelect={() => {
                                    onCustomModel(
                                      query.trim(),
                                      customPlace(true)
                                    )
                                    setOpen(false)
                                  }}
                                >
                                  <HugeiconsIcon
                                    icon={PlusSignIcon}
                                    strokeWidth={2}
                                  />
                                  <span className="min-w-0 flex-1 truncate">
                                    {labels.custom(query.trim())}
                                  </span>
                                </CommandItem>
                              </CommandGroup>
                            )}
                          </>
                        ) : single ? (
                          <>
                            {recentModels.length > 0 && (
                              <CommandGroup heading={labels.recent}>
                                {recentModels.map((model) => (
                                  <CommandItem
                                    key={model.id}
                                    value={`recent:${model.id}`}
                                    disabled={model.disabled ?? false}
                                    data-checked={model.id === value}
                                    onSelect={() => choose(model.id)}
                                  >
                                    <ModelLabel model={model} />
                                    <Detail reveal>{model.detail}</Detail>
                                  </CommandItem>
                                ))}
                              </CommandGroup>
                            )}

                            <GroupModels
                              group={single}
                              models={singleModels}
                              heading={single.label}
                              header={<GroupHeader group={single} />}
                              value={value}
                              onSelect={choose}
                            />
                          </>
                        ) : active?.recent ? (
                          <CommandGroup>
                            {paneModels.map((model) => (
                              <CommandItem
                                key={model.id}
                                value={`recent:${model.id}`}
                                disabled={model.disabled ?? false}
                                data-checked={model.id === value}
                                onSelect={() => choose(model.id)}
                                className="pointer-coarse:min-h-11"
                              >
                                <ModelLabel model={model} />
                                <Detail reveal>{model.detail}</Detail>
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        ) : (
                          active && (
                            <GroupModels
                              key={active.key}
                              group={active}
                              models={paneModels}
                              value={value}
                              onSelect={choose}
                            />
                          )
                        )}
                      </CommandList>
                      {!single && !needle && (
                        <MoreModels
                          count={
                            (active?.models.length ?? 0) - paneModels.length
                          }
                          labels={labels}
                        />
                      )}
                      {!single &&
                        (customField || (paneThinking && effortSlider)) && (
                          <div
                            ref={measureFoot}
                            data-slot="model-picker-pane-foot"
                            // Kept in view at the pane's bottom as its list
                            // scrolls: the field for an id, then the thinking.
                            className={cn(
                              "mt-auto bg-popover",
                              !mobile && "sticky bottom-0"
                            )}
                          >
                            {customField}
                            {paneThinking && effortSlider && (
                              <div className="border-t py-1">
                                {effortSlider}
                              </div>
                            )}
                          </div>
                        )}
                    </div>
                  </div>
                )}
                {single && !needle && (
                  <MoreModels
                    count={single.models.length - singleModels.length}
                    labels={labels}
                  />
                )}
                {single && customField}
              </>
            )}
          </Command>
          {/* Under the list, one section with no lines inside: the
              thinking, then rows inset 8px, as the list's (one left
              edge, the counts and chevrons in one column). */}
          {((thinking && slider.current && !thinkingElsewhere) ||
            busy ||
            (error !== undefined && error !== null) ||
            (page.kind === "main" &&
              !needle &&
              value !== null &&
              (source !== undefined || onPinnedChange !== undefined)) ||
            (page.kind === "main" &&
              !needle &&
              (purposes.length > 0 ||
                pages.length > 0 ||
                React.Children.toArray(children).length > 0 ||
                onManage))) && (
            <div data-slot="model-picker-more-rows" className="border-t py-1">
              {thinking && !thinkingElsewhere && effortSlider}
              {busy && (
                <div
                  role="status"
                  data-slot="model-picker-loading"
                  // A row of the list's look, inset as they are; nothing
                  // to choose.
                  className="mx-2 flex min-h-8 items-center gap-2 px-2 py-1 text-2sm text-muted-foreground"
                >
                  <Spinner aria-hidden="true" />
                  {labels.loading}
                </div>
              )}
              {!busy && error !== undefined && error !== null && (
                <div
                  role="alert"
                  data-slot="model-picker-error"
                  className="mx-2 flex min-h-8 items-center gap-2 px-2 py-1 text-2sm text-muted-foreground [&>svg]:size-4 [&>svg]:shrink-0"
                >
                  <HugeiconsIcon icon={Alert02Icon} strokeWidth={2} />
                  <span className="min-w-0 flex-1">{error}</span>
                  {onRetry && (
                    <Button variant="outline" size="xs" onClick={onRetry}>
                      {labels.retry}
                    </Button>
                  )}
                </div>
              )}
              {page.kind === "main" &&
                !needle &&
                value !== null &&
                (source !== undefined || onPinnedChange) && (
                  <div
                    data-slot="model-picker-source"
                    // Where the chosen model comes from, and keeping it.
                    className="mx-2 flex min-h-8 items-center gap-2 px-2 py-1 text-2sm text-muted-foreground"
                  >
                    <span className="min-w-0 flex-1">{source}</span>
                    {pinSave === "saving" ? (
                      <span
                        role="status"
                        className="flex items-center gap-1 text-xs"
                      >
                        <Spinner aria-hidden="true" className="size-3.5" />
                        {labels.saving}
                      </span>
                    ) : pinSave === "failed" ? (
                      <span role="alert" className="text-xs">
                        {labels.saveFailed}
                      </span>
                    ) : null}
                    {onPinnedChange && (
                      <Button
                        variant="outline"
                        size="xs"
                        disabled={pinSave === "saving" || gone}
                        onClick={() => pin(!pinned)}
                      >
                        <HugeiconsIcon
                          icon={pinned ? PinOffIcon : PinIcon}
                          strokeWidth={2}
                        />
                        {pinned ? labels.unpin : labels.pin}
                      </Button>
                    )}
                  </div>
                )}
              {page.kind === "main" && !needle && (
                <div className="px-2">
                  {purposes.length > 0 && (
                    <button
                      type="button"
                      data-slot="model-picker-purposes"
                      onClick={() => go({ kind: "purposes" })}
                      className={composerSelectRow}
                    >
                      <HugeiconsIcon icon={Image01Icon} strokeWidth={2} />
                      <span className="min-w-0 truncate">
                        {labels.purposes}
                      </span>
                      <Detail>{labels.purposesSet(setCount)}</Detail>
                      <HugeiconsIcon
                        icon={ArrowRight01Icon}
                        strokeWidth={2}
                        className="text-muted-foreground"
                      />
                    </button>
                  )}
                  {pages.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      data-slot="model-picker-page"
                      onClick={() => go({ kind: "groups", id: item.id })}
                      className={composerSelectRow}
                    >
                      {item.icon}
                      <span className="min-w-0 truncate">{item.label}</span>
                      <Detail>{item.detail}</Detail>
                      <HugeiconsIcon
                        icon={ArrowRight01Icon}
                        strokeWidth={2}
                        className="text-muted-foreground"
                      />
                    </button>
                  ))}
                  {React.Children.toArray(children).length > 0 && (
                    <div data-slot="model-picker-extra">{children}</div>
                  )}
                  {onManage && (
                    <button
                      type="button"
                      data-slot="model-picker-manage"
                      onClick={() => {
                        setOpen(false)
                        onManage()
                      }}
                      className={composerSelectRow}
                    >
                      <HugeiconsIcon icon={Settings01Icon} strokeWidth={2} />
                      <span className="min-w-0 truncate">{labels.manage}</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
          <span role="status" className="sr-only">
            {said}
          </span>
        </div>
      )}
    </>
  )

  const body = (
    <>
      {/* Each page as high as its content, every one as wide: over its
          trigger, the popup keeps its bottom edge and the trigger's
          side, and only its top moves as its content turns. */}
      <div
        ref={pageRef}
        key={
          page.kind === "purpose" || page.kind === "groups"
            ? `${page.kind}-${page.id}`
            : page.kind === "group"
              ? `group-${page.key}`
              : page.kind
        }
        className={turned ? "animate-in motion-fade fade-in-0" : undefined}
      >
        {scopeRail ? (
          <div className="flex">
            {scopeRail}
            <div className="min-w-0 flex-1">{mainPart}</div>
          </div>
        ) : (
          mainPart
        )}
        {page.kind === "scopes" && (
          <>
            {pageHeaderOf(labels.scope)}
            {scopesSubtitle !== undefined && scopesSubtitle !== null && (
              <p
                data-slot="model-picker-scopes-subtitle"
                className="px-3 pt-3 text-2sm text-muted-foreground"
              >
                {scopesSubtitle}
              </p>
            )}
            <ComposerSelectList
              aria-label={labels.scope}
              value={scope ?? null}
              onValueChange={(next) => {
                chooseScope(next)
                back()
              }}
            >
              {scopes.map((item) => (
                <ComposerSelectItem key={item.id} value={item.id}>
                  {item.icon}
                  <span className="min-w-0 truncate">{item.label}</span>
                </ComposerSelectItem>
              ))}
            </ComposerSelectList>
          </>
        )}
        {groupPage}
        {page.kind === "purposes" && (
          <>
            {pageHeaderOf(labels.purposes)}
            <ul
              aria-label={labels.purposes}
              // Its rows inset as the main list's: icons 16px in.
              className="flex flex-col px-2 py-1"
              onKeyDown={moveFocus}
            >
              {purposes.map((item, index) => (
                <li key={item.id}>
                  <button
                    type="button"
                    data-row
                    tabIndex={index === 0 ? 0 : -1}
                    onClick={() => go({ kind: "purpose", id: item.id })}
                    onKeyDown={(event) => {
                      if (event.key === "ArrowRight") {
                        event.preventDefault()
                        go({ kind: "purpose", id: item.id })
                      } else if (event.key === "ArrowLeft") {
                        event.preventDefault()
                        back()
                      }
                    }}
                    // Focus is put on the first row on entering, by a click
                    // too, where focus-visible would not show it.
                    className={cn(composerSelectRow, "focus:bg-muted")}
                  >
                    {item.icon}
                    <span className="min-w-0 truncate">{item.label}</span>
                    <Detail>
                      {item.models.find((model) => model.id === item.value)
                        ?.label ?? labels.purposeNotSet}
                    </Detail>
                    <HugeiconsIcon
                      icon={ArrowRight01Icon}
                      strokeWidth={2}
                      className="text-muted-foreground"
                    />
                  </button>
                </li>
              ))}
            </ul>
            {labels.purposesNote && (
              <p className={sectionNote}>{labels.purposesNote}</p>
            )}
          </>
        )}
        {purpose && (
          <>
            {pageHeaderOf(purpose.label)}
            {purpose.models.length === 0 && (
              <Empty
                data-slot="model-picker-purpose-empty"
                className="gap-3 p-4"
              >
                <EmptyHeader>
                  <EmptyDescription>{labels.purposeEmpty}</EmptyDescription>
                </EmptyHeader>
                {purpose.empty && <EmptyContent>{purpose.empty}</EmptyContent>}
              </Empty>
            )}
            {/* A list of its own: choosing stays on the page. */}
            {purpose.models.length > 0 && (
              <ComposerSelectList
                aria-label={purpose.label}
                value={purpose.value}
                onValueChange={(model) => onPurposeChange?.(purpose.id, model)}
                onKeyDown={(event) => {
                  if (event.key !== "ArrowLeft") return
                  event.preventDefault()
                  back()
                }}
              >
                {purpose.models.map((model) => (
                  <ComposerSelectItem
                    key={model.id}
                    value={model.id}
                    disabled={model.disabled ?? false}
                    detail={model.detail}
                  >
                    <ModelLabel model={model} />
                  </ComposerSelectItem>
                ))}
              </ComposerSelectList>
            )}
            {purpose.settings && purpose.settings.length > 0 && (
              <div
                role="group"
                aria-label={labels.conversation}
                className="border-t p-1"
              >
                <div aria-hidden className={sectionHeading}>
                  {labels.conversation}
                </div>
                {purpose.settings.map((setting) => (
                  <PurposeSetting
                    key={setting.id}
                    setting={setting}
                    onValueChange={(next) =>
                      onPurposeSettingChange?.(purpose.id, setting.id, next)
                    }
                  />
                ))}
              </div>
            )}
            {purpose.note && <p className={sectionNote}>{purpose.note}</p>}
          </>
        )}
      </div>
    </>
  )

  // A ComposerSelect: on a phone, a sheet from the bottom with the same
  // pages and horizontal group tabs.
  return (
    <ComposerSelect page open={open} onOpenChange={onPopupOpenChange}>
      <ComposerSelectTrigger
        data-slot="model-picker"
        data-unavailable={unavailable ? "" : undefined}
        aria-label={labels.trigger(shown)}
        // Its row in a one-line composer's sheet: the model's or group's
        // mark, else a chip.
        rowIcon={
          chosen?.icon ??
          groupIcon ?? <HugeiconsIcon icon={AiChipIcon} strokeWidth={2} />
        }
        // Its name and the key that opens it, the app's.
        {...(shortcut
          ? {
              tooltip: (
                <>
                  {labels.title}
                  <Kbd>{shortcut}</Kbd>
                </>
              ),
            }
          : {})}
        field={field}
        className={className}
      >
        {triggerLead && (triggerLead.icon || triggerLead.label) && (
          // Never cut short: what is after it is.
          <span
            data-slot="model-picker-trigger-lead"
            className="flex shrink-0 items-center gap-1 whitespace-nowrap"
          >
            {triggerLead.icon}
            {triggerLead.label}
          </span>
        )}
        {triggerLead?.label && (
          // Set apart by a dot in grey, as the effort is; the spaces
          // keep the words apart in the button's text.
          <>
            {" "}
            <span className="shrink-0 text-subtle-foreground group-hover/button:text-muted-foreground group-aria-expanded/button:text-muted-foreground">
              ·
            </span>{" "}
          </>
        )}
        {unsetChosen ? (
          <ComposerSelectValue>{unset.label}</ComposerSelectValue>
        ) : unavailable ? (
          <>
            <HugeiconsIcon icon={Alert02Icon} strokeWidth={2} />
            <ComposerSelectValue>
              {valueProp === null ? labels.unavailable : goneName}
            </ComposerSelectValue>
          </>
        ) : (
          <>
            {selectedIcon}
            {selectedGroup ? <GroupBefore group={selectedGroup} /> : null}
            {selectedModelIcon !== undefined && selectedModelIcon !== null && (
              <span
                aria-hidden="true"
                data-slot="model-picker-model-icon"
                className="flex shrink-0 items-center"
              >
                {selectedModelIcon}
              </span>
            )}
            <ComposerSelectValue>
              {chosen?.label ?? valueLabel ?? valueProp}
            </ComposerSelectValue>
            {chosen?.badge && (
              // Its route: another key, another provider. The space
              // keeps it a word of its own in the button's text.
              <>
                {" "}
                <span className={modelBadge}>{chosen.badge}</span>
              </>
            )}
            {currentEffort && showEffort && (
              // In grey, a space either side of the dot (the button's gap
              // less 2px before it); gone where the toolbar folds.
              <span className="-ms-0.5 shrink-0 text-subtle-foreground group-hover/button:text-muted-foreground group-aria-expanded/button:text-muted-foreground group-data-folded/composer-toolbar:hidden @max-sm/composer-toolbar:hidden">
                · {currentEffort.label}
              </span>
            )}
          </>
        )}
        {triggerEnd !== undefined && triggerEnd !== null && (
          <span
            data-slot="model-picker-trigger-end"
            className="flex shrink-0 items-center"
          >
            {triggerEnd}
          </span>
        )}
      </ComposerSelectTrigger>
      <ComposerSelectContent
        title={labels.title}
        doneLabel={labels.done}
        backLabel={labels.back}
        {...(touchHeader ? { pageHeader: touchHeader } : {})}
        // Every page as wide: one popup whose content turns. One list as
        // wide as one group's. The sheet is the screen's width.
        // With scopes, their rail's 48px more.
        className={
          scopes.length > 0
            ? mainSingle
              ? "w-96"
              : "w-132"
            : (mainSingle || mainFlat) && !widePages
              ? "w-84"
              : "w-120"
        }
        // Not on a phone, where the keyboard would cover the list; and
        // not where the main page has no list or search to focus.
        {...(mobile || (mainGroups.length === 0 && !loading && !scoped)
          ? {}
          : { initialFocus: mainFlat ? list : search })}
      >
        {body}
      </ComposerSelectContent>
    </ComposerSelect>
  )
}

/** What a box is laid out in: its parent, past those with no box. */
function layoutParent(element: Element) {
  let parent = element.parentElement
  while (parent && getComputedStyle(parent).display === "contents")
    parent = parent.parentElement
  return parent
}

/**
 * The chosen model's group before its name, in grey (`showGroup`):
 * dropped whole, not cut short, where it does not fit, before the name
 * is; back once what the trigger is in is as wide as it needed.
 */
function GroupBefore({ group }: { group: string }) {
  const marker = React.useRef<HTMLSpanElement>(null)
  const shown = React.useRef<HTMLSpanElement>(null)
  // Dropped: how wide what the trigger is in must be to show it again.
  const [dropped, setDropped] = React.useState<number | null>(null)
  React.useLayoutEffect(() => {
    const trigger = marker.current?.closest("[data-slot=model-picker]")
    const room = trigger && layoutParent(trigger)
    if (!room || typeof ResizeObserver === "undefined") return
    const check = () => {
      const element = shown.current
      if (dropped === null) {
        const lacks = element ? element.scrollWidth - element.clientWidth : 0
        if (lacks > 1) setDropped(room.clientWidth + lacks)
      } else if (room.clientWidth >= dropped) setDropped(null)
    }
    check()
    const sizes = new ResizeObserver(check)
    sizes.observe(room)
    if (shown.current) sizes.observe(shown.current)
    return () => sizes.disconnect()
  }, [dropped, group])
  return (
    <>
      <span ref={marker} hidden />
      {dropped === null && (
        <span
          ref={shown}
          data-slot="model-picker-group"
          className="min-w-0 shrink-[1000] truncate text-subtle-foreground"
        >
          {`${group} · `}
        </span>
      )}
    </>
  )
}

/**
 * A setting of a purpose's model, as a row: its name, its value at the
 * end and a chevron; its options open over it.
 */
function PurposeSetting({
  setting,
  onValueChange,
}: {
  setting: ModelSetting
  onValueChange: (value: string) => void
}) {
  const id = React.useId()
  return (
    <Select
      items={setting.options}
      value={setting.value}
      onValueChange={(next) => {
        if (typeof next === "string") onValueChange(next)
      }}
    >
      <SelectPrimitive.Trigger
        data-slot="model-picker-setting"
        aria-labelledby={id}
        className={cn(composerSelectRow, "data-popup-open:bg-muted")}
      >
        <span id={id} className="min-w-0 flex-1 truncate">
          {setting.label}
        </span>
        <SelectValue className="flex-none text-xs text-foreground tabular-nums" />
        <SelectPrimitive.Icon className="grid size-4 shrink-0 place-items-center text-muted-foreground">
          <HugeiconsIcon
            icon={ArrowDown01Icon}
            strokeWidth={2}
            className="size-3"
          />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>
      <SelectContent>
        {setting.options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
            {option.hint && (
              <span className="text-muted-foreground">{option.hint}</span>
            )}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

export {
  EffortSlider,
  ModelPicker,
  type ModelEffort,
  type ModelGroup,
  type ModelOption,
  type ModelPickerLabels,
  type ModelCustomPlace,
  type ModelPickerPage,
  type ModelPlace,
  type ModelPurpose,
  type ModelScope,
  type ModelSetting,
  type ModelUnset,
}

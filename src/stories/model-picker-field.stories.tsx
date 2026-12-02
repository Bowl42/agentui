import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, fn, screen, userEvent, waitFor, within } from "storybook/test"

import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ModelPicker, type ModelGroup } from "@/components/model-picker"
import { touchFirst } from "@/stories/touch"

const manyGroups: ModelGroup[] = [
  {
    id: "anthropic",
    label: "Anthropic",
    models: [
      {
        id: "opus-5.5",
        label: "Opus 5.5",
        detail: "200k · $15",
        efforts: [
          { value: "low", label: "Low" },
          { value: "medium", label: "Medium" },
          { value: "high", label: "High" },
        ],
        defaultEffort: "medium",
      },
      { id: "sonnet-5.5", label: "Sonnet 5.5", detail: "1M · $3" },
      { id: "haiku-5.5", label: "Haiku 5.5", detail: "200k · $1" },
      { id: "sonnet-5", label: "Sonnet 5", detail: "200k · $3" },
    ],
  },
  {
    id: "openai",
    label: "OpenAI",
    models: [
      { id: "gpt-6", label: "gpt-6", detail: "400k · $10" },
      { id: "gpt-6-mini", label: "gpt-6-mini", detail: "400k · $1" },
      { id: "gpt-6-nano", label: "gpt-6-nano", detail: "400k · $0.2" },
      { id: "o5", label: "o5", detail: "200k · $8" },
    ],
  },
  {
    id: "local",
    label: "linux-box",
    models: [
      { id: "glm-5", label: "glm-5", detail: "200k" },
      { id: "kimi-k3", label: "kimi-k3", detail: "256k" },
      { id: "qwen-4-coder", label: "qwen-4-coder", detail: "256k" },
    ],
  },
]

const fewGroups: ModelGroup[] = [
  manyGroups[0]!,
  { ...manyGroups[1]!, models: manyGroups[1]!.models.slice(0, 2) },
]

const oneGroup: ModelGroup[] = [
  { ...manyGroups[0]!, models: manyGroups[0]!.models.slice(0, 3) },
]

const languages = [
  { value: "auto", label: "Auto" },
  { value: "en", label: "English" },
  { value: "fr", label: "French" },
]

/**
 * A settings form: the default model as a field among fields, "Auto"
 * (none, following the project's) at the top of its list.
 */
function SettingsForm({
  groups,
  initial = null,
  searchFrom,
  effortHere = false,
  onValueChange,
  onUnset,
}: {
  groups: ModelGroup[]
  initial?: string | null
  searchFrom?: number
  /** The effort chosen in the picker (`onEffortChange`), not beside it. */
  effortHere?: boolean
  onValueChange: (id: string) => void
  onUnset: () => void
}) {
  const [value, setValue] = React.useState<string | null>(initial)
  return (
    <form className="w-80" onSubmit={(event) => event.preventDefault()}>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="settings-language">Reply language</FieldLabel>
          <Select items={languages} defaultValue="auto">
            <SelectTrigger id="settings-language" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {languages.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>
        <Field>
          <FieldLabel>Default model</FieldLabel>
          <ModelPicker
            field
            className="w-full"
            groups={groups}
            value={value}
            onValueChange={(id) => {
              setValue(id)
              onValueChange(id)
            }}
            unset={{
              label: "Auto",
              detail: "Opus 5.5",
              onSelect: () => {
                setValue(null)
                onUnset()
              },
            }}
            {...(searchFrom === undefined ? {} : { searchFrom })}
            effort="high"
            {...(effortHere ? { onEffortChange: () => {} } : {})}
            labels={{ trigger: (shown) => `Default model: ${shown}` }}
          />
        </Field>
      </FieldGroup>
    </form>
  )
}

const meta = {
  title: "Components/Model Picker/In a Form",
  component: SettingsForm,
  args: { groups: manyGroups, onValueChange: fn(), onUnset: fn() },
} satisfies Meta<typeof SettingsForm>

export default meta
type Story = StoryObj<typeof meta>

const pickerOf = (canvas: { getByRole: typeof screen.getByRole }) =>
  canvas.getByRole("button", { name: /^Default model:/ })

/**
 * A field's trigger, as the `Select`'s beside it: as tall, outlined
 * alike, its corners and chevron the same; "Auto" while none is set.
 * Its "Auto" a row over the rail and the list, not a group of them.
 */
export const Default: Story = {
  play: async ({ canvas, args }) => {
    const picker = pickerOf(canvas)
    const select = canvas.getByRole("combobox", { name: "Reply language" })
    await expect(picker).toHaveTextContent("Auto")
    const a = getComputedStyle(picker)
    const b = getComputedStyle(select)
    await expect(a.height).toBe(b.height)
    await expect(a.borderTopWidth).toBe(b.borderTopWidth)
    await expect(a.borderTopColor).toBe(b.borderTopColor)
    await expect(a.borderRadius).toBe(b.borderRadius)
    await expect(a.fontSize).toBe(b.fontSize)
    await expect(a.fontWeight).toBe(b.fontWeight)
    await expect(a.color).toBe(b.color)
    await expect(picker.getBoundingClientRect().width).toBe(
      select.getBoundingClientRect().width
    )
    await userEvent.click(picker)
    const auto = await screen.findByRole("button", { name: /^Auto/ })
    await expect(auto).toHaveAttribute("aria-pressed", "true")
    const rail = screen.getByRole("tablist", { name: "Model groups" })
    await expect(within(rail).queryByRole("tab", { name: /Auto/ })).toBeNull()
    await expect(auto.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      rail.getBoundingClientRect().top
    )
    await userEvent.click(screen.getByRole("option", { name: /^Sonnet 5\.5/ }))
    await expect(args.onValueChange).toHaveBeenCalledWith("sonnet-5.5")
    await waitFor(() => expect(picker).toHaveTextContent("Sonnet 5.5"))
    await userEvent.click(picker)
    const again = await screen.findByRole("button", { name: /^Auto/ })
    await expect(again).toHaveAttribute("aria-pressed", "false")
    await userEvent.click(again)
    await expect(args.onUnset).toHaveBeenCalledOnce()
    await waitFor(() => expect(picker).toHaveTextContent("Auto"))
  },
}

/**
 * Few models, one list: "Auto" its first row, highlighted as it opens
 * while chosen; the arrows go on into the models.
 */
export const FewModels: Story = {
  args: { groups: fewGroups },
  play: async ({ canvas, args }) => {
    await userEvent.click(pickerOf(canvas))
    const list = await screen.findByRole("listbox")
    const options = within(list).getAllByRole("option")
    await expect(options[0]).toHaveTextContent(/^Auto/)
    await expect(options[0]).toHaveAttribute("data-checked", "true")
    await waitFor(() =>
      expect(options[0]).toHaveAttribute("aria-selected", "true")
    )
    await userEvent.keyboard("{ArrowDown}{Enter}")
    await expect(args.onValueChange).toHaveBeenCalledWith("opus-5.5")
  },
}

/** One group with a search: "Auto" over it, and found by its name. */
export const OneGroupSearch: Story = {
  args: { groups: oneGroup, searchFrom: 0, initial: "haiku-5.5" },
  play: async ({ canvas, args }) => {
    const picker = pickerOf(canvas)
    await expect(picker).toHaveTextContent("Haiku 5.5")
    await userEvent.click(picker)
    const list = await screen.findByRole("listbox")
    const options = within(list).getAllByRole("option")
    await expect(options[0]).toHaveTextContent(/^Auto/)
    await expect(options[0]).toHaveAttribute("data-checked", "false")
    await userEvent.keyboard("aut")
    await waitFor(() =>
      expect(within(list).getAllByRole("option")).toHaveLength(1)
    )
    await userEvent.keyboard("{Enter}")
    await expect(args.onUnset).toHaveBeenCalledOnce()
    await waitFor(() => expect(picker).toHaveTextContent("Auto"))
  },
}

/**
 * The effort chosen elsewhere (a `Select` beside it, no
 * `onEffortChange`): a field's trigger says the model alone.
 */
export const EffortElsewhere: Story = {
  args: { initial: "opus-5.5" },
  play: async ({ canvas }) => {
    const picker = pickerOf(canvas)
    await expect(picker).toHaveTextContent(/^Opus 5\.5$/)
    await expect(picker).toHaveAccessibleName("Default model: Opus 5.5")
  },
}

/** The effort chosen in it (`onEffortChange`): said, as in a toolbar. */
export const EffortHere: Story = {
  args: { initial: "opus-5.5", effortHere: true },
  play: async ({ canvas }) => {
    await expect(pickerOf(canvas)).toHaveTextContent("Opus 5.5· High")
  },
}

/** Dark, a field's trigger as the `Select`'s still. */
export const Dark: Story = {
  globals: { theme: "dark" },
  play: async ({ canvas }) => {
    const a = getComputedStyle(pickerOf(canvas))
    const b = getComputedStyle(
      canvas.getByRole("combobox", { name: "Reply language" })
    )
    await expect(a.borderTopColor).toBe(b.borderTopColor)
    // Both clear (written either way: rgba or oklab).
    const clear = (color: string) =>
      /^(transparent|rgba\(0, 0, 0, 0\)|.* \/ 0\))$/.test(color)
    await expect(clear(a.backgroundColor)).toBe(clear(b.backgroundColor))
    await expect(clear(a.backgroundColor)).toBe(true)
  },
}

/** On a touch-first phone: its page, "Auto" over the groups. */
export const Phone: Story = {
  parameters: {
    viewport: {
      options: {
        phone: {
          name: "Phone",
          styles: { width: "390px", height: "844px" },
          type: "mobile",
        },
      },
    },
  },
  globals: { viewport: { value: "phone", isRotated: false } },
  beforeEach: () => touchFirst(),
  play: async ({ canvas }) => {
    await userEvent.click(pickerOf(canvas))
    const auto = await screen.findByRole("button", { name: /^Auto/ })
    const groups = document.querySelector<HTMLElement>(
      "[data-slot=model-picker-groups]"
    )!
    await expect(auto.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      groups.getBoundingClientRect().top
    )
  },
}

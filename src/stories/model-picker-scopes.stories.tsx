import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  CloudIcon,
  ComputerIcon,
  Key01Icon,
  LaptopIcon,
  PencilEdit01Icon,
  Robot01Icon,
  Search01Icon,
  ServerStack01Icon,
  UserIcon,
} from "@hugeicons/core-free-icons"
import { expect, fn, screen, userEvent, waitFor, within } from "storybook/test"

import {
  Composer,
  ComposerEditor,
  ComposerToolbar,
} from "@/components/composer"
import {
  ModelPicker,
  type ModelGroup,
  type ModelPlace,
  type ModelScope,
} from "@/components/model-picker"
import { UsageMeterList } from "@/components/usage-meter"
import { quiet } from "@/stories/wait"
import { touchFirst } from "@/stories/touch"

const icon = (svg: typeof CloudIcon) => (
  <HugeiconsIcon icon={svg} strokeWidth={2} />
)

const efforts = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
]

const scopes: ModelScope[] = [
  { id: "agent", label: "Agent", icon: icon(Robot01Icon) },
  { id: "reviewer", label: "Reviewer", icon: icon(Search01Icon) },
  { id: "writer", label: "Writer", icon: icon(PencilEdit01Icon) },
]

const places = (laptopLoading = false): ModelPlace[] => [
  { id: "cloud", label: "Cloud", icon: icon(CloudIcon) },
  { id: "linux-box", label: "linux-box", icon: icon(ComputerIcon), dot: true },
  {
    id: "laptop",
    label: "Laptop",
    icon: icon(LaptopIcon),
    ...(laptopLoading ? { loading: true } : {}),
  },
]

/** A plan's windows, each its own reset, over its models. */
const planUsage = (
  <UsageMeterList
    variant="compact"
    meters={[
      {
        label: "5 hours",
        value: 94,
        valueText: "94%",
        detail: "Resets in 2h",
        tone: "warning",
      },
      { label: "Week", value: 40, valueText: "40%", detail: "Resets Monday" },
    ]}
  />
)

const groups: ModelGroup[] = [
  {
    id: "pro",
    label: "Pro plan",
    section: "Subscriptions",
    sectionIcon: icon(UserIcon),
    labelEnd: "94%",
    subtitle: "Signed in as sam@example.com",
    header: planUsage,
    scope: "agent",
    place: "cloud",
    models: [
      {
        id: "opus-5.5",
        label: "Opus 5.5",
        detail: "200k",
        efforts,
        defaultEffort: "medium",
      },
      { id: "sonnet-5.5", label: "Sonnet 5.5", detail: "1M", efforts },
    ],
  },
  {
    id: "team",
    label: "Team plan",
    section: "Subscriptions",
    scope: "agent",
    place: "cloud",
    models: [{ id: "team-sonnet", label: "Sonnet 5.5 (team)", efforts }],
  },
  {
    id: "acme-key",
    label: "Acme key",
    section: "API keys",
    sectionIcon: icon(Key01Icon),
    scope: "agent",
    place: "cloud",
    models: [
      { id: "gpt-6", label: "gpt-6", detail: "400k" },
      { id: "o5", label: "o5", detail: "200k" },
    ],
  },
  {
    id: "ollama",
    label: "Ollama",
    section: "Local",
    sectionIcon: icon(ServerStack01Icon),
    scope: "agent",
    place: "linux-box",
    models: [
      { id: "glm-5", label: "glm-5", detail: "200k" },
      { id: "qwen-4-coder", label: "qwen-4-coder", detail: "256k" },
    ],
  },
  {
    id: "review-plan",
    label: "Pro plan",
    section: "Subscriptions",
    scope: "reviewer",
    place: "cloud",
    models: [{ id: "haiku-5.5", label: "Haiku 5.5", detail: "200k" }],
  },
]

// The plan's models, with more of them: taller than its pane.
const withMore = (groups: ModelGroup[]): ModelGroup[] =>
  groups.map((group) =>
    group.id === "pro"
      ? {
          ...group,
          models: [
            ...group.models,
            ...["4.5", "4", "3.7", "3.5"].map((version) => ({
              id: `sonnet-${version}`,
              label: `Sonnet ${version}`,
              efforts,
            })),
          ],
        }
      : group
  )

function Scoped({
  laptopLoading = false,
  moreModels = false,
  onValueChange,
  onEffortChange,
  onScopeChange,
  onPlaceChange,
  onSectionOpenChange,
}: {
  laptopLoading?: boolean
  moreModels?: boolean
  onValueChange: (id: string) => void
  onEffortChange: (effort: string) => void
  onScopeChange: (scope: string) => void
  onPlaceChange: (place: string) => void
  onSectionOpenChange: (section: string, open: boolean) => void
}) {
  const [model, setModel] = React.useState<string | null>("opus-5.5")
  const [effort, setEffort] = React.useState<string | null>("high")
  const [scope, setScope] = React.useState("agent")
  const [place, setPlace] = React.useState("cloud")
  const [open, setOpen] = React.useState<Record<string, boolean>>({})
  const lead = scopes.find((item) => item.id === scope)!
  return (
    <div className="flex w-2xl max-w-full flex-col pt-96">
      <Composer oneLine={false}>
        <ComposerEditor aria-label="Message" placeholder="Ask anything" />
        <ComposerToolbar>
          <ModelPicker
            groups={moreModels ? withMore(groups) : groups}
            scopes={scopes}
            scope={scope}
            onScopeChange={(next) => {
              onScopeChange(next)
              setScope(next)
            }}
            places={places(laptopLoading)}
            place={place}
            onPlaceChange={(next) => {
              onPlaceChange(next)
              setPlace(next)
            }}
            sectionOpen={open}
            onSectionOpenChange={(section, next) => {
              onSectionOpenChange(section, next)
              setOpen((current) => ({ ...current, [section]: next }))
            }}
            triggerLead={{ icon: lead.icon, label: lead.label }}
            scopesSubtitle={`Installed on ${place}`}
            searchFrom={0}
            value={model}
            onValueChange={(id) => {
              onValueChange(id)
              setModel(id)
            }}
            effort={effort}
            onEffortChange={(next) => {
              onEffortChange(next)
              setEffort(next)
            }}
            customInput
            onCustomModel={() => {}}
          />
        </ComposerToolbar>
      </Composer>
    </div>
  )
}

const meta = {
  title: "Components/Model Picker/Scopes and places",
  component: Scoped,
  parameters: { layout: "padded" },
  args: {
    onValueChange: fn(),
    onEffortChange: fn(),
    onScopeChange: fn(),
    onPlaceChange: fn(),
    onSectionOpenChange: fn(),
  },
} satisfies Meta<typeof Scoped>

export default meta
type Story = StoryObj<typeof meta>

const trigger = (canvas: ReturnType<typeof within>): HTMLElement =>
  canvas.getByRole("button", { name: /^Model: / })

async function openPicker(canvas: ReturnType<typeof within>) {
  await userEvent.click(trigger(canvas))
  const dialog = await screen.findByRole("dialog")
  await quiet(dialog)
  return dialog
}

/**
 * The scopes a rail of icons at its start, named, the chosen one marked;
 * the places a row over the lists, the chosen one on the chosen row's
 * grey, a neutral dot after one; the rail's sections set apart, each
 * heading in the text's colour; the group's usage over its models, the
 * field for an id and the thinking last in its pane. The trigger starts
 * with who answers, never cut short, said in its name.
 */
export const Default: Story = {
  play: async ({ canvas }) => {
    const button = trigger(canvas)
    await expect(button).toHaveAccessibleName("Model: Agent · Opus 5.5 · High")
    const lead = button.querySelector<HTMLElement>(
      "[data-slot=model-picker-trigger-lead]"
    )!
    await expect(lead).toHaveTextContent("Agent")
    // Set apart from the model's name by a dot, as the effort is.
    await expect(button).toHaveTextContent(/Agent · Opus 5\.5/)
    await expect(getComputedStyle(lead).flexShrink).toBe("0")
    const dialog = await openPicker(canvas)
    await expect(Math.round(dialog.getBoundingClientRect().width)).toBe(528)
    const rail = screen.getByRole("tablist", { name: "Scope" })
    const tabs = within(rail).getAllByRole("tab")
    await expect(tabs.map((tab) => tab.getAttribute("aria-label"))).toEqual([
      "Agent",
      "Reviewer",
      "Writer",
    ])
    await expect(tabs[0]).toHaveAttribute("aria-selected", "true")
    // At the popup's start, as tall as the page beside it.
    const scopesBox = rail.parentElement!.getBoundingClientRect()
    await expect(
      Math.round(scopesBox.left - dialog.getBoundingClientRect().left)
    ).toBeLessThanOrEqual(1)
    const row = screen.getByRole("group", { name: "Places" })
    const cloud = within(row).getByRole("button", { name: "Cloud" })
    await expect(cloud).toHaveAttribute("aria-pressed", "true")
    await expect(
      within(row)
        .getByRole("button", { name: "linux-box" })
        .querySelector("[data-slot=model-picker-place-dot]")
    ).not.toBeNull()
    // Over the lists.
    const groupsRail = screen.getByRole("group", { name: "Model groups" })
    await expect(row.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      groupsRail.getBoundingClientRect().top + 1
    )
    // The sections: a rule between them, their names in the text's colour.
    const sections = [
      ...groupsRail.querySelectorAll<HTMLElement>(
        "[data-slot=model-picker-section]"
      ),
    ]
    await expect(sections.map((section) => section.textContent)).toEqual([
      "Subscriptions",
      "API keys",
    ])
    await expect(
      getComputedStyle(sections[1]!.parentElement!).borderTopWidth
    ).toBe("1px")
    await expect(getComputedStyle(sections[0]!).color).toBe(
      getComputedStyle(dialog).color
    )
    // The pane: the usage over the models, then the field, the thinking.
    const pane = screen.getByRole("tabpanel")
    await expect(within(pane).getByText("Resets in 2h")).toBeVisible()
    const foot = pane.querySelector<HTMLElement>(
      "[data-slot=model-picker-pane-foot]"
    )!
    await expect(
      [...foot.children].map(
        (child) =>
          child.getAttribute("data-slot") ??
          child.firstElementChild?.getAttribute("data-slot")
      )
    ).toEqual(["model-picker-custom-input", "effort-slider"])
    await expect(
      dialog.querySelector(
        "[data-slot=model-picker-more-rows] [data-slot=effort-slider]"
      )
    ).toBeNull()
    await expect(
      Math.abs(
        pane.getBoundingClientRect().bottom -
          foot.getBoundingClientRect().bottom
      )
    ).toBeLessThanOrEqual(1)
  },
}

/**
 * Another scope by its icon or the arrows, another place by its button:
 * each said at once, the picker open on its groups.
 */
export const ScopeAndPlace: Story = {
  play: async ({ canvas, args }) => {
    await openPicker(canvas)
    const rail = screen.getByRole("tablist", { name: "Scope" })
    await userEvent.click(within(rail).getByRole("tab", { name: "Reviewer" }))
    await expect(args.onScopeChange).toHaveBeenLastCalledWith("reviewer")
    await waitFor(() =>
      expect(
        within(rail).getByRole("tab", { name: "Reviewer" })
      ).toHaveAttribute("aria-selected", "true")
    )
    await expect(screen.getByRole("dialog")).toBeVisible()
    await waitFor(() =>
      expect(screen.getByRole("option", { name: /Haiku 5\.5/ })).toBeVisible()
    )
    await userEvent.keyboard("{ArrowUp}")
    await expect(args.onScopeChange).toHaveBeenLastCalledWith("agent")
    await waitFor(() =>
      expect(within(rail).getByRole("tab", { name: "Agent" })).toHaveFocus()
    )
    const row = screen.getByRole("group", { name: "Places" })
    await userEvent.click(
      within(row).getByRole("button", { name: "linux-box" })
    )
    await expect(args.onPlaceChange).toHaveBeenLastCalledWith("linux-box")
    await waitFor(() =>
      expect(screen.getByRole("option", { name: /glm-5/ })).toBeVisible()
    )
    await expect(screen.queryByRole("option", { name: /Opus 5\.5/ })).toBeNull()
    await expect(args.onValueChange).not.toHaveBeenCalled()
  },
}

/**
 * A section folds by its heading, the app keeping which: one row, its
 * name and how many groups, that opens it again.
 */
export const FoldSection: Story = {
  play: async ({ canvas, args }) => {
    await openPicker(canvas)
    const heading = screen.getByRole("button", { name: /^Subscriptions/ })
    await expect(heading).toHaveAttribute("aria-expanded", "true")
    await userEvent.click(heading)
    await expect(args.onSectionOpenChange).toHaveBeenLastCalledWith(
      "Subscriptions",
      false
    )
    await waitFor(() =>
      expect(heading).toHaveAttribute("aria-expanded", "false")
    )
    await expect(heading).toHaveAccessibleName("Subscriptions 2 groups")
    await expect(
      screen.queryByRole("tablist", { name: "Subscriptions" })
    ).toBeNull()
    // Another group shown in its place.
    await expect(
      within(screen.getByRole("tablist", { name: "API keys" })).getByRole(
        "tab",
        { name: "API keys · Acme key" }
      )
    ).toHaveAttribute("aria-selected", "true")
    await userEvent.click(heading)
    await expect(args.onSectionOpenChange).toHaveBeenLastCalledWith(
      "Subscriptions",
      true
    )
    await waitFor(() =>
      expect(
        screen.getByRole("tablist", { name: "Subscriptions" })
      ).toBeVisible()
    )
  },
}

/**
 * A search finds the models of every place and scope, each under where it
 * is: chosen, its place is chosen with it.
 */
export const SearchEverywhere: Story = {
  play: async ({ canvas, args }) => {
    await openPicker(canvas)
    await userEvent.keyboard("glm")
    const option = await screen.findByRole("option", { name: /glm-5/ })
    const group = option.closest("[cmdk-group]")!
    await expect(group.querySelector("[cmdk-group-heading]")).toHaveTextContent(
      "linux-box · Local · Ollama"
    )
    await userEvent.keyboard("{Enter}")
    await expect(args.onPlaceChange).toHaveBeenLastCalledWith("linux-box")
    await expect(args.onValueChange).toHaveBeenLastCalledWith("glm-5")
    await expect(args.onScopeChange).not.toHaveBeenCalled()
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
  },
}

/** A place whose groups are still coming: the spinner row in their place. */
export const PlaceLoading: Story = {
  args: { laptopLoading: true },
  play: async ({ canvas }) => {
    await openPicker(canvas)
    await userEvent.click(screen.getByRole("button", { name: "Laptop" }))
    const row = await screen.findByText("Refreshing models…")
    await expect(row.closest("[role=status]")).not.toBeNull()
    // No groups of another place meanwhile.
    await expect(screen.queryByRole("option", { name: /Opus 5\.5/ })).toBeNull()
  },
}

/**
 * A group taller than its pane: the pane scrolls, its foot kept at its
 * bottom, and a row moved to with the keys stops above the foot.
 */
export const LongGroup: Story = {
  args: { moreModels: true },
  play: async ({ canvas }) => {
    await openPicker(canvas)
    const pane = screen.getByRole("tabpanel")
    const foot = pane.querySelector<HTMLElement>(
      "[data-slot=model-picker-pane-foot]"
    )!
    await expect(pane.scrollHeight).toBeGreaterThan(pane.clientHeight)
    const options = within(pane).getAllByRole("option")
    await userEvent.keyboard("{End}")
    await waitFor(() =>
      expect(options.at(-1)).toHaveAttribute("aria-selected", "true")
    )
    await waitFor(() =>
      expect(
        options.at(-1)!.getBoundingClientRect().bottom
      ).toBeLessThanOrEqual(foot.getBoundingClientRect().top + 1)
    )
  },
}

const phone = {
  viewport: {
    options: {
      phone: {
        name: "Phone",
        styles: { width: "390px", height: "844px" },
        type: "mobile",
      },
    },
  },
}

/**
 * On a touch-first phone: a page, Cancel, its title and Done; the scope a
 * row, the search, the places as pills, then each section's groups in a
 * card, the group holding the chosen model saying it. A group opens its
 * own page: the app's line, its usage as a card, its models, the field
 * for an id, the thinking as steps to tap. Nothing is said till Done.
 */
export const Touch: Story = {
  parameters: phone,
  globals: { viewport: { value: "phone", isRotated: false } },
  beforeEach: () => touchFirst(),
  play: async ({ canvas, args }) => {
    await userEvent.click(trigger(canvas))
    const page = await screen.findByRole("dialog", { name: "Model" })
    const nav = page.querySelector<HTMLElement>("[data-slot=model-picker-nav]")!
    // Once it has come in.
    await waitFor(() =>
      expect(within(nav).getByRole("button", { name: "Cancel" })).toBeVisible()
    )
    await expect(
      within(nav).getByRole("button", { name: "Done" })
    ).toBeVisible()
    const scopeRow = within(page).getByRole("button", { name: /^Scope/ })
    await expect(scopeRow).toHaveTextContent("ScopeAgent")
    const search = within(page).getByRole("combobox", { name: "Search models" })
    const pills = within(page).getByRole("group", { name: "Places" })
    await expect(scopeRow.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      search.getBoundingClientRect().top
    )
    await expect(search.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      pills.getBoundingClientRect().top + 1
    )
    const pro = within(page).getByRole("button", { name: /^Pro plan/ })
    await expect(
      pro.querySelector("[data-slot=model-picker-group-row-end]")
    ).toHaveTextContent("94%·Opus 5.5")
    await expect(pro.getBoundingClientRect().height).toBeGreaterThanOrEqual(44)
    await userEvent.click(pro)
    await waitFor(() =>
      expect(within(nav).getByRole("heading")).toHaveTextContent("Pro plan")
    )
    await expect(
      within(nav).getByRole("button", { name: "Back" })
    ).toBeVisible()
    // Once the page has turned in.
    await waitFor(() =>
      expect(
        within(page).getByText("Signed in as sam@example.com")
      ).toBeVisible()
    )
    await expect(within(page).getByText("Resets in 2h")).toBeVisible()
    await userEvent.click(
      within(page).getByRole("option", { name: /Sonnet 5\.5/ })
    )
    await expect(args.onValueChange).not.toHaveBeenCalled()
    await expect(
      within(page).getByRole("option", { name: /Sonnet 5\.5/ })
    ).toHaveAttribute("data-checked", "true")
    const steps = within(page).getByRole("radiogroup", { name: "Thinking" })
    await expect(within(steps).getAllByRole("radio")).toHaveLength(3)
    await userEvent.click(within(steps).getByRole("radio", { name: "Low" }))
    await expect(
      within(steps).getByRole("radio", { name: "Low" })
    ).toBeChecked()
    await expect(args.onEffortChange).not.toHaveBeenCalled()
    await userEvent.click(within(nav).getByRole("button", { name: "Done" }))
    await expect(args.onValueChange).toHaveBeenCalledWith("sonnet-5.5")
    await expect(args.onEffortChange).toHaveBeenCalledWith("low")
    await expect(args.onPlaceChange).not.toHaveBeenCalled()
    await waitFor(() =>
      expect(screen.queryByRole("dialog", { name: "Model" })).toBeNull()
    )
    await expect(trigger(canvas)).toHaveAccessibleName(
      "Model: Agent · Sonnet 5.5 · Low"
    )
  },
}

/** Cancel drops what was changed: no scope, place or model said. */
export const TouchCancel: Story = {
  parameters: phone,
  globals: { viewport: { value: "phone", isRotated: false } },
  beforeEach: () => touchFirst(),
  play: async ({ canvas, args }) => {
    await userEvent.click(trigger(canvas))
    const page = await screen.findByRole("dialog", { name: "Model" })
    await userEvent.click(
      within(page).getByRole("button", { name: "linux-box" })
    )
    await expect(
      within(page).getByRole("button", { name: "linux-box" })
    ).toHaveAttribute("aria-pressed", "true")
    // Its one group's models, on the page itself.
    await userEvent.click(
      await within(page).findByRole("option", { name: /glm-5/ })
    )
    await expect(
      within(page).getByRole("option", { name: /glm-5/ })
    ).toHaveAttribute("data-checked", "true")
    await userEvent.click(
      await within(page).findByRole("button", { name: "Cancel" })
    )
    await waitFor(() =>
      expect(screen.queryByRole("dialog", { name: "Model" })).toBeNull()
    )
    await expect(args.onPlaceChange).not.toHaveBeenCalled()
    await expect(args.onValueChange).not.toHaveBeenCalled()
    await expect(trigger(canvas)).toHaveAccessibleName(
      "Model: Agent · Opus 5.5 · High"
    )
  },
}

/**
 * The scope's row opens a list of them, the chosen one ticked; one
 * chosen, back on the main page with its groups; Done says it.
 */
export const TouchScope: Story = {
  parameters: phone,
  globals: { viewport: { value: "phone", isRotated: false } },
  beforeEach: () => touchFirst(),
  play: async ({ canvas, args }) => {
    await userEvent.click(trigger(canvas))
    const page = await screen.findByRole("dialog", { name: "Model" })
    await userEvent.click(within(page).getByRole("button", { name: /^Scope/ }))
    const list = await within(page).findByRole("listbox", { name: "Scope" })
    // The app's line under the heading.
    await waitFor(() =>
      expect(within(page).getByText("Installed on cloud")).toBeVisible()
    )
    await expect(
      within(list).getByRole("option", { name: "Agent" })
    ).toHaveAttribute("aria-selected", "true")
    await userEvent.click(
      within(list).getByRole("option", { name: "Reviewer" })
    )
    const scopeRow = await within(page).findByRole("button", { name: /^Scope/ })
    await expect(scopeRow).toHaveTextContent("ScopeReviewer")
    await expect(
      within(page).queryByRole("button", { name: /^Team plan/ })
    ).toBeNull()
    await expect(args.onScopeChange).not.toHaveBeenCalled()
    await userEvent.click(within(page).getByRole("button", { name: "Done" }))
    await expect(args.onScopeChange).toHaveBeenCalledWith("reviewer")
  },
}

import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { HugeiconsIcon } from "@hugeicons/react"
import { File01Icon, LaptopIcon } from "@hugeicons/core-free-icons"
import { expect, screen, userEvent, waitFor, within } from "storybook/test"

import {
  Composer,
  ComposerAttachments,
  ComposerEditor,
  ComposerShelf,
  ComposerShelfBar,
  ComposerSuggestions,
  type ComposerAttachment,
  type ComposerStatus,
  type ComposerSuggestion,
  type ComposerValue,
} from "@/components/composer"
import { FullToolbar } from "@/stories/composer-tools"
import { windowOf } from "@/stories/phone"
import { rendered } from "@/stories/wait"

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

// The composer on one line, as on a phone: add, the text and, at its
// end, the mic, send or stop; the toolbar's tools in the add button's
// sheet, a row each. One composition for both: the same toolbar as the
// wide composer's.

const files: ComposerSuggestion[] = [
  {
    id: "vite.config.ts",
    label: "vite.config.ts",
    detail: "./",
    icon: <HugeiconsIcon icon={File01Icon} strokeWidth={2} />,
  },
  {
    id: "theme.css",
    label: "theme.css",
    detail: "src/styles/",
    icon: <HugeiconsIcon icon={File01Icon} strokeWidth={2} />,
  },
]

const notes: ComposerAttachment = {
  type: "attachment",
  id: "notes",
  name: "release-notes.md",
  mediaType: "text/markdown",
}

function Demo({
  initial = [],
  status: initialStatus = "ready",
  options = true,
  row = false,
  shelf = false,
  editing = false,
  oneLine,
}: {
  initial?: ComposerValue
  status?: ComposerStatus
  /** The options sheet's rows stand for permissions and usage. */
  options?: boolean
  /** Files in a row over the text. */
  row?: boolean
  /** A shelf over it. */
  shelf?: boolean
  /** A sent message being edited. */
  editing?: boolean
  oneLine?: boolean
}) {
  const [value, setValue] = React.useState(initial)
  const [status, setStatus] = React.useState(initialStatus)
  const [sent, setSent] = React.useState<string[]>([])
  const [query, setQuery] = React.useState<string | null>(null)
  return (
    <div className="flex h-dvh w-full flex-col justify-end p-3">
      <ol aria-label="Sent" className="mb-3 flex flex-col gap-1 text-sm">
        {sent.map((text, index) => (
          <li key={index}>{text}</li>
        ))}
      </ol>
      {shelf ? (
        <ComposerShelf>
          <ComposerShelfBar
            icon={<HugeiconsIcon icon={LaptopIcon} aria-hidden />}
          >
            Working in a sandbox
          </ComposerShelfBar>
        </ComposerShelf>
      ) : null}
      <Composer
        value={value}
        onValueChange={setValue}
        status={status}
        onStop={() => setStatus("ready")}
        onAddFiles={() => []}
        editing={editing}
        onCancelEdit={() => {}}
        {...(oneLine !== undefined ? { oneLine } : {})}
        onSubmit={(message) => {
          setSent((current) => [
            ...current,
            message.filter((part) => typeof part === "string").join(""),
          ])
          setValue([])
        }}
      >
        <ComposerSuggestions
          trigger="@"
          label="Mentions"
          items={query === null ? [] : files}
          onQueryChange={setQuery}
        />
        {row ? <ComposerAttachments placement="row" /> : null}
        <ComposerEditor aria-label="Message" placeholder="Ask anything" />
        <FullToolbar options={options} pinned />
      </Composer>
    </div>
  )
}

const meta = {
  title: "Components/Composer One Line",
  component: Demo,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof Demo>

export default meta
type Story = StoryObj<typeof meta>

const group = (canvasElement: HTMLElement) =>
  canvasElement.querySelector<HTMLElement>("[data-slot=input-group]")!
const height = (element: Element) =>
  Math.round(element.getBoundingClientRect().height)

/** Empty, one row: add, the text, the mic; the toolbar out of sight. */
async function oneRow({
  canvas,
  canvasElement,
}: {
  canvas: ReturnType<typeof within>
  canvasElement: HTMLElement
}) {
  const box = group(canvasElement)
  // A toolbar's row: 48px on a phone.
  await expect(height(box)).toBe(48)
  const add = canvas.getByRole("button", { name: "Add and settings" })
  const mic = canvas.getByRole("button", { name: "Voice input" })
  const editor = canvas.getByRole("textbox", { name: "Message" })
  await expect(add).toBeVisible()
  await expect(mic).toBeVisible()
  await expect(canvas.queryByRole("button", { name: "Send" })).toBeNull()
  await expect(canvas.queryByRole("button", { name: /^Model/ })).toBeNull()
  // In a row: add, the text, the mic, their middles on one line.
  const middle = (element: Element) => {
    const rect = element.getBoundingClientRect()
    return Math.round(rect.top + rect.height / 2)
  }
  await expect(middle(add)).toBe(middle(box))
  await expect(middle(mic)).toBe(middle(box))
  await expect(add.getBoundingClientRect().right).toBeLessThanOrEqual(
    editor.getBoundingClientRect().left
  )
  await expect(editor.getBoundingClientRect().right).toBeLessThanOrEqual(
    mic.getBoundingClientRect().left
  )
}

export const Phone320: Story = {
  ...windowOf("Phone 320", 320, 640),
  play: oneRow,
}

export const Phone375: Story = {
  ...windowOf("Phone 375", 375, 667),
  play: oneRow,
}

export const Phone390: Story = {
  ...windowOf("Phone 390", 390, 844),
  play: oneRow,
}

export const Phone430: Story = {
  ...windowOf("Phone 430", 430, 932),
  play: oneRow,
}

/** Typed, send takes the mic's place; sent, the mic is back. */
export const Sends: Story = {
  ...windowOf("Phone 390", 390, 844),
  play: async ({ canvas }) => {
    const editor = canvas.getByRole("textbox", { name: "Message" })
    await userEvent.click(editor)
    await userEvent.keyboard("Tag it")
    const send = await canvas.findByRole("button", { name: "Send" })
    await expect(send).toBeVisible()
    await expect(
      canvas.queryByRole("button", { name: "Voice input" })
    ).toBeNull()
    await userEvent.click(send)
    await expect(
      within(canvas.getByRole("list", { name: "Sent" })).getByText("Tag it")
    ).toBeVisible()
    await expect(
      await canvas.findByRole("button", { name: "Voice input" })
    ).toBeVisible()
  },
}

/** While a turn runs: stop at its end, not the mic. */
export const Running: Story = {
  ...windowOf("Phone 390", 390, 844),
  args: { status: "running" },
  play: async ({ canvas }) => {
    const stop = canvas.getByRole("button", { name: "Stop" })
    await expect(stop).toBeVisible()
    await expect(
      canvas.queryByRole("button", { name: "Voice input" })
    ).toBeNull()
    await userEvent.click(stop)
    await expect(
      await canvas.findByRole("button", { name: "Voice input" })
    ).toBeVisible()
  },
}

/** The second row's parts, in sight, in order, and the toolbar. */
function secondRow(canvas: ReturnType<typeof within>) {
  const toolbar = document.querySelector<HTMLElement>(
    "[data-slot=composer-toolbar]"
  )!
  return {
    toolbar,
    add: canvas.getByRole("button", { name: "Add and settings" }),
    model: canvas.getByRole("button", { name: /^Model/ }),
    meter: toolbar.querySelector<HTMLElement>(
      "[data-slot=usage-meter-breakdown]"
    )!,
  }
}

/**
 * The model's name as shown (its provider before it while it fits, else
 * dropped whole), whether the name is cut short, and whether the meter's
 * number shows.
 */
function shown(toolbar: HTMLElement) {
  const trigger = within(toolbar).getByRole("button", { name: /^Model/ })
  const name = trigger.querySelector<HTMLElement>(
    "[data-slot=composer-select-value]"
  )!
  const provider = trigger.querySelector<HTMLElement>(
    "[data-slot=model-picker-group]"
  )
  // Dropped: not there; there, whole.
  const providerShown = !!provider
  const number = toolbar.querySelector<HTMLElement>(
    "[data-slot=usage-meter-value]"
  )!
  return {
    model: `${provider?.textContent ?? ""}${name.textContent}`,
    providerCut: !!provider && provider.scrollWidth > provider.clientWidth + 1,
    provider: providerShown,
    cut: name.scrollWidth > name.clientWidth + 1,
    number: number.checkVisibility(),
  }
}

/**
 * In use (its editor focused, or text in it), two rows: the text, then
 * add at the start, the pinned tools (the model, its provider named;
 * the meter, its number), and at the end the mic while it is empty,
 * send once there is text. The tools not pinned stay in the sheet.
 * Lines added, the text grows, up to eight, then it scrolls. Back on
 * one line only empty and left.
 */
export const TwoRows: Story = {
  ...windowOf("Phone 390", 390, 844),
  play: async (context) => {
    const { canvas, canvasElement } = context
    await oneRow(context)
    const box = group(canvasElement)
    const editor = canvas.getByRole("textbox", { name: "Message" })
    await userEvent.click(editor)
    // The text's row, 40px, as the wide composer's, and the toolbar's 48.
    await waitFor(() => expect(height(box)).toBe(88))
    const { toolbar, add, model, meter } = secondRow(canvas)
    const mic = canvas.getByRole("button", { name: "Voice input" })
    await expect(toolbar.getBoundingClientRect().top).toBeGreaterThanOrEqual(
      Math.floor(editor.getBoundingClientRect().bottom)
    )
    for (const each of [add, model, meter, mic])
      await expect(each).toBeVisible()
    // In order: add, the model, the meter, the mic at the end.
    const lefts = [add, model, meter, mic].map(
      (each) => each.getBoundingClientRect().left
    )
    await expect([...lefts].sort((x, y) => x - y)).toEqual(lefts)
    await expect(
      Math.round(
        box.getBoundingClientRect().right - mic.getBoundingClientRect().right
      )
    ).toBeLessThanOrEqual(12)
    // At 390px, the provider and the model in full, the meter's number too.
    await expect(shown(toolbar)).toEqual({
      model: "Anthropic · Opus 5.5",
      provider: true,
      providerCut: false,
      cut: false,
      number: true,
    })
    // The rest in the sheet.
    await expect(
      canvas.queryByRole("button", { name: /^Permissions/ })
    ).toBeNull()
    await expect(canvas.queryByRole("button", { name: "Send" })).toBeNull()

    await userEvent.keyboard(
      "one{Shift>}{Enter}{/Shift}two{Shift>}{Enter}{/Shift}three"
    )
    await rendered()
    await expect(canvas.getByRole("button", { name: "Send" })).toBeVisible()
    await expect(
      canvas.queryByRole("button", { name: "Voice input" })
    ).toBeNull()
    for (let line = 0; line < 9; line++)
      await userEvent.keyboard("{Shift>}{Enter}{/Shift}more")
    await rendered()
    await expect(editor.scrollHeight).toBeGreaterThan(editor.clientHeight)
    // Text in it, left: still two rows.
    editor.blur()
    await wait(300)
    await expect(height(box)).toBeGreaterThan(88)
    // Cleared, focused: two rows.
    await userEvent.click(editor)
    await userEvent.keyboard("{Control>}a{/Control}{Backspace}")
    await userEvent.keyboard("{Meta>}a{/Meta}{Backspace}")
    await rendered()
    await waitFor(() => expect(height(box)).toBe(88))
    // Empty and left: one line.
    editor.blur()
    await waitFor(() => expect(height(box)).toBe(48))
  },
}

/**
 * A pinned tool tapped while empty: the row stays for it, its picker
 * opens (a page on a touch screen, a sheet or popup else); closed, two
 * rows still. A tap outside it, empty, one line again.
 */
export const TwoRowsPicker: Story = {
  ...windowOf("Phone 390", 390, 844),
  play: async ({ canvas, canvasElement }) => {
    const box = group(canvasElement)
    await userEvent.click(canvas.getByRole("textbox", { name: "Message" }))
    await waitFor(() => expect(height(box)).toBe(88))
    await userEvent.click(canvas.getByRole("button", { name: /^Model/ }))
    const list = await screen.findByRole("listbox", { name: "Model" })
    await waitFor(() => expect(list).toBeVisible())
    await wait(300)
    await expect(height(box)).toBe(88)
    await userEvent.keyboard("{Escape}")
    await waitFor(() =>
      expect(screen.queryByRole("listbox", { name: "Model" })).toBeNull()
    )
    await wait(300)
    await expect(height(box)).toBe(88)
    // A tap outside it, empty: one line.
    await userEvent.click(canvas.getByRole("list", { name: "Sent" }))
    await waitFor(() => expect(height(box)).toBe(48))
  },
}

/**
 * Narrower, the model's provider goes first, whole (not cut short, no
 * fold), then the meter's number, and only then is the model's name cut
 * short. At 360px the name is whole.
 */
export const TwoRowsNarrow: Story = {
  ...windowOf("Phone 360", 360, 740),
  play: async ({ canvas, canvasElement }) => {
    const box = group(canvasElement)
    await userEvent.click(canvas.getByRole("textbox", { name: "Message" }))
    await waitFor(() => expect(height(box)).toBe(88))
    const { toolbar, meter } = secondRow(canvas)
    await wait(300)
    const now = shown(toolbar)
    await expect(now.cut).toBe(false)
    // The provider shown, the number is too.
    await expect(now.provider && !now.number).toBe(false)
    await expect(now.providerCut).toBe(false)
    await expect(meter).toBeVisible()
  },
}

/** At 320px, cut short only once the meter's number is gone. */
export const TwoRows320: Story = {
  ...windowOf("Phone 320", 320, 640),
  tags: ["!autodocs"],
  play: async ({ canvas, canvasElement }) => {
    const box = group(canvasElement)
    await userEvent.click(canvas.getByRole("textbox", { name: "Message" }))
    await waitFor(() => expect(height(box)).toBe(88))
    const { toolbar, meter } = secondRow(canvas)
    await wait(300)
    const now = shown(toolbar)
    await expect(now.cut && now.number).toBe(false)
    await expect(now.provider && !now.number).toBe(false)
    await expect(now.providerCut).toBe(false)
    await expect(meter).toBeVisible()
  },
}

/**
 * The add button's sheet: adding files, then each setting a row, its
 * value; a row opens its picker.
 */
export const Sheet: Story = {
  ...windowOf("Phone 390", 390, 844),
  play: async ({ canvas, step }) => {
    await step("opens the sheet of rows", async () => {
      await userEvent.click(
        canvas.getByRole("button", { name: "Add and settings" })
      )
      const sheet = await screen.findByRole("dialog", {
        name: "Add and settings",
      })
      await waitFor(() => expect(sheet).toBeVisible())
      const rows = within(sheet).getAllByRole("button")
      await expect(rows.map((row) => row.textContent)).toEqual([
        "Upload files",
        "Add photos",
        "Take a screenshot",
        "From the workspace",
        "Mention",
        "Insert a snippet",
        "Use a secret",
        "Run a command",
        expect.stringMatching(/^Model.*Opus 5\.5/),
        "PermissionsAsk first",
        "ThinkingHigh",
        "Context76k of 200k",
      ])
      // Every row's words start past an icon, the model's too.
      const model = within(sheet).getByRole("button", { name: /^Model/ })
      await expect(
        model.querySelector(":scope > :first-child svg")
      ).not.toBeNull()
    })
    await step("a row opens its picker", async () => {
      const sheet = screen.getByRole("dialog", { name: "Add and settings" })
      await userEvent.click(
        within(sheet).getByRole("button", { name: /^Permissions/ })
      )
      const list = await screen.findByRole("listbox", { name: "Permissions" })
      await waitFor(() => expect(list).toBeVisible())
      await waitFor(() =>
        expect(
          screen.queryByRole("dialog", { name: "Add and settings" })
        ).toBeNull()
      )
      await userEvent.click(
        within(list).getByRole("option", { name: /Full access/ })
      )
    })
    await step("its value, chosen", async () => {
      await userEvent.click(
        canvas.getByRole("button", { name: "Add and settings" })
      )
      const sheet = await screen.findByRole("dialog", {
        name: "Add and settings",
      })
      await expect(
        within(sheet).getByRole("button", { name: /^Permissions/ })
      ).toHaveTextContent("PermissionsFull access")
    })
  },
}

/** Without an options sheet, the pickers themselves are its rows. */
export const SheetPickers: Story = {
  ...windowOf("Phone 390", 390, 844),
  args: { options: false },
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Add and settings" })
    )
    const sheet = await screen.findByRole("dialog", {
      name: "Add and settings",
    })
    await waitFor(() => expect(sheet).toBeVisible())
    const rows = within(sheet).getAllByRole("button")
    await expect(rows.at(-2)!.textContent).toBe("PermissionsAsk first")
    await userEvent.click(within(sheet).getByRole("button", { name: /^Model/ }))
    await waitFor(() =>
      expect(screen.getByRole("dialog", { name: /Model/ })).toBeVisible()
    )
  },
}

/** "@" suggests from the one line, over it. */
export const Suggestions: Story = {
  ...windowOf("Phone 390", 390, 844),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("textbox", { name: "Message" }))
    await userEvent.keyboard("@th")
    const list = await screen.findByRole("listbox", { name: "Mentions" })
    await waitFor(() => expect(list).toBeVisible())
    await userEvent.keyboard("{Enter}")
    await expect(
      canvas.getByRole("textbox", { name: "Message" })
    ).toHaveTextContent("vite.config.ts")
  },
}

/** Files in a row over the line; the line as it is under them. */
export const Attachments: Story = {
  ...windowOf("Phone 390", 390, 844),
  args: { row: true, initial: [notes] },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText("release-notes.md")).toBeVisible()
    const editor = canvas.getByRole("textbox", { name: "Message" })
    const row = canvasElement.querySelector("[data-slot=composer-attachments]")!
    await expect(row.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      editor.getBoundingClientRect().top
    )
    // Something to send: the file.
    await expect(canvas.getByRole("button", { name: "Send" })).toBeVisible()
  },
}

/** `oneLine={false}` on a phone: the toolbar's row, as before. */
export const Off: Story = {
  ...windowOf("Phone 390", 390, 844),
  args: { oneLine: false },
  play: async ({ canvas }) => {
    await expect(
      canvas.queryByRole("button", { name: "Add and settings" })
    ).toBeNull()
    await expect(canvas.getByRole("toolbar")).toBeVisible()
    await expect(canvas.getByRole("button", { name: "Send" })).toBeVisible()
  },
}

/** At 768px and wider, the toolbar as ever. */
export const Wide: Story = {
  ...windowOf("Tablet 768", 768, 1024),
  play: async ({ canvas }) => {
    await expect(
      canvas.queryByRole("button", { name: "Add and settings" })
    ).toBeNull()
    await expect(
      canvas.getByRole("button", { name: "Permissions: Ask first" })
    ).toBeVisible()
    await expect(canvas.getByRole("button", { name: "Send" })).toBeVisible()
  },
}

/** `oneLine` in a wide window: one line all the same, desktop sizes. */
export const On: Story = {
  ...windowOf("Desktop", 1024, 768),
  args: { oneLine: true },
  play: async ({ canvasElement, canvas }) => {
    await expect(height(group(canvasElement))).toBe(44)
    await expect(
      canvas.getByRole("button", { name: "Add and settings" })
    ).toBeVisible()
  },
}

/** A shelf over the line, tucked under its top as over the toolbar's. */
export const Shelf: Story = {
  ...windowOf("Phone 390", 390, 844),
  args: { shelf: true },
  play: async ({ canvas, canvasElement }) => {
    await waitFor(() =>
      expect(canvas.getByText("Working in a sandbox")).toBeVisible()
    )
    await expect(height(group(canvasElement))).toBe(48)
  },
}

/** Editing a sent message: its bar over the line, ✓ at its end. */
export const Editing: Story = {
  ...windowOf("Phone 390", 390, 844),
  args: { editing: true, initial: ["Tag it once CI is green"] },
  play: async ({ canvas }) => {
    await waitFor(() =>
      expect(canvas.getByText("Editing your message")).toBeVisible()
    )
    await expect(canvas.getByRole("button", { name: "Save" })).toBeVisible()
    await expect(
      canvas.queryByRole("button", { name: "Voice input" })
    ).toBeNull()
  },
}

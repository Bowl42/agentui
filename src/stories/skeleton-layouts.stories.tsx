import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, waitFor } from "storybook/test"

import { HugeiconsIcon } from "@hugeicons/react"
import { Folder01Icon } from "@hugeicons/core-free-icons"

import {
  ConversationSkeleton,
  FieldSkeleton,
  ItemSkeleton,
  SkeletonLines,
} from "@/components/skeleton-layouts"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item"
import { Switch } from "@/components/ui/switch"
import { UserMessage, UserMessageText } from "@/components/user-message"

const meta = {
  title: "Components/Skeleton Layouts",
  component: ConversationSkeleton,
  decorators: [
    (Story) => (
      <div className="w-188 max-w-full p-4">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ConversationSkeleton>

export default meta
type Story = StoryObj<typeof meta>

/**
 * A conversation not here yet: a message asked and the lines of an
 * answer, in the conversation's sizes; a status for screen readers, seen
 * only past a short wait.
 */
export const Default: Story = {
  play: async ({ canvas, canvasElement }) => {
    const status = canvas.getByRole("status", { name: "Loading conversation" })
    // Past the wait, seen.
    await waitFor(() =>
      expect(Number(getComputedStyle(status).opacity)).toBe(1)
    )
    const lines = canvasElement.querySelectorAll<HTMLElement>(
      "[data-slot=skeleton-lines] > div"
    )
    await expect(lines).toHaveLength(3)
    for (const line of lines)
      await expect(line.getBoundingClientRect().height).toBe(28)
  },
}

/**
 * Its bubble as tall and as rounded as the user's message with one line,
 * at the same end edge.
 */
export const BesideAMessage: Story = {
  render: () => (
    <div className="flex flex-col gap-6">
      <UserMessage>
        <UserMessageText>Make the build faster.</UserMessageText>
      </UserMessage>
      <ConversationSkeleton />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const message = canvasElement.querySelector<HTMLElement>(
      "[data-slot=user-message-text] [data-slot=bubble-content]"
    )!
    const bubble = canvasElement.querySelector<HTMLElement>(
      "[data-slot=conversation-skeleton] > [data-slot=skeleton]"
    )!
    const a = message.getBoundingClientRect()
    const b = bubble.getBoundingClientRect()
    await expect(b.height).toBe(a.height)
    await expect(Math.abs(b.right - a.right)).toBeLessThanOrEqual(1)
    await expect(getComputedStyle(bubble).borderTopLeftRadius).toBe(
      getComputedStyle(message).borderTopLeftRadius
    )
  },
}

/** Lines of text not here yet, alone: as tall as the text's lines. */
export const Lines: Story = {
  render: () => (
    <SkeletonLines
      className="text-sm leading-5"
      widths={["w-1/3", "w-2/3", "w-1/2", "w-1/4"]}
    />
  ),
  play: async ({ canvasElement }) => {
    const lines = canvasElement.querySelectorAll<HTMLElement>(
      "[data-slot=skeleton-lines] > div"
    )
    await expect(lines).toHaveLength(4)
    for (const line of lines)
      await expect(line.getBoundingClientRect().height).toBe(20)
  },
}

// Each skeleton's box against the real one's beside it.
async function sameBoxes(canvasElement: HTMLElement) {
  const pairs = canvasElement.querySelectorAll<HTMLElement>("[data-pair]")
  await expect(pairs.length).toBeGreaterThan(0)
  for (const pair of pairs) {
    const [real, skeleton] = [...pair.children] as HTMLElement[]
    await expect(skeleton!.getBoundingClientRect().height).toBe(
      real!.getBoundingClientRect().height
    )
    await expect(skeleton).toHaveAttribute("aria-hidden", "true")
  }
}

const icon = <HugeiconsIcon icon={Folder01Icon} strokeWidth={2} />

/**
 * Items not here yet: each as tall as the item it stands for, at each
 * size, with an icon or an image, a title and lines of a description.
 */
export const Items: Story = {
  render: () => (
    <div className="flex flex-col gap-6">
      {(["default", "sm", "xs", "compact"] as const).map((size) => (
        <div
          key={size}
          data-pair=""
          className="grid grid-cols-2 items-start gap-4"
        >
          <Item size={size} variant="outline">
            <ItemMedia variant="icon">{icon}</ItemMedia>
            <ItemContent>
              <ItemTitle>agentui</ItemTitle>
              <ItemDescription>~/code/app</ItemDescription>
            </ItemContent>
          </Item>
          <ItemSkeleton
            size={size}
            variant="outline"
            media="icon"
            description={["w-3/5"]}
          />
        </div>
      ))}
      <div data-pair="" className="grid grid-cols-2 items-start gap-4">
        <Item variant="outline">
          <ItemMedia variant="image">
            <div className="size-full bg-checkerboard" />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>diagram.png</ItemTitle>
            <ItemDescription>
              A picture of the build, from the first step to the last one, with
              every cache it reads on the way.
            </ItemDescription>
          </ItemContent>
        </Item>
        <ItemSkeleton
          variant="outline"
          media="image"
          description={["w-full", "w-2/3"]}
        />
      </div>
      <div data-pair="" className="grid grid-cols-2 items-start gap-4">
        <Item variant="outline">
          <ItemContent>
            <ItemTitle>Only a title</ItemTitle>
          </ItemContent>
        </Item>
        <ItemSkeleton variant="outline" />
      </div>
      <ItemGroup role="status" aria-label="Loading projects">
        <ItemSkeleton media="icon" description={["w-1/2"]} />
        <ItemSkeleton media="icon" description={["w-2/5"]} />
        <ItemSkeleton media="icon" description={["w-3/5"]} />
      </ItemGroup>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    await sameBoxes(canvasElement)
    await expect(
      canvas.getByRole("status", { name: "Loading projects" })
    ).toBeInTheDocument()
  },
}

/**
 * Fields not here yet: each as tall as the field it stands for, a label
 * over an input, or words beside a switch.
 */
export const Fields: Story = {
  render: () => (
    <FieldGroup className="max-w-md">
      <div data-pair="" className="grid grid-cols-2 items-start gap-4">
        <Field>
          <FieldLabel htmlFor="name">Name</FieldLabel>
          <Input id="name" defaultValue="acme" />
        </Field>
        <FieldSkeleton />
      </div>
      <div data-pair="" className="grid grid-cols-2 items-start gap-4">
        <Field>
          <FieldLabel htmlFor="host">Host</FieldLabel>
          <FieldDescription>Where it runs.</FieldDescription>
          <Input id="host" defaultValue="linux-box" />
        </Field>
        <FieldSkeleton description="w-1/2" />
      </div>
      <div data-pair="" className="grid grid-cols-2 items-start gap-4">
        <Field orientation="horizontal">
          <FieldContent>
            <FieldLabel htmlFor="sync">Sync</FieldLabel>
            <FieldDescription>Keep it up to date.</FieldDescription>
          </FieldContent>
          <Switch id="sync" />
        </Field>
        <FieldSkeleton
          orientation="horizontal"
          control="switch"
          description="w-3/4"
        />
      </div>
      <div data-pair="" className="grid grid-cols-2 items-start gap-4">
        <Field orientation="horizontal">
          <FieldLabel htmlFor="port">Port</FieldLabel>
          <Input id="port" defaultValue="8080" className="w-48" />
        </Field>
        <FieldSkeleton orientation="horizontal" />
      </div>
    </FieldGroup>
  ),
  play: async ({ canvasElement }) => {
    await sameBoxes(canvasElement)
  },
}

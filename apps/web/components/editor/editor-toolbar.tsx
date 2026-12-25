"use client";

import type { Editor } from "@tiptap/react";
import { useEditorState } from "@tiptap/react";
import {
  Bold,
  ChevronDown,
  Code,
  Heading,
  Heading1,
  Heading2,
  Heading3,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Minus,
  Pilcrow,
  Strikethrough,
  TextQuote,
  Underline,
} from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import { Toggle } from "@/components/ui/toggle";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

type EditorToolbarProps = {
  editor: Editor;
  onLinkClick: () => void;
};

type ToolbarToggleProps = {
  id?: string;
  label: string;
  pressed: boolean;
  onPressedChange: () => void;
  children: ReactNode;
};

function ToolbarToggle({
  id,
  label,
  pressed,
  onPressedChange,
  children,
}: Readonly<ToolbarToggleProps>) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Toggle
            id={id}
            type="button"
            pressed={pressed}
            onPressedChange={onPressedChange}
            aria-label={label}
            className="h-8 min-w-8 max-sm:h-11 max-sm:min-w-11 data-pressed:bg-accent data-pressed:text-accent-foreground"
          />
        }
      >
        {children}
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

function HeadingIcon({ level }: Readonly<{ level: number }>) {
  if (level === 1) {
    return <Heading1 aria-hidden="true" />;
  }

  if (level === 2) {
    return <Heading2 aria-hidden="true" />;
  }

  if (level === 3) {
    return <Heading3 aria-hidden="true" />;
  }

  return <Heading aria-hidden="true" />;
}

export function EditorToolbar({
  editor,
  onLinkClick,
}: Readonly<EditorToolbarProps>) {
  const state = useEditorState({
    editor,
    selector: ({ editor: current }) => ({
      bold: current.isActive("bold"),
      italic: current.isActive("italic"),
      underline: current.isActive("underline"),
      strike: current.isActive("strike"),
      bulletList: current.isActive("bulletList"),
      orderedList: current.isActive("orderedList"),
      blockquote: current.isActive("blockquote"),
      codeBlock: current.isActive("codeBlock"),
      link: current.isActive("link"),
      heading:
        [1, 2, 3].find((level) => current.isActive("heading", { level })) ?? 0,
    }),
  });

  return (
    <TooltipProvider delay={400}>
      <div
        role="toolbar"
        aria-label="Formatting"
        className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-0.5 overflow-x-auto border-t border-border bg-card px-2 py-1.5 scrollbar-none sm:static sm:inset-auto sm:border-t-0 sm:border-b sm:px-3"
      >
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                type="button"
                variant="ghost"
                size="sm"
                aria-label="Heading"
                className="h-8 gap-1 px-2 max-sm:h-11 max-sm:min-w-11"
              />
            }
          >
            <HeadingIcon level={state.heading} />
            <ChevronDown
              className="size-3.5 text-muted-foreground"
              aria-hidden="true"
            />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="min-w-40">
            <DropdownMenuItem
              onClick={() => editor.chain().focus().setParagraph().run()}
            >
              <Pilcrow aria-hidden="true" />
              Paragraph
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() =>
                editor.chain().focus().setHeading({ level: 1 }).run()
              }
            >
              <Heading1 aria-hidden="true" />
              Heading 1
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() =>
                editor.chain().focus().setHeading({ level: 2 }).run()
              }
            >
              <Heading2 aria-hidden="true" />
              Heading 2
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() =>
                editor.chain().focus().setHeading({ level: 3 }).run()
              }
            >
              <Heading3 aria-hidden="true" />
              Heading 3
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Separator orientation="vertical" className="mx-1 h-6" />

        <ToolbarToggle
          label="Bold"
          pressed={state.bold}
          onPressedChange={() => editor.chain().focus().toggleBold().run()}
        >
          <Bold aria-hidden="true" />
        </ToolbarToggle>
        <ToolbarToggle
          label="Italic"
          pressed={state.italic}
          onPressedChange={() => editor.chain().focus().toggleItalic().run()}
        >
          <Italic aria-hidden="true" />
        </ToolbarToggle>
        <ToolbarToggle
          label="Underline"
          pressed={state.underline}
          onPressedChange={() => editor.chain().focus().toggleUnderline().run()}
        >
          <Underline aria-hidden="true" />
        </ToolbarToggle>
        <ToolbarToggle
          label="Strikethrough"
          pressed={state.strike}
          onPressedChange={() => editor.chain().focus().toggleStrike().run()}
        >
          <Strikethrough aria-hidden="true" />
        </ToolbarToggle>

        <Separator orientation="vertical" className="mx-1 h-6" />

        <ToolbarToggle
          label="Bullet list"
          pressed={state.bulletList}
          onPressedChange={() =>
            editor.chain().focus().toggleBulletList().run()
          }
        >
          <List aria-hidden="true" />
        </ToolbarToggle>
        <ToolbarToggle
          label="Numbered list"
          pressed={state.orderedList}
          onPressedChange={() =>
            editor.chain().focus().toggleOrderedList().run()
          }
        >
          <ListOrdered aria-hidden="true" />
        </ToolbarToggle>
        <ToolbarToggle
          label="Blockquote"
          pressed={state.blockquote}
          onPressedChange={() =>
            editor.chain().focus().toggleBlockquote().run()
          }
        >
          <TextQuote aria-hidden="true" />
        </ToolbarToggle>
        <ToolbarToggle
          label="Code block"
          pressed={state.codeBlock}
          onPressedChange={() => editor.chain().focus().toggleCodeBlock().run()}
        >
          <Code aria-hidden="true" />
        </ToolbarToggle>
        <ToolbarToggle
          label="Horizontal rule"
          pressed={false}
          onPressedChange={() =>
            editor.chain().focus().setHorizontalRule().run()
          }
        >
          <Minus aria-hidden="true" />
        </ToolbarToggle>

        <Separator orientation="vertical" className="mx-1 h-6" />

        <ToolbarToggle
          id="editor-link-button"
          label="Link"
          pressed={state.link}
          onPressedChange={onLinkClick}
        >
          <LinkIcon aria-hidden="true" />
        </ToolbarToggle>
      </div>
    </TooltipProvider>
  );
}

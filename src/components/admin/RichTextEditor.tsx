import { useRef, useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import TextAlign from "@tiptap/extension-text-align";
import { Button } from "@/components/ui/button";
import { Toggle } from "@/components/ui/toggle";
import { Textarea } from "@/components/ui/textarea";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Code2,
  Heading1,
  Heading2,
  Heading3,
  Image as ImageIcon,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Redo,
  Strikethrough,
  UnderlineIcon,
  Undo,
} from "lucide-react";
import ImageManager from "@/components/admin/ImageManager";

interface RichTextEditorProps {
  content: string;
  onChange: (html: string) => void;
  placeholder?: string;
}

const RichTextEditor = ({ content, onChange, placeholder }: RichTextEditorProps) => {
  const [htmlMode, setHtmlMode] = useState(true); // raw HTML first
  const [htmlSource, setHtmlSource] = useState(content || "");
  const [imageManagerOpen, setImageManagerOpen] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const editor = useEditor({
    editable: !htmlMode,
    extensions: [
      StarterKit.configure({ heading: { levels: [1, 2, 3] } }),
      Underline,
      Link.configure({ openOnClick: false }),
      Image,
      TextAlign.configure({ types: ["heading", "paragraph"] }),
    ],
    content: htmlSource,
    onUpdate: ({ editor }) => {
      if (!htmlMode) {
        const html = editor.getHTML();
        setHtmlSource(html);
        onChange(html);
      }
    },
    editorProps: {
      attributes: {
        class:
          "min-h-[200px] max-h-[500px] overflow-auto rounded-b-md border border-t-0 border-border bg-background px-4 py-3 text-foreground focus:outline-none prose prose-invert max-w-none",
      },
    },
  });

  const switchMode = (nextHtmlMode: boolean) => {
    if (!editor) return;

    if (!nextHtmlMode) {
      if (
        !window.confirm(
          "Visual mode may normalize complex HTML (SVG/custom layouts). Continue?"
        )
      ) {
        return;
      }
      editor.commands.setContent(htmlSource || "");
    } else {
      const current = editor.getHTML();
      setHtmlSource(current);
      onChange(current);
    }

    setHtmlMode(nextHtmlMode);
  };

  const addLink = () => {
    if (!editor) return;
    const url = window.prompt("Enter URL:");
    if (url) editor.chain().focus().setLink({ href: url }).run();
  };

  const handleImageInsert = (url: string) => {
    if (htmlMode) {
      const tag = `<img src="${url}" alt="" loading="lazy" />`;
      const el = textareaRef.current;

      if (!el) {
        const next = `${htmlSource}${htmlSource ? "\n" : ""}${tag}`;
        setHtmlSource(next);
        onChange(next);
        return;
      }

      const start = el.selectionStart;
      const end = el.selectionEnd;
      const next = `${htmlSource.slice(0, start)}${tag}${htmlSource.slice(end)}`;
      setHtmlSource(next);
      onChange(next);

      requestAnimationFrame(() => {
        el.focus();
        const cursor = start + tag.length;
        el.setSelectionRange(cursor, cursor);
      });
      return;
    }

    if (editor) editor.chain().focus().setImage({ src: url }).run();
  };

  const ToolbarToggle = ({
    pressed,
    onPressedChange,
    title,
    children,
  }: {
    pressed: boolean;
    onPressedChange: () => void;
    title: string;
    children: React.ReactNode;
  }) => (
    <Toggle
      size="sm"
      pressed={pressed}
      onPressedChange={onPressedChange}
      title={title}
      className="h-8 w-8 p-0 data-[state=on]:bg-primary/20 data-[state=on]:text-primary"
    >
      {children}
    </Toggle>
  );

  return (
    <div>
      <div className="flex flex-wrap items-center gap-0.5 rounded-t-md border border-border bg-card p-1">
        {!htmlMode && editor && (
          <>
            <ToolbarToggle pressed={editor.isActive("bold")} onPressedChange={() => editor.chain().focus().toggleBold().run()} title="Bold"><Bold className="h-4 w-4" /></ToolbarToggle>
            <ToolbarToggle pressed={editor.isActive("italic")} onPressedChange={() => editor.chain().focus().toggleItalic().run()} title="Italic"><Italic className="h-4 w-4" /></ToolbarToggle>
            <ToolbarToggle pressed={editor.isActive("underline")} onPressedChange={() => editor.chain().focus().toggleUnderline().run()} title="Underline"><UnderlineIcon className="h-4 w-4" /></ToolbarToggle>
            <ToolbarToggle pressed={editor.isActive("strike")} onPressedChange={() => editor.chain().focus().toggleStrike().run()} title="Strikethrough"><Strikethrough className="h-4 w-4" /></ToolbarToggle>

            <div className="mx-1 h-6 w-px bg-border" />

            <ToolbarToggle pressed={editor.isActive("heading", { level: 1 })} onPressedChange={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} title="Heading 1"><Heading1 className="h-4 w-4" /></ToolbarToggle>
            <ToolbarToggle pressed={editor.isActive("heading", { level: 2 })} onPressedChange={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} title="Heading 2"><Heading2 className="h-4 w-4" /></ToolbarToggle>
            <ToolbarToggle pressed={editor.isActive("heading", { level: 3 })} onPressedChange={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} title="Heading 3"><Heading3 className="h-4 w-4" /></ToolbarToggle>

            <div className="mx-1 h-6 w-px bg-border" />

            <ToolbarToggle pressed={editor.isActive("bulletList")} onPressedChange={() => editor.chain().focus().toggleBulletList().run()} title="Bullet List"><List className="h-4 w-4" /></ToolbarToggle>
            <ToolbarToggle pressed={editor.isActive("orderedList")} onPressedChange={() => editor.chain().focus().toggleOrderedList().run()} title="Ordered List"><ListOrdered className="h-4 w-4" /></ToolbarToggle>

            <div className="mx-1 h-6 w-px bg-border" />

            <ToolbarToggle pressed={editor.isActive({ textAlign: "left" })} onPressedChange={() => editor.chain().focus().setTextAlign("left").run()} title="Align Left"><AlignLeft className="h-4 w-4" /></ToolbarToggle>
            <ToolbarToggle pressed={editor.isActive({ textAlign: "center" })} onPressedChange={() => editor.chain().focus().setTextAlign("center").run()} title="Align Center"><AlignCenter className="h-4 w-4" /></ToolbarToggle>
            <ToolbarToggle pressed={editor.isActive({ textAlign: "right" })} onPressedChange={() => editor.chain().focus().setTextAlign("right").run()} title="Align Right"><AlignRight className="h-4 w-4" /></ToolbarToggle>

            <div className="mx-1 h-6 w-px bg-border" />

            <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={addLink} title="Insert Link"><LinkIcon className="h-4 w-4" /></Button>
            <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => setImageManagerOpen(true)} title="Insert Image"><ImageIcon className="h-4 w-4" /></Button>

            <div className="mx-1 h-6 w-px bg-border" />

            <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => editor.chain().focus().undo().run()} disabled={!editor.can().undo()} title="Undo"><Undo className="h-4 w-4" /></Button>
            <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => editor.chain().focus().redo().run()} disabled={!editor.can().redo()} title="Redo"><Redo className="h-4 w-4" /></Button>
          </>
        )}

        {htmlMode && (
          <Button variant="ghost" size="sm" className="h-8 px-2 text-xs" onClick={() => setImageManagerOpen(true)} title="Insert Image">
            <ImageIcon className="mr-1 h-4 w-4" /> Insert Image
          </Button>
        )}

        <div className="ml-auto">
          <Button
            variant={htmlMode ? "default" : "ghost"}
            size="sm"
            className="h-8 gap-1.5 px-2 text-xs"
            onClick={() => switchMode(!htmlMode)}
          >
            <Code2 className="h-4 w-4" />
            {htmlMode ? "HTML" : "Visual"}
          </Button>
        </div>
      </div>

      {htmlMode ? (
        <Textarea
          ref={textareaRef}
          value={htmlSource}
          onChange={(e) => {
            const value = e.target.value;
            setHtmlSource(value);
            onChange(value);
          }}
          placeholder={placeholder || "Paste or edit raw HTML here..."}
          className="min-h-[220px] max-h-[520px] rounded-t-none border-t-0 font-mono text-sm"
          rows={14}
        />
      ) : (
        <EditorContent editor={editor} />
      )}

      <ImageManager
        open={imageManagerOpen}
        onClose={() => setImageManagerOpen(false)}
        onSelect={handleImageInsert}
      />
    </div>
  );
};

export default RichTextEditor;

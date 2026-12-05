import { flags, type Flag } from "./flags";

// Turns a blockquote that starts with a flag marker into a coloured sticky:
//
//   > [!yellow]
//   > A passage worth coming back to
//
// The marker names one of the Post-it colours in flags.ts (any case). The
// blockquote gets the class `flag` and its colour as `--flag`; an unknown
// colour fails the build so a typo doesn't quietly render as a plain quote.

const MARKER = /^\[!([a-z]+)\][ \t]*(?:\r?\n)?/i;

interface Node {
  type: string;
  value?: string;
  children?: Node[];
  data?: { hProperties?: Record<string, unknown> };
}

export default function remarkFlags() {
  return (tree: Node, file: { path?: string }) => {
    walk(tree, (node) => {
      if (node.type !== "blockquote") return;

      const paragraph = node.children?.[0];
      const text =
        paragraph?.type === "paragraph" ? paragraph.children?.[0] : undefined;
      if (text?.type !== "text" || !text.value) return;

      const match = MARKER.exec(text.value);
      if (!match) return;

      const name = match[1].toLowerCase();
      if (!(name in flags)) {
        throw new Error(
          `Unknown flag colour "[!${match[1]}]" in ${file.path ?? "a book"}; ` +
            `use one of: ${Object.keys(flags).join(", ")}`,
        );
      }

      // Drop the marker, then the paragraph too if the marker was all it held
      text.value = text.value.slice(match[0].length);
      if (!text.value) paragraph!.children!.shift();
      const first = paragraph!.children![0];
      if (first?.type === "break") paragraph!.children!.shift();
      if (!paragraph!.children!.length) node.children!.shift();

      node.data ??= {};
      node.data.hProperties = {
        ...node.data.hProperties,
        className: ["flag", `flag--${name}`],
        style: `--flag: ${flags[name as Flag]}`,
      };
    });
  };
}

function walk(node: Node, visit: (node: Node) => void) {
  visit(node);
  for (const child of node.children ?? []) walk(child, visit);
}

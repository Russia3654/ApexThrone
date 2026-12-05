export type Block =
  | { kind: 'paragraph'; text: string }
  | { kind: 'bullets'; items: string[] }
  | { kind: 'numbers'; items: string[] };

const BULLET = /^- (.*)$/;
const NUMBER = /^\d+\. (.*)$/;

// Turns plain subject text into blocks: "- " lines become a bullet list,
// "1. " lines a numbered list, the rest paragraphs. Blank lines split blocks.
// The result is text only: React escapes it, nothing is ever read as HTML.
export function parseBlocks(text: string): Block[] {
  const blocks: Block[] = [];
  let paragraph: string[] = [];

  const flushParagraph = () => {
    if (paragraph.length > 0) blocks.push({ kind: 'paragraph', text: paragraph.join('\n') });
    paragraph = [];
  };

  for (const line of text.split('\n')) {
    const bullet = BULLET.exec(line);
    const number = NUMBER.exec(line);
    const item = bullet ?? number;
    if (item) {
      flushParagraph();
      const kind = bullet ? 'bullets' : 'numbers';
      const last = blocks[blocks.length - 1];
      if (last && last.kind === kind) last.items.push(item[1]);
      else blocks.push({ kind, items: [item[1]] });
    } else if (line.trim() === '') {
      flushParagraph();
    } else {
      paragraph.push(line);
    }
  }
  flushParagraph();
  return blocks;
}

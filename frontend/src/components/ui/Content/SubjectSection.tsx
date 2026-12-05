import { ReactNode } from 'react';
import { PublicSubject } from '../../../types/api';
import { Block, parseBlocks } from '../../../utils/parseBlocks';

type SubjectSectionProps = {
  subject: PublicSubject;
  collapsible?: boolean;
  open?: boolean;
  icon?: ReactNode;
};

const CARD =
  'cut-corners relative bg-surface p-6 pl-7 before:absolute before:inset-y-0 before:left-0 before:w-1 before:bg-gold';

function BlockView({ block }: { block: Block }) {
  if (block.kind === 'paragraph') {
    return <p className="whitespace-pre-line text-ink-muted">{block.text}</p>;
  }
  if (block.kind === 'bullets') {
    return (
      <ul className="space-y-2 text-ink-muted">
        {block.items.map((item, index) => (
          <li
            key={index}
            className="relative pl-6 before:absolute before:left-0 before:top-2 before:h-2 before:w-2 before:rotate-45 before:bg-gold"
          >
            {item}
          </li>
        ))}
      </ul>
    );
  }
  return (
    <ol className="space-y-2 text-ink-muted">
      {block.items.map((item, index) => (
        <li key={index} className="flex gap-3">
          <span className="font-display font-bold text-gold">{index + 1}.</span>
          <span>{item}</span>
        </li>
      ))}
    </ol>
  );
}

export default function SubjectSection({
  subject,
  collapsible = false,
  open = false,
  icon,
}: SubjectSectionProps) {
  const title = (
    <h2 className="flex items-center gap-3 font-display text-2xl font-bold uppercase tracking-wider">
      {icon}
      {subject.menu_name}
    </h2>
  );
  const body = (
    <div className="mt-3 space-y-3">
      {parseBlocks(subject.content).map((block, index) => (
        <BlockView key={index} block={block} />
      ))}
    </div>
  );

  if (collapsible) {
    return (
      <details open={open} className={`${CARD} group`}>
        <summary className="cursor-pointer list-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold">
          {title}
        </summary>
        {body}
      </details>
    );
  }
  return (
    <section className={CARD}>
      {title}
      {body}
    </section>
  );
}

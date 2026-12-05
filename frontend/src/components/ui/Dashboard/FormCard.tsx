import { ReactNode } from 'react';

type FormCardProps = {
  children: ReactNode;
  tone?: 'gold' | 'danger';
};

const BAR = { gold: 'before:bg-gold', danger: 'before:bg-crimson' };

// The panel every admin form and delete screen sits in: cut corners and a coloured left bar.
export default function FormCard({ children, tone = 'gold' }: FormCardProps) {
  return (
    <div
      className={`cut-corners relative max-w-3xl bg-surface p-7 pl-8 before:absolute before:inset-y-0 before:left-0 before:w-1 ${BAR[tone]}`}
    >
      {children}
    </div>
  );
}

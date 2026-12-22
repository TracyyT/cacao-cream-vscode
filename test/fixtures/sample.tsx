import React, { useState, type ReactNode } from 'react';

interface CardProps {
  title: string;
  children?: ReactNode;
  tone?: 'cacao' | 'cream';
}

export function Card({ title, children, tone = 'cacao' }: CardProps) {
  const [open, setOpen] = useState<boolean>(false);
  return (
    <section className={`card card--${tone}`} data-open={open} aria-label="Card">
      <h2 onClick={() => setOpen(!open)}>{title}</h2>
      {open && <div className="card__body">{children}</div>}
      <CustomBadge count={3} label="new" />
      &copy; 2026 Cacao Cream
    </section>
  );
}

const CustomBadge = ({ count, label }: { count: number; label: string }) => (
  <span title={label}>{count > 9 ? '9+' : count}</span>
);

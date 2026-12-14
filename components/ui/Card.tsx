import type { ReactNode } from "react";

interface CardProps {
  id: "top" | "about" | "work" | "contact";
  label: string;
  children: ReactNode;
}

export default function Card({ id, label, children }: CardProps) {
  return (
    <>
      <div id={id} className="card-anchor" aria-hidden="true" />
      <section className={id} aria-label={label} tabIndex={-1}>
        <div className="card-content">{children}</div>
      </section>
      <span className="card-travel" aria-hidden="true" />
    </>
  );
}

import type { ReactNode } from "react";

interface SectionHeadingProps {
  index: string;
  title: string;
  id: string;
  action?: ReactNode;
}

export default function SectionHeading({ index, title, id, action }: SectionHeadingProps) {
  return (
    <div className="section-head">
      <span className="section-head__index" aria-hidden="true">
        {index}
      </span>
      <h2 className="section-head__title" id={id}>
        {title}
      </h2>
      <span className="section-head__rule" aria-hidden="true" />
      {action ? <div className="section-head__action">{action}</div> : null}
    </div>
  );
}

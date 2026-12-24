import type { ReactNode } from "react";
import { Trail } from "./Shell";

/** The top of an inner page: the same marigold as the homepage, words on the left and something real rising on the right. */
export const Opening = ({ steps, title, lead, link, children }: { steps: [string, string][]; title: string; lead: string; link?: ReactNode; children?: ReactNode }) => (
  <div className={children ? "p-open has-art" : "p-open"}><div className="b-wrap">
    <div>
      <Trail steps={steps} />
      <h1>{title}</h1>
      <p className="b-lead">{lead}</p>
      {link && <div className="b-actions">{link}</div>}
    </div>
    {children && <div className="p-art">{children}</div>}
  </div></div>
);

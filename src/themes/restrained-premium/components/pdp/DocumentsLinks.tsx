import { FileText, Paperclip } from "lucide-react";
import type { DocumentModel } from "@core/api/models";

export function DocumentsLinks({ documents = [] }: { documents?: DocumentModel[] }) {
  if (!documents.length) return null;
  return (
    <ul className="space-y-2">
      {documents.map((d) => {
        const Icon = d.type === "coa" ? FileText : Paperclip;
        const href = d.url ?? d.source ?? "#";
        return (
          <li key={d.id}>
            <a
              href={href}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-3 text-sm hover:text-emerald-deep"
              data-cursor="hover"
            >
              <Icon className="h-4 w-4" strokeWidth={1.4} />
              <span>{d.name}</span>
              {d.type === "coa" && (
                <span className="text-sm uppercase tracking-[0.25em] text-stone-500">
                  COA
                </span>
              )}
            </a>
          </li>
        );
      })}
    </ul>
  );
}

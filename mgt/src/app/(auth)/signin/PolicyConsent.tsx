import { Fragment } from "react";
import { policies } from "@/lib/policies";

export default function PolicyConsent({ checked, onChange }: { checked: boolean; onChange: (accepted: boolean) => void }) {
  return (
    <div className="flex items-start gap-3 text-xs leading-5 text-foreground-secondary">
      <input id="accept-policies" type="checkbox" required checked={checked} onChange={event => onChange(event.target.checked)}
        aria-describedby="policy-links" className="mt-0.5 size-4 shrink-0 cursor-pointer accent-primary"/>
      <div>
        <label htmlFor="accept-policies" className="cursor-pointer">I agree to all Mumbai Get Together policies.</label>
        <div id="policy-links" className="mt-1">
          {policies.map(({ slug, label }, index) => <Fragment key={slug}>
            {index > 0 && <span aria-hidden className="mx-1.5 text-foreground-disabled">·</span>}
            <a href={"/legal/" + slug} target="_blank" rel="noreferrer" className="text-primary-300 underline-offset-2 hover:underline">
              {slug === "eula" ? "EULA" : label}
            </a>
          </Fragment>)}
        </div>
      </div>
    </div>
  );
}

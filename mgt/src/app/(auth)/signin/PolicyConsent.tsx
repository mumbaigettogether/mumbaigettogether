import { Fragment } from "react";
import { policies } from "@/lib/policies";

export default function PolicyConsent() {
  return (
    <p className="text-center text-xs leading-5 text-foreground-muted">
      By signing in, you agree to Mumbai Get Together’s{" "}
      {policies.map(({ slug, label }, index) => (
        <Fragment key={slug}>
          {index === 0 ? "" : index === policies.length - 1 ? ", and " : ", "}
          <a href={"/legal/" + slug} target="_blank" rel="noreferrer"
            className="text-primary-300 underline-offset-2 hover:underline focus-visible:underline">
            {label}
          </a>
        </Fragment>
      ))}.
    </p>
  );
}

import { contact } from "@/lib/contact";
﻿import Link from "next/link";
import { notFound } from "next/navigation";
import { policies, policyVersion } from "@/lib/policies";
import { pageMetadata } from "@/lib/metadata";
import { content } from "../content";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return policies.map(({slug}) => ({slug}));
}

async function policyFor({ params }: Props) {
  const { slug } = await params;
  const policy = policies.find(p => p.slug === slug);
  if (!policy) notFound();
  return { ...policy, ...content[policy.slug] };
}

export async function generateMetadata(props: Props) {
  const policy = await policyFor(props);
  return pageMetadata(policy.label, policy.intro, "/legal/" + policy.slug);
}

export default async function LegalPage(props: Props) {
  const policy = await policyFor(props);
  return (
    <div className="mx-auto grid max-w-6xl gap-9 py-10 lg:grid-cols-[245px_1fr] lg:gap-16 lg:py-16">
      <nav aria-label="Policies" className="flex gap-2 overflow-x-auto lg:sticky lg:top-28 lg:flex-col lg:self-start">
        {policies.map(p => <Link key={p.slug} href={"/legal/"+p.slug} aria-current={p.slug === policy.slug ? "page" : undefined}
          className="shrink-0 rounded-xl px-4 py-3 text-sm text-foreground-muted hover:bg-card aria-[current]:bg-primary/10 aria-[current]:text-primary-300">{p.label}</Link>)}
      </nav>
      <article className="min-w-0 max-w-3xl">
        <p className="text-xs font-semibold tracking-widest text-primary-400 uppercase">Mumbai Get Together · Version {policyVersion}</p>
        <h1 className="mt-4 text-4xl leading-tight font-bold tracking-tight sm:text-5xl">{policy.label}</h1>
        <p className="mt-5 border-b border-border pb-8 text-lg leading-8 text-foreground-secondary">{policy.intro}</p>
        {policy.sections.map(([title, body],index)=><section key={title} className="mt-8">
          <h2 className="text-xl font-semibold">{index+1}. {title}</h2>
          <p className="mt-2 leading-7 text-foreground-secondary">{body}</p>
        </section>)}
        <section className="mt-10 rounded-2xl bg-card p-6">
          <h2 className="text-lg font-semibold">Questions or complaints?</h2>
          <div className="mt-3 flex flex-wrap gap-x-6 gap-y-3 text-sm text-primary-300">
            <Link href="/contact">Contact us</Link>
            <a className="break-all" href={contact.email.href}>{contact.email.text}</a>
            <a href={contact.phone.href}>{contact.phone.text}</a>
          </div>
        </section>
      </article>
    </div>
  );
}

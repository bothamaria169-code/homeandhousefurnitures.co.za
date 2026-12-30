import { Card, PageTitle } from "@/components/ui/misc";
export function ProsePage({ title, intro, sections }: { title: string; intro: string; sections: [heading: string, body: string][] }) {
  return <article className="mx-auto max-w-3xl"><PageTitle title={title} sub={intro} /><Card className="space-y-5 p-5 lg:p-8">{sections.map(([h, b]) => <section key={h}><h2 className="mb-1 text-lg">{h}</h2><p className="text-[15px] leading-relaxed text-ink-muted">{b}</p></section>)}</Card></article>;
}

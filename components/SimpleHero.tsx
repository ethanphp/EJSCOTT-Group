/** A centred heading and one short line. For pages where the content should start straight away. */
export default function SimpleHero({ title, lead }: { title: string; lead?: string }) {
  return (
    <section className="px-5 pt-20 pb-4 text-center md:px-10 md:pt-28">
      <h1 className="mx-auto max-w-[20ch] font-display text-5xl font-semibold leading-[1.05] tracking-tighter md:text-7xl">
        {title}
      </h1>
      {lead && <p className="mx-auto mt-6 max-w-[48ch] text-lg leading-relaxed text-ink/70 md:text-xl">{lead}</p>}
    </section>
  );
}

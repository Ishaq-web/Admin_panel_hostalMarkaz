export default function PagePlaceholder({ title, description }) {
  return (
    <section className="rounded-[20px] bg-white px-[28px] py-[48px] shadow-[0_6px_20px_rgba(17,24,39,0.045)]">
      <h1 className="font-syne text-[28px] leading-none font-bold tracking-[-0.03em] text-[#111827]">
        {title}
      </h1>
      <p className="mt-[14px] max-w-[520px] text-[14px] leading-relaxed text-[#6B7280]">
        {description ||
          'This module is prepared in the navigation and routing structure. Full UI will be implemented next.'}
      </p>
    </section>
  )
}

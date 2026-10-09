export function PolicySection({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="mb-16 scroll-mt-[100px]">
      <h2 className="mb-5 border-b border-border pb-3 text-[20px] font-bold tracking-[-0.01em] text-heading sm:text-[22px] lg:text-[24px]">
        {title}
      </h2>
      {children}
    </section>
  );
}

export function PolicyP({ children }: { children: React.ReactNode }) {
  return <p className="mb-4 text-[15px] leading-[1.85] text-body sm:text-base">{children}</p>;
}

export function PolicyH3({ children }: { children: React.ReactNode }) {
  return <h3 className="mb-3 mt-7 text-lg font-semibold text-heading">{children}</h3>;
}

export function PolicyList({ items }: { items: string[] }) {
  return (
    <ul className="m-0 list-none p-0">
      {items.map((item) => (
        <li
          key={item}
          className="relative border-b border-warm-white py-2 pl-5 text-[15px] leading-[1.7] text-body before:absolute before:left-0 before:font-bold before:text-primary before:content-['-'] sm:text-base"
        >
          {item}
        </li>
      ))}
    </ul>
  );
}

export function PolicyHighlight({
  children,
  variant = "primary",
}: {
  children: React.ReactNode;
  variant?: "primary" | "danger";
}) {
  return (
    <div
      className={`my-6 rounded-xl px-6 py-5 ${
        variant === "danger" ? "bg-[#FEF2F2]" : "bg-primary-light"
      }`}
    >
      <p className="text-[15px] leading-[1.7] text-heading">{children}</p>
    </div>
  );
}

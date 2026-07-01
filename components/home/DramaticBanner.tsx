import Image from "next/image";

export function DramaticBanner() {
  return (
    <section className="relative h-[300px] w-full overflow-hidden lg:h-[500px]">
      <Image
        src="https://images.unsplash.com/photo-1557804506-669a67965ba0?w=1600&q=80"
        alt="Business professionals collaborating in a modern global commerce setting"
        fill
        sizes="100vw"
        className="object-cover"
        loading="lazy"
      />
      <div className="absolute inset-0 bg-[rgba(30,41,59,0.75)]" />
      <div className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center">
        <h2 className="max-w-2xl text-[28px] font-bold tracking-tightest text-white lg:text-[40px]">
          The New Standard for Digital Trust
        </h2>
        <p className="mt-4 max-w-xl text-base leading-7 text-white/70">
          Certiva is building the verification infrastructure the internet
          has always needed.
        </p>
      </div>
    </section>
  );
}

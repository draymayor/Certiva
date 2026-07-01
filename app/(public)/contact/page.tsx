import { ContactExperience } from "@/components/contact/ContactExperience";

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-section-alt">
      <section className="px-6 py-20">
        <div className="mx-auto max-w-[640px] text-center">
          <span className="text-xs font-bold uppercase tracking-[0.12em] text-primary">
            Contact
          </span>
          <h1 className="mt-4 text-[32px] font-bold leading-[1.1] tracking-tightest text-heading sm:text-[40px] lg:text-[48px]">
            Get In Touch
          </h1>
          <p className="mx-auto mt-4 max-w-[520px] text-lg leading-[1.7] text-body">
            Whether you have a question about your application, want to partner with Certiva, or
            need help with your credential — we are here.
          </p>
        </div>
      </section>

      <ContactExperience />
    </div>
  );
}

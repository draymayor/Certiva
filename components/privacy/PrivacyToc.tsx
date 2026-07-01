import { LegalToc } from "@/components/shared/LegalToc";
import { TOC_SECTIONS } from "@/components/privacy/privacy-data";

export function PrivacyToc() {
  return <LegalToc sections={TOC_SECTIONS} />;
}

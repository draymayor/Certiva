"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { CredentialSearch } from "@/components/verify/CredentialSearch";
import { VerifyResultCard } from "@/components/verify/VerifyResultCard";
import { HowItWorks } from "@/components/verify/HowItWorks";
import { PrivacyExplainer } from "@/components/verify/PrivacyExplainer";
import type { VerifyResult } from "@/lib/verify";

export function VerifyClient() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [value, setValue] = useState("");
  const [touched, setTouched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<VerifyResult | null>(null);
  const [searchedValue, setSearchedValue] = useState("");

  const runVerification = useCallback(async (credential: string) => {
    setLoading(true);
    setSearchedValue(credential);
    try {
      const res = await fetch(`/api/verify?credential=${encodeURIComponent(credential)}`);
      const data: VerifyResult = await res.json();
      setResult(data);
    } catch {
      setResult({ found: false });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const fromUrl = searchParams.get("credential");
    if (fromUrl) {
      setValue(fromUrl.toUpperCase());
      runVerification(fromUrl.toUpperCase());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = () => {
    router.push(`/verify?credential=${encodeURIComponent(value)}`);
    runVerification(value);
  };

  const showHowItWorks = !loading && !result;

  return (
    <>
      <section
        className="px-6 pb-12 pt-20 lg:pb-[120px] lg:pt-[120px]"
        style={{ background: "linear-gradient(180deg, #EEF2FF 0%, #FAFAF8 60%)" }}
      >
        <div className="mx-auto max-w-[680px] text-center">
          <h1
            className="text-[36px] font-bold leading-[1.05] text-heading sm:text-[64px]"
            style={{ letterSpacing: "-0.04em" }}
          >
            Verify Any Credential
          </h1>
          <p className="mx-auto mt-5 max-w-[480px] text-[17px] leading-[1.6] text-body sm:text-xl">
            Enter a Certiva credential number to verify its authenticity.
          </p>

          <CredentialSearch
            value={value}
            onChange={setValue}
            onSubmit={handleSubmit}
            loading={loading}
            touched={touched}
            onTouched={() => setTouched(true)}
          />

          <div className="mt-8">
            <VerifyResultCard result={result} loading={loading} searchedValue={searchedValue} />
          </div>

          {showHowItWorks && <HowItWorks />}
        </div>
      </section>

      <section className="bg-warm-white px-6 py-12">
        <PrivacyExplainer />
      </section>

      <section className="bg-cta-dark px-6 py-16 lg:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-[28px] font-bold tracking-tightest text-white sm:text-[40px]">
            Don&apos;t Have a Credential Yet?
          </h2>
          <p className="mx-auto mt-4 max-w-[460px] text-[17px] text-white/70">
            Join thousands of verified individuals, businesses, and merchants. One payment. Valid
            forever.
          </p>

        </div>
      </section>
    </>
  );
}

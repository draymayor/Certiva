function isPdfPath(path: string): boolean {
  return path.toLowerCase().endsWith(".pdf");
}

export function DocumentPreview({
  signedUrl,
  path,
  alt,
}: {
  signedUrl: string | null;
  path: string;
  alt: string;
}) {
  if (!signedUrl) {
    return (
      <div className="rounded-[12px] border border-[#E2E8F0] bg-[#F8FAFF] p-8 text-center">
        <p className="text-[13px] text-[#94A3B8]">Unable to load this document.</p>
      </div>
    );
  }

  const filename = path.split("/").pop() ?? path;

  if (isPdfPath(path)) {
    return (
      <div className="rounded-[12px] border border-[#E2E8F0] bg-[#F8FAFF] p-8 text-center">
        <p className="text-[14px] font-bold text-[#475569]">PDF Document</p>
        <p className="mt-1 text-[13px] text-[#94A3B8]">{filename}</p>
        <a
          href={signedUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-block text-[14px] font-medium text-[#3B5BDB]"
        >
          Open Document →
        </a>
      </div>
    );
  }

  return (
    <div>
      {/* eslint-disable-next-line @next/next/no-img-element -- signed Supabase Storage URLs aren't compatible with next/image's static optimization */}
      <img
        src={signedUrl}
        alt={alt}
        style={{
          width: "100%",
          borderRadius: 12,
          border: "1px solid #E2E8F0",
          maxHeight: 400,
          objectFit: "contain",
          background: "#F8FAFF",
        }}
      />
      <a
        href={signedUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-2 block text-[13px] font-medium text-[#3B5BDB]"
      >
        Open in new tab →
      </a>
    </div>
  );
}

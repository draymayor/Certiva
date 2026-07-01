export function DownloadCertificateButton({
  credentialId,
  type,
  credentialNumber,
}: {
  credentialId: string;
  type: string;
  credentialNumber: string;
}) {
  return (
    <a
      href={`/api/certificate/${credentialId}`}
      download={`certiva-${type.toUpperCase()}-${credentialNumber}.pdf`}
      className="rounded-input bg-primary px-5 py-2.5 text-center text-sm font-semibold text-white transition-colors duration-150 hover:bg-primary-dark"
    >
      Download Certificate
    </a>
  );
}

import { Document, Page, Text, View, StyleSheet, Image } from "@react-pdf/renderer";

const styles = StyleSheet.create({
  page: {
    backgroundColor: "#FFFFFF",
    padding: 0,
    fontFamily: "Helvetica",
  },
  topBar: {
    height: 8,
    width: "100%",
  },
  body: {
    padding: 40,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 24,
  },
  logoSection: {
    flexDirection: "column",
  },
  logoText: {
    fontSize: 16,
    fontFamily: "Helvetica-Bold",
    color: "#1E293B",
    letterSpacing: 2,
  },
  logoSubtext: {
    fontSize: 9,
    color: "#94A3B8",
    marginTop: 2,
  },
  qrPlaceholder: {
    width: 72,
    height: 72,
    backgroundColor: "#F1F5F9",
    borderRadius: 4,
    alignItems: "center",
    justifyContent: "center",
  },
  qrText: {
    fontSize: 8,
    color: "#94A3B8",
  },
  divider: {
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
    marginVertical: 20,
  },
  centerSection: {
    alignItems: "center",
    marginBottom: 20,
  },
  certificateLabel: {
    fontSize: 10,
    color: "#94A3B8",
    letterSpacing: 2,
    textTransform: "uppercase",
  },
  credentialTypeName: {
    fontSize: 13,
    color: "#475569",
    marginTop: 4,
  },
  dataRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  dataLabel: {
    fontSize: 10,
    color: "#94A3B8",
    fontFamily: "Helvetica",
    letterSpacing: 0.5,
  },
  dataValue: {
    fontSize: 11,
    color: "#1E293B",
    fontFamily: "Helvetica-Bold",
    textAlign: "right",
    maxWidth: "60%",
  },
  credentialNumber: {
    fontSize: 13,
    color: "#3B5BDB",
    fontFamily: "Helvetica-Bold",
    letterSpacing: 1,
  },
  statusValue: {
    fontSize: 11,
    color: "#10B981",
    fontFamily: "Helvetica-Bold",
  },
  watermarkContainer: {
    alignItems: "center",
    marginVertical: 16,
    position: "relative",
  },
  watermark: {
    fontSize: 36,
    color: "#F1F5F9",
    fontFamily: "Helvetica-Bold",
    letterSpacing: 8,
    position: "absolute",
  },
  signatureSection: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4,
  },
  signatureText: {
    fontSize: 10,
    color: "#94A3B8",
  },
  bottomBar: {
    height: 4,
    width: "100%",
    marginTop: 40,
  },
  verifyNote: {
    fontSize: 9,
    color: "#94A3B8",
    textAlign: "center",
    marginTop: 16,
    lineHeight: 1.5,
  },
});

const credentialColors: Record<"irn" | "brn" | "tmv", string> = {
  irn: "#3B5BDB",
  brn: "#10B981",
  tmv: "#F59E0B",
};

const typeNames: Record<"irn" | "brn" | "tmv", string> = {
  irn: "Identity Reference Number",
  brn: "Business Reference Number",
  tmv: "Trusted Merchant Verification",
};

type CertificatePDFProps = {
  credentialNumber: string;
  type: "irn" | "brn" | "tmv";
  holderName: string;
  status: string;
  issuedAt: string;
  expiresAt: string | null;
  verifyUrl: string;
  qrDataUrl?: string;
};

export function CertificatePDF({
  credentialNumber,
  type,
  holderName,
  status,
  issuedAt,
  expiresAt,
  verifyUrl,
  qrDataUrl,
}: CertificatePDFProps) {
  const color = credentialColors[type];
  const typeName = typeNames[type];

  const formattedDate = new Date(issuedAt).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={[styles.topBar, { backgroundColor: color }]} />

        <View style={styles.body}>
          <View style={styles.header}>
            <View style={styles.logoSection}>
              <Text style={styles.logoText}>CERTIVA</Text>
              <Text style={styles.logoSubtext}>Trust Infrastructure</Text>
            </View>
            {qrDataUrl ? (
              // eslint-disable-next-line jsx-a11y/alt-text -- @react-pdf/renderer Image, not an HTML img
              <Image src={qrDataUrl} style={{ width: 72, height: 72 }} />
            ) : (
              <View style={styles.qrPlaceholder}>
                <Text style={styles.qrText}>QR</Text>
              </View>
            )}
          </View>

          <View style={styles.divider} />

          <View style={styles.centerSection}>
            <Text style={styles.certificateLabel}>CERTIFICATE OF VERIFICATION</Text>
            <Text style={styles.credentialTypeName}>{typeName}</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.dataRow}>
            <Text style={styles.dataLabel}>CREDENTIAL NUMBER</Text>
            <Text style={styles.credentialNumber}>{credentialNumber}</Text>
          </View>

          <View style={styles.dataRow}>
            <Text style={styles.dataLabel}>HOLDER</Text>
            <Text style={styles.dataValue}>{holderName}</Text>
          </View>

          <View style={styles.dataRow}>
            <Text style={styles.dataLabel}>STATUS</Text>
            <Text style={styles.statusValue}>
              {status === "suspended" ? "Suspended" : "✓ Active & Verified"}
            </Text>
          </View>

          <View style={styles.dataRow}>
            <Text style={styles.dataLabel}>ISSUED</Text>
            <Text style={styles.dataValue}>{formattedDate}</Text>
          </View>

          <View style={styles.dataRow}>
            <Text style={styles.dataLabel}>VALID UNTIL</Text>
            <Text style={styles.dataValue}>
              {expiresAt
                ? new Date(expiresAt).toLocaleDateString("en-US", { month: "long", year: "numeric" })
                : "Permanent"}
            </Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.watermarkContainer}>
            <Text style={styles.watermark}>CERTIVA</Text>
            <View style={styles.signatureSection}>
              <Text style={styles.signatureText}>Certiva Trust Services</Text>
              <Text style={styles.signatureText}>certiva.space</Text>
            </View>
          </View>

          <Text style={styles.verifyNote}>Verify this credential at: {verifyUrl}</Text>
        </View>

        <View style={[styles.bottomBar, { backgroundColor: color }]} />
      </Page>
    </Document>
  );
}

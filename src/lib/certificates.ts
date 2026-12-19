import crypto from "node:crypto";

export type CertificateTypeCode =
  | "EDU"
  | "CON"
  | "PRE"
  | "MEM"
  | "FEL"
  | "AWD"
  | "INT"
  | "WS"
  | "SPK"
  | "REV";

export type CertificateStatus = "draft" | "valid" | "expired" | "revoked" | "superseded";

export type AccreditationStatus =
  | "not_applied"
  | "application_in_progress"
  | "approved"
  | "expired"
  | "withdrawn";

export interface AccreditationRecord {
  programmeSlug: string;
  programmeTitle: string;
  status: AccreditationStatus;
  accreditingOrganisation: string;
  providerReference: string;
  activityReference?: string | null;
  approvedCreditValue?: number | null;
  approvalDate?: string | null;
  expiryDate?: string | null;
  evidenceReference?: string | null;
  verificationUrl?: string | null;
}

export interface CertificateRecord {
  id: string;
  verification_token?: string | null;
  user_id?: string | null;
  name: string;
  course: string;
  type_code?: CertificateTypeCode;
  issued_date: string;
  expiry_date?: string | null;
  status: CertificateStatus;
  revocation_reason?: string | null;
  replacement_certificate_id?: string | null;
  pdf_storage_path?: string | null;
  pdf_sha256?: string | null;
  verified_cpd_credits?: number | null;
  accreditation_snapshot?: AccreditationRecord | null;
  is_sample?: boolean;
}

export interface PublicVerificationResult {
  id: string;
  name: string;
  course: string;
  type_code: CertificateTypeCode | null;
  issued_date: string;
  expiry_date: string | null;
  status: CertificateStatus;
  replacement_certificate_id: string | null;
  verified_cpd_credits: number | null;
  is_sample?: boolean;
}

export const CERTIFICATE_TYPES: Record<
  CertificateTypeCode,
  { code: CertificateTypeCode; label: string; statement: string }
> = {
  EDU: {
    code: "EDU",
    label: "Course Completion",
    statement: "has successfully completed the executive education programme",
  },
  CON: {
    code: "CON",
    label: "Conference Participation",
    statement: "participated as a registered delegate in the international conference",
  },
  PRE: {
    code: "PRE",
    label: "Research Paper Presentation",
    statement: "presented a peer-reviewed research paper at",
  },
  MEM: {
    code: "MEM",
    label: "Membership",
    statement: "is an active admitted member in good standing under",
  },
  FEL: {
    code: "FEL",
    label: "Fellowship",
    statement: "has been admitted as a Fellow (FGIRSD) under",
  },
  AWD: {
    code: "AWD",
    label: "Award Recognition",
    statement: "is formally recognised by the GIRSD Global Awards panel for",
  },
  INT: {
    code: "INT",
    label: "Internship",
    statement: "has successfully completed the supervised research and skills internship",
  },
  WS: {
    code: "WS",
    label: "Workshop",
    statement: "has completed the practical skills masterclass",
  },
  SPK: {
    code: "SPK",
    label: "Speaker Recognition",
    statement: "served as an invited speaker at",
  },
  REV: {
    code: "REV",
    label: "Reviewer Recognition",
    statement: "served on the peer-review committee for",
  },
};

export function formatCertificateReference(
  typeCode: CertificateTypeCode,
  year: number,
  sequence: number
): string {
  const padded = String(Math.max(1, Math.floor(sequence))).padStart(6, "0");
  return `GIRSD-${typeCode}-${year}-${padded}`;
}

export function generateVerificationToken(): string {
  return crypto.randomBytes(16).toString("hex");
}

export function resolveEffectiveCertificateStatus(
  cert: Pick<CertificateRecord, "status" | "expiry_date">,
  now: Date = new Date()
): CertificateStatus {
  if (cert.status === "revoked" || cert.status === "superseded" || cert.status === "draft") {
    return cert.status;
  }
  if (cert.expiry_date) {
    const expMs = Date.parse(cert.expiry_date);
    if (Number.isFinite(expMs) && expMs < now.getTime()) {
      return "expired";
    }
  }
  return "valid";
}

export function canShowAccreditationOnCertificate(
  record: AccreditationRecord | null | undefined
): boolean {
  return Boolean(record && record.status === "approved" && record.activityReference);
}

/** Strips all private fields (user_id, email, storage paths, internal hashes) for public verification. */
export function sanitizePublicCertificate(
  cert: CertificateRecord,
  now: Date = new Date()
): PublicVerificationResult {
  const effectiveStatus = resolveEffectiveCertificateStatus(cert, now);
  const creditsAllowed = canShowAccreditationOnCertificate(cert.accreditation_snapshot);
  return {
    id: cert.id,
    name: cert.name,
    course: cert.course,
    type_code: cert.type_code ?? null,
    issued_date: cert.issued_date,
    expiry_date: cert.expiry_date ?? null,
    status: effectiveStatus,
    replacement_certificate_id: cert.replacement_certificate_id ?? null,
    verified_cpd_credits: creditsAllowed ? (cert.verified_cpd_credits ?? null) : null,
    is_sample: cert.is_sample,
  };
}

/** Synthetic sample fixtures for local preview & testing only. */
export const SYNTHETIC_SAMPLE_CERTIFICATES: CertificateRecord[] = [
  {
    id: "GIRSD-EDU-2027-000001",
    verification_token: "sample-token-edu-valid-001",
    name: "Dr. Amina Al-Mansoor (SAMPLE)",
    course: "CAIG — Certificate in AI Governance",
    type_code: "EDU",
    issued_date: "2027-02-15",
    status: "valid",
    is_sample: true,
  },
  {
    id: "GIRSD-MEM-2025-000002",
    verification_token: "sample-token-mem-expired-002",
    name: "David Patel (SAMPLE)",
    course: "Academic Membership (MGIRSD)",
    type_code: "MEM",
    issued_date: "2025-01-10",
    expiry_date: "2026-01-10",
    status: "valid",
    is_sample: true,
  },
  {
    id: "GIRSD-CON-2026-000003",
    verification_token: "sample-token-con-revoked-003",
    name: "Sample Revoked Record",
    course: "ICRIET 2026 Conference Delegate",
    type_code: "CON",
    issued_date: "2026-10-16",
    status: "revoked",
    revocation_reason: "Administrative test revocation",
    is_sample: true,
  },
];

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  CERTIFICATE_TYPES,
  formatCertificateReference,
  generateVerificationToken,
  resolveEffectiveCertificateStatus,
  canShowAccreditationOnCertificate,
  sanitizePublicCertificate,
  SYNTHETIC_SAMPLE_CERTIFICATES,
} from "../src/lib/certificates.ts";

describe("Certificate types, references & unpredictable tokens", () => {
  it("defines all 10 official GIRSD certificate types", () => {
    const expected = ["EDU", "CON", "PRE", "MEM", "FEL", "AWD", "INT", "WS", "SPK", "REV"];
    assert.deepEqual(Object.keys(CERTIFICATE_TYPES), expected);
  });

  it("formats GIRSD-{TYPE}-{YEAR}-{SEQUENCE} cleanly", () => {
    assert.equal(formatCertificateReference("EDU", 2027, 1), "GIRSD-EDU-2027-000001");
    assert.equal(formatCertificateReference("AWD", 2027, 42), "GIRSD-AWD-2027-000042");
  });

  it("generates unique, unpredictable 32-char hex verification tokens", () => {
    const t1 = generateVerificationToken();
    const t2 = generateVerificationToken();
    assert.equal(t1.length, 32);
    assert.notEqual(t1, t2);
  });
});

describe("Certificate lifecycle, accreditation & privacy rules", () => {
  const now = new Date("2026-12-17T12:00:00Z");

  it("detects expired certificates based on expiry_date", () => {
    const expired = { status: "valid", expiry_date: "2026-01-10" };
    assert.equal(resolveEffectiveCertificateStatus(expired, now), "expired");
  });

  it("keeps revoked and superseded states intact regardless of expiry", () => {
    assert.equal(resolveEffectiveCertificateStatus({ status: "revoked", expiry_date: "2030-01-01" }, now), "revoked");
    assert.equal(resolveEffectiveCertificateStatus({ status: "superseded", expiry_date: "2030-01-01" }, now), "superseded");
  });

  it("blocks CPD credits unless individual course accreditation is approved", () => {
    assert.equal(
      canShowAccreditationOnCertificate({
        programmeSlug: "caig",
        programmeTitle: "CAIG",
        status: "application_in_progress",
        accreditingOrganisation: "The CPD Group",
        providerReference: "788000",
      }),
      false
    );
    assert.equal(
      canShowAccreditationOnCertificate({
        programmeSlug: "caig",
        programmeTitle: "CAIG",
        status: "approved",
        accreditingOrganisation: "The CPD Group",
        providerReference: "788000",
        activityReference: "ACT-123",
      }),
      true
    );
  });

  it("strips private fields from public verification responses", () => {
    const raw = {
      ...SYNTHETIC_SAMPLE_CERTIFICATES[0],
      user_id: "secret-uuid",
      pdf_storage_path: "private/cert.pdf",
      verified_cpd_credits: 20,
      accreditation_snapshot: {
        programmeSlug: "caig",
        programmeTitle: "CAIG",
        status: "application_in_progress",
        accreditingOrganisation: "The CPD Group",
        providerReference: "788000",
      },
    };
    const pub = sanitizePublicCertificate(raw, now);
    assert.equal("user_id" in pub, false);
    assert.equal("pdf_storage_path" in pub, false);
    assert.equal(pub.verified_cpd_credits, null);
  });
});

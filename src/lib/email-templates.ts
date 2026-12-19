export type EmailTemplateKey =
  | "welcome"
  | "email_verification"
  | "password_recovery"
  | "registration_success"
  | "conference_ticket"
  | "paper_submission_receipt"
  | "review_decision"
  | "course_enrolment"
  | "course_completion"
  | "membership_approval"
  | "membership_renewal_reminder"
  | "membership_expiry"
  | "award_nomination_receipt"
  | "award_selection"
  | "internship_application"
  | "internship_selection"
  | "workshop_registration"
  | "payment_confirmation"
  | "refund_confirmation"
  | "certificate_issuance"
  | "certificate_replacement"
  | "support_acknowledgement";

export const EMAIL_TEMPLATE_TITLES: Record<EmailTemplateKey, string> = {
  welcome: "Welcome to GIRSD",
  email_verification: "Verify your email address",
  password_recovery: "Reset your GIRSD password",
  registration_success: "Registration confirmed",
  conference_ticket: "Your GIRSD conference ticket",
  paper_submission_receipt: "Research paper submission received",
  review_decision: "Peer-review decision update",
  course_enrolment: "Executive course enrolment confirmed",
  course_completion: "Course completion confirmed",
  membership_approval: "GIRSD membership approved",
  membership_renewal_reminder: "Membership renewal reminder",
  membership_expiry: "GIRSD membership expired",
  award_nomination_receipt: "GIRSD Global Awards nomination received",
  award_selection: "GIRSD Global Awards selection notice",
  internship_application: "Internship application received",
  internship_selection: "Internship selection notice",
  workshop_registration: "Workshop registration confirmed",
  payment_confirmation: "Payment receipt",
  refund_confirmation: "Refund confirmation",
  certificate_issuance: "Your GIRSD digital certificate is ready",
  certificate_replacement: "Replacement digital certificate issued",
  support_acknowledgement: "We have received your enquiry",
};

export function renderBrandedEmail(
  key: EmailTemplateKey,
  params: { recipientName: string; bodyHtml: string; ctaLabel?: string; ctaUrl?: string }
): { subject: string; html: string } {
  const title = EMAIL_TEMPLATE_TITLES[key];
  const safeName = params.recipientName.replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const ctaBlock =
    params.ctaLabel && params.ctaUrl
      ? `<p style="margin:24px 0"><a href="${params.ctaUrl}" style="background:#C49A43;color:#071B33;padding:12px 22px;text-decoration:none;font-weight:700;border-radius:6px;display:inline-block">${params.ctaLabel}</a></p>`
      : "";

  const html = `<!doctype html>
<html lang="en">
<body style="margin:0;padding:24px;background:#FAF9F6;font-family:Inter,Arial,sans-serif;color:#182536">
  <div style="max-width:600px;margin:0 auto;background:#FFFFFF;border:1px solid #E5E7EB;border-radius:10px;overflow:hidden">
    <div style="background:#071B33;padding:20px 24px;border-bottom:3px solid #C49A43">
      <p style="margin:0;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#E8C980;font-weight:700">GIRSD · United Kingdom</p>
      <h1 style="margin:6px 0 0;font-size:20px;color:#FFFFFF;font-family:Georgia,serif">${title}</h1>
    </div>
    <div style="padding:24px;font-size:14px;line-height:1.6">
      <p>Dear ${safeName},</p>
      ${params.bodyHtml}
      ${ctaBlock}
    </div>
    <div style="background:#FAF9F6;padding:16px 24px;font-size:11px;color:#526174;border-top:1px solid #E5E7EB">
      Global Innovation for Research and Skills Development (GIRSD) · Trading name of Q Tech Private Ltd (Company No. 15754767) · www.globalrsd.co.uk
    </div>
  </div>
</body>
</html>`;

  return { subject: `${title} — GIRSD`, html };
}

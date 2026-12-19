# Certificate Security & Privacy Controls

- **Unpredictable Tokens**: `generateVerificationToken()` uses `crypto.randomBytes(16).toString("hex")` so QR verification URLs cannot be enumerated sequentially.
- **Minimum Public Data**: `sanitizePublicCertificate()` strips `user_id`, `email`, `pdf_storage_path`, and internal hashes before returning verification responses.
- **Search Engine Exclusion**: `/verify/[token]` sets `robots: { index: false, follow: false }`.
- **RLS**: `public.certificates` and all 9 supporting tables enable Row Level Security; authenticated users can select only rows where `auth.uid() = user_id`.
- **Accreditation Gate**: `canShowAccreditationOnCertificate()` blocks CPD credit display unless `accreditation_snapshot.status === "approved"`.

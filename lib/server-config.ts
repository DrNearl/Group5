const SAMPLE_SECRET_VALUES = new Set([
  "vlu-lab-barcode-secret-key-2026-super-secure",
  "vlu-lab-qr-secret-2026-vanlang",
  "vlu_lab_dynamic_qr_secret_key_2026",
  "vlu_lab_personal_qr_hmac_secret_2026",
]);

export type SecuritySecretName = "JWT_SECRET" | "QR_JWT_SECRET";

export function getSecuritySecret(name: SecuritySecretName): string {
  const value = process.env[name]?.trim();
  const normalized = value?.toLowerCase() ?? "";
  const looksLikePlaceholder = /^(change|replace|your|example|sample)[-_ ]/i.test(value ?? "");

  if (
    !value ||
    value.length < 32 ||
    SAMPLE_SECRET_VALUES.has(normalized) ||
    looksLikePlaceholder
  ) {
    throw new Error(
      `[SECURITY CONFIG] ${name} must be set to a unique random value of at least 32 characters. Generate a new secret; do not use .env.example values.`
    );
  }

  return value;
}

export function validateSecurityEnvironment(): void {
  const jwtSecret = getSecuritySecret("JWT_SECRET");
  const qrSecret = getSecuritySecret("QR_JWT_SECRET");

  if (jwtSecret === qrSecret) {
    throw new Error("[SECURITY CONFIG] JWT_SECRET and QR_JWT_SECRET must be different values.");
  }
}

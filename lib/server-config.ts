const SAMPLE_JWT_SECRETS = new Set([
  "vlu-lab-barcode-secret-key-2026-super-secure",
]);

export function getSessionSigningSecret(): string {
  const value = process.env.JWT_SECRET?.trim();
  const normalized = value?.toLowerCase() ?? "";
  const looksLikePlaceholder = /^(change|replace|your|example|sample)[-_ ]/i.test(value ?? "");

  if (!value || value.length < 32 || SAMPLE_JWT_SECRETS.has(normalized) || looksLikePlaceholder) {
    throw new Error(
      "[SECURITY CONFIG] JWT_SECRET must be a unique random value with at least 32 characters."
    );
  }

  return value;
}

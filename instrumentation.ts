export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;

  const { validateSecurityEnvironment } = await import("./lib/server-config");
  validateSecurityEnvironment();
}

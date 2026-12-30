export async function hashPin(pin: string) {
  const data = new TextEncoder().encode(pin);
  const buffer = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(buffer)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

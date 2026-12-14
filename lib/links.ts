export function webLink(value?: string) {
  if (!value) return;
  try {
    const url = new URL(value);
    if (url.username || url.password) return;
    if (url.protocol === "https:" || url.protocol === "http:") return url.href;
  } catch {
    return;
  }
}

export function socialLinks(socials: Record<string, string>) {
  return Object.entries(socials).flatMap(([label, value]) => {
    const href = webLink(value);
    return href ? [{ label, href }] : [];
  });
}

export function emailAddress(value: string) {
  const address = value.trim();
  return /^[^\s@?#&]+@[^\s@?#&]+\.[^\s@?#&]+$/.test(address)
    ? address
    : undefined;
}

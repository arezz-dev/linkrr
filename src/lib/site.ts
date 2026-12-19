export const SITE_DOMAIN =
  process.env.NEXT_PUBLIC_SITE_DOMAIN || "linkrr.eu.org";

export const SITE_ORIGIN = `https://${SITE_DOMAIN}`;

export function formatProfileDomainUrl(username: string): string {
  return `${SITE_DOMAIN}/${username}`;
}

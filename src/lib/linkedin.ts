/**
 * Zero-OAuth URL-based LinkedIn deep-link builders.
 */

export function buildLinkedInFeedPostUrl(text: string): string {
  const params = new URLSearchParams({
    shareActive: "true",
    mini: "true",
    text: text.trim(),
  });
  return `https://www.linkedin.com/feed/?${params.toString()}`;
}

export function buildLinkedInOffsiteShareUrl(url: string): string {
  const params = new URLSearchParams({ url: url.trim() });
  return `https://www.linkedin.com/sharing/share-offsite/?${params.toString()}`;
}

export function buildLinkedInAddProjectUrl(): string {
  return "https://www.linkedin.com/in/me/edit/forms/project/new/";
}

export function buildLinkedInAddCertificateUrl(input: {
  name: string;
  organizationName: string;
  issueYear?: number | null;
  issueMonth?: number | null;
  certId?: string | null;
  certUrl?: string | null;
}): string {
  const params = new URLSearchParams({
    startTask: "CERTIFICATION_NAME",
    name: input.name.trim(),
    organizationName: input.organizationName.trim(),
  });

  if (input.issueYear) params.set("issueYear", String(input.issueYear));
  if (input.issueMonth && input.issueMonth >= 1 && input.issueMonth <= 12) {
    params.set("issueMonth", String(input.issueMonth));
  }
  if (input.certId?.trim()) params.set("certId", input.certId.trim());
  if (input.certUrl?.trim()) params.set("certUrl", input.certUrl.trim());

  return `https://www.linkedin.com/profile/add?${params.toString()}`;
}

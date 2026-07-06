import "server-only";

export function businessCacheTag(businessId: string): string {
  return `business:${businessId}`;
}

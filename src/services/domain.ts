import dns from "node:dns/promises";

// Function to validate domain format
export function isValidDomain(domain: string): boolean {
  const domainRegex =
    /^(?!:\/\/)([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}$/;

  return domainRegex.test(domain);
}


export async function getDomainIP(
  domain: string
): Promise<string | null> {
  try {
    const result = await dns.lookup(domain);

    return result.address;
  } catch {
    return null;
  }
}

// get public IP address of the server
export async function getPublicIP(): Promise<string | null> {
  try {
    const response = await fetch(
      "https://ifconfig.me/ip"
    );

    const ip = await response.text();

    return ip.trim();
  } catch {
    return null;
  }
}
import { execa } from "execa";

export async function setupSSL(
  domain: string,
  email: string
) {
  await execa(
    "sudo",
    [
      "certbot",
      "--nginx",
      "-d",
      domain,
      "--non-interactive",
      "--agree-tos",
      "-m",
      email,
      "--redirect",
    ],
    {
      stdio: "inherit",
    }
  );
}
import { execa } from "execa";

export async function installPackage( packageName: string) {
  await execa(
    "sudo",
    ["apt", "install", packageName, "-y"],
    {
      stdio: "inherit",
    }
  );
}
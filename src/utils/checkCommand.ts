import { execa } from "execa";

// Function to check if a command exists in the system
export async function commandExists(command: string) {
  try {
    await execa("which", [command]);
    return true;
  } catch {
    return false;
  }
}


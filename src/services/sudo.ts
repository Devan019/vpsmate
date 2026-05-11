// ask for password

import { execa } from "execa";

export async function requestSudoAccess() {
  await execa("sudo", ["-v"], {
    stdio: "inherit",
  });
}
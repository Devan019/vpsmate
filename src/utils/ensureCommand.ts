import inquirer from "inquirer";
import chalk from "chalk";
import ora from "ora";

import { commandExists } from "./checkCommand.js"
import { installPackage } from "../services/system.js";


// Function to ensure a command exists, if not prompt to install the required package
export async function ensureCommand(
  command: string,
  packageName: string
) {
  //1. check if command exists
  const exists = await commandExists(command);

  //2. if exits then return
  if (exists) return;

  //3. if not exists, ask to install
  const { install } = await inquirer.prompt([
    {
      type: "confirm",
      name: "install",
      message: `${command} is required. Install it now?`,
      default: true,
    },
  ]);

  //4. if user agrees to install, then install the package
  if (!install) {
    console.log(
      chalk.red(`Cannot continue without ${command}`)
    );

    process.exit(1);
  }

  const spinner = ora(
    `Installing ${packageName}...`
  ).start();

  //5. install the package
  await installPackage(packageName);

  //6. see success message
  spinner.succeed(`${packageName} installed`);
}
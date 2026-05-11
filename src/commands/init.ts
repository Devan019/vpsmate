import inquirer from "inquirer";
import chalk from "chalk";
import ora from "ora";
import os from "node:os";

import { isPortRunning } from "../services/port.js";

import {
  getDomainIP,
  isValidDomain,
} from "../services/domain.js";

import { getPublicIP } from "../services/ip.js";

import { ensureCommand } from "../utils/ensureCommand.js";

import {
  enableSite,
  generateNginxConfig,
  reloadNginx,
  removeDefaultNginxSite,
  testNginxConfig,
  writeNginxConfig,
} from "../services/ngnix.js";

import { requestSudoAccess } from "../services/sudo.js";

import { setupSSL } from "../services/certbot.js";

import { installPackage } from "../services/system.js";

// init command to setup configuration
export default async function initCommand(
  options: { dev?: boolean }
) {
  // 1. Check OS
  if (os.platform() !== "linux") {
    console.log(
      chalk.red(
        "❌ VPSMate only supports Linux-based VPS"
      )
    );

    process.exit(1);
  }

  const major = Number(process.versions.node.split(".")[0]);

  if (major < 20) {
    console.log(
      chalk.red(
        "VPSMate requires Node.js 20+"
      )
    );

    process.exit(1);
  }


  console.log(chalk.cyan("\n🚀 VPSMate Setup\n"));

  // 2. Request sudo access
  console.log(
    chalk.yellow(
      "\nVPSMate requires sudo access to configure nginx and SSL.\n"
    )
  );

  await requestSudoAccess();

  // 3. Ask user inputs
  const answers = await inquirer.prompt([
    {
      type: "input",
      name: "domain",
      message: "Enter your domain:",

      validate(input: string) {
        if (!isValidDomain(input)) {
          return "Enter a valid domain (example.com)";
        }

        return true;
      },
    },

    {
      type: "input",
      name: "port",
      message: "Enter your app port:",
    },

    {
      type: "input",
      name: "email",
      message: "Enter your email for SSL:",
    },
  ]);

  // 4. Validate DNS only in production mode
  if (!options.dev) {
    const dnsSpinner = ora(
      "Validating domain..."
    ).start();

    const domainIP = await getDomainIP(
      answers.domain
    );

    const publicIP = await getPublicIP();

    if (!domainIP) {
      dnsSpinner.fail(
        "Could not resolve domain IP"
      );

      process.exit(1);
    }

    if (!publicIP) {
      dnsSpinner.fail(
        "Could not detect VPS public IP"
      );

      process.exit(1);
    }

    if (domainIP !== publicIP) {
      dnsSpinner.fail(
        `Domain points to ${domainIP}, but this VPS IP is ${publicIP}`
      );

      process.exit(1);
    }

    dnsSpinner.succeed(
      "Domain points to this VPS"
    );
  }

  // 5. Validate application port
  const portSpinner = ora(
    "Checking application..."
  ).start();

  const running = await isPortRunning(
    answers.port
  );

  if (!running) {
    portSpinner.fail(
      `No app responding on port ${answers.port}`
    );

    process.exit(1);
  }

  portSpinner.succeed(
    `Service detected on port ${answers.port}`
  );

  console.log(
    chalk.green("\n✅ Configuration Valid\n")
  );

  // 6. Ensure nginx installed
  await ensureCommand("nginx", "nginx");

  // 7. Configure nginx
  const nginxSpinner = ora(
    "Configuring nginx..."
  ).start();

  try {
    //generate ngnix config  in json
    const config = generateNginxConfig(
      answers.domain,
      answers.port
    );


    //write in file
    await writeNginxConfig(
      answers.domain,
      config
    );

    //build enable sites
    await enableSite(answers.domain);

    //remove default one
    await removeDefaultNginxSite();

    //test new one
    await testNginxConfig();

    //reload 
    await reloadNginx();

    nginxSpinner.succeed(
      "Nginx reverse proxy configured"
    );
  } catch (error) {
    nginxSpinner.fail(
      "Failed to configure nginx"
    );

    console.error(error);

    process.exit(1);
  }

  // 8. Skip SSL in dev mode
  if (options.dev) {
    console.log(
      chalk.yellow(
        "\n⚠ SSL setup skipped in development mode\n"
      )
    );

    return;
  }

  // 9. Ensure certbot installed
  await ensureCommand(
    "certbot",
    "certbot"
  );

  //install certbot nginx plugin
  await installPackage(
    "python3-certbot-nginx"
  );

  // 10. Configure SSL
  const sslSpinner = ora(
    "Configuring SSL..."
  ).start();

  try {
    //setyp ssl 
    await setupSSL(
      answers.domain,
      answers.email
    );

    sslSpinner.succeed(
      "HTTPS enabled successfully"
    );
  } catch (error) {
    sslSpinner.fail(
      "SSL setup failed"
    );

    console.error(error);

    process.exit(1);
  }

  // 11. Final success output
  console.log(
    chalk.green("\n🎉 VPSMate Setup Complete\n")
  );

  console.log(
    chalk.cyan(
      `🌐 https://${answers.domain}\n`
    )
  );
}
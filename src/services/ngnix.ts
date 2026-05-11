import { execa } from "execa";
import fs from "node:fs/promises";

//write confing file for ngnix
export function generateNginxConfig(
  domain: string,
  port: string
) {
  return `
server {
    listen 80;
    server_name ${domain};

    location / {
        proxy_pass http://localhost:${port};

        proxy_http_version 1.1;

        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';

        proxy_set_header Host $host;

        proxy_cache_bypass $http_upgrade;
    }
}
`;
}

//write the config to the file

export async function writeNginxConfig(
  domain: string,
  config: string
) {
  //add tmp path 
  const tempPath = `/tmp/${domain}`;

  //add content on that config file
  await fs.writeFile(tempPath, config);

  //move that file to nginx config path
  await execa(
    "sudo",
    [
      "mv",
      tempPath,
      `/etc/nginx/sites-available/${domain}`,
    ],
    {
      stdio: "inherit",
    }
  );
}


//enable the site by creating a symbolic link to sites-enabled
export async function enableSite(
  domain: string
) {
  await execa(
    "sudo",
    [
      "ln",
      "-s",
      `/etc/nginx/sites-available/${domain}`,
      `/etc/nginx/sites-enabled/${domain}`,
    ],
    {
      stdio: "inherit",
    }
  );
}

//test the ngnix config
export async function testNginxConfig() {
  await execa(
    "sudo",
    ["nginx", "-t"],
    {
      stdio: "inherit",
    }
  );
}

//reload the ngnix to apply the changes
export async function reloadNginx() {
  await execa(
    "sudo",
    ["systemctl", "reload", "nginx"],
    {
      stdio: "inherit",
    }
  );
}

//remove default nginx config
export async function removeDefaultNginxSite() {
  try {
    await execa(
      "sudo",
      [
        "rm",
        "-f",
        "/etc/nginx/sites-enabled/default",
      ],
      {
        stdio: "inherit",
      }
    );
  } catch {}
}
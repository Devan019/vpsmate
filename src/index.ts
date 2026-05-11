#!/usr/bin/env node

import { Command } from "commander";
import initCommand from "./commands/init.js";

//create new cli 
const program = new Command();

//add commands to the cli
program
  .name("vpsmate")
  .description("Automatic SSL + Nginx setup for VPS deployments")
  .version("1.0.0");

//init command 
program
  .command("init")
  .option("--dev", "Run in development mode")
  .action(initCommand);

program.parse();
#!/usr/bin/env node

import { Command } from 'commander';
import inquirer from 'inquirer';
import ora from 'ora';
import chalk from 'chalk';
import { DiagramCompilerSDK } from './sdk';
import { readFileSync, writeFileSync } from 'fs';
import { join } from 'path';

const program = new Command();

// Global options
program
  .name('dcp')
  .description('Diagram Compiler Platform CLI')
  .version('1.0.0')
  .option('-u, --url <url>', 'API base URL', 'http://localhost:8080')
  .option('-k, --api-key <key>', 'API key for authentication');

// Login command
program
  .command('login')
  .description('Authenticate with the platform')
  .action(async (options) => {
    const answers = await inquirer.prompt([
      { type: 'input', name: 'email', message: 'Email:' },
      { type: 'password', name: 'password', message: 'Password:' },
    ]);

    const spinner = ora('Authenticating...').start();
    try {
      const sdk = new DiagramCompilerSDK({ baseURL: options.url });
      const result = await sdk.login(answers.email, answers.password);
      console.log(chalk.green('✓ Authentication successful'));
      console.log(chalk.blue('Token:'), result.token);
    } catch (error) {
      spinner.fail('Authentication failed');
      console.error(chalk.red('Error:'), error);
      process.exit(1);
    }
  });

// Project commands
const projectCmd = program
  .command('project')
  .description('Manage projects');

projectCmd
  .command('create')
  .description('Create a new project')
  .option('-n, --name <name>', 'Project name')
  .option('-d, --description <description>', 'Project description')
  .action(async (options) => {
    const answers = await inquirer.prompt([
      { type: 'input', name: 'name', message: 'Project name:', default: options.name },
      { type: 'input', name: 'description', message: 'Description:', default: options.description },
    ]);

    const spinner = ora('Creating project...').start();
    try {
      const sdk = new DiagramCompilerSDK({ baseURL: program.opts().url });
      const project = await sdk.createProject(answers.name, answers.description);
      spinner.succeed('Project created successfully');
      console.log(chalk.blue('Project ID:'), project.id);
    } catch (error) {
      spinner.fail('Failed to create project');
      console.error(chalk.red('Error:'), error);
      process.exit(1);
    }
  });

projectCmd
  .command('list')
  .description('List all projects')
  .action(async () => {
    const spinner = ora('Fetching projects...').start();
    try {
      const sdk = new DiagramCompilerSDK({ baseURL: program.opts().url });
      const projects = await sdk.listProjects();
      spinner.succeed('Projects fetched successfully');
      
      if (projects.length === 0) {
        console.log(chalk.yellow('No projects found'));
        return;
      }

      console.table(projects.map(p => ({
        ID: p.id,
        Name: p.name,
        Description: p.description || '',
        Created: new Date(p.createdAt).toLocaleDateString(),
      })));
    } catch (error) {
      spinner.fail('Failed to fetch projects');
      console.error(chalk.red('Error:'), error);
      process.exit(1);
    }
  });

// Run commands
const runCmd = program
  .command('run')
  .description('Manage diagram compilation runs');

runCmd
  .command('submit')
  .description('Submit a new compilation run')
  .requiredOption('-f, --file <file>', 'Prompt XML file path')
  .requiredOption('-p, --project <projectId>', 'Project ID')
  .requiredOption('-t, --target <target>', 'Target tool (BPMN or DRAWIO)')
  .requiredOption('-m, --mode <mode>', 'Mode (strict or creative)')
  .action(async (options) => {
    const spinner = ora('Submitting run...').start();
    try {
      const sdk = new DiagramCompilerSDK({ baseURL: program.opts().url });
      const result = await sdk.submitRunFromFile(
        options.project,
        options.file,
        options.target,
        options.mode
      );
      spinner.succeed('Run submitted successfully');
      console.log(chalk.blue('Run ID:'), result.runId);
    } catch (error) {
      spinner.fail('Failed to submit run');
      console.error(chalk.red('Error:'), error);
      process.exit(1);
    }
  });

runCmd
  .command('status')
  .description('Get run status')
  .requiredOption('-i, --id <runId>', 'Run ID')
  .action(async (options) => {
    const spinner = ora('Fetching run status...').start();
    try {
      const sdk = new DiagramCompilerSDK({ baseURL: program.opts().url });
      const status = await sdk.getRunStatus(options.id);
      spinner.succeed('Run status fetched');
      
      console.log(chalk.blue('Status:'), status.status);
      console.log(chalk.blue('Created:'), new Date(status.createdAt).toLocaleString());
      if (status.completedAt) {
        console.log(chalk.blue('Completed:'), new Date(status.completedAt).toLocaleString());
      }
      if (status.usage) {
        console.log(chalk.blue('Usage:'), status.usage);
      }
    } catch (error) {
      spinner.fail('Failed to fetch run status');
      console.error(chalk.red('Error:'), error);
      process.exit(1);
    }
  });

runCmd
  .command('download')
  .description('Download run artifacts')
  .requiredOption('-i, --id <runId>', 'Run ID')
  .option('-o, --output <file>', 'Output file path')
  .action(async (options) => {
    const spinner = ora('Fetching run status...').start();
    try {
      const sdk = new DiagramCompilerSDK({ baseURL: program.opts().url });
      const status = await sdk.getRunStatus(options.id);
      
      if (status.status !== 'completed') {
        spinner.fail('Run is not completed yet');
        console.log(chalk.yellow('Current status:'), status.status);
        return;
      }

      if (!status.output) {
        spinner.fail('No output available for this run');
        return;
      }

      spinner.text = 'Downloading artifact...';
      const artifactUrl = await sdk.getArtifactUrl(status.output);
      const artifact = await sdk.downloadArtifact(status.output);
      
      const outputPath = options.output || `artifact_${options.id}.${status.status === 'completed' ? 'bpmn' : 'xml'}`;
      writeFileSync(outputPath, artifact);
      
      spinner.succeed('Artifact downloaded successfully');
      console.log(chalk.blue('Saved to:'), outputPath);
    } catch (error) {
      spinner.fail('Failed to download artifact');
      console.error(chalk.red('Error:'), error);
      process.exit(1);
    }
  });

// Parse command line arguments
program.parse();

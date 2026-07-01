#!/usr/bin/env node

/**
 * Database seeding script for Diagram Compiler Platform
 * Creates test users, projects, and sample data
 */

const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  try {
    // Create test user
    const user = await prisma.user.upsert({
      where: { email: 'test@example.com' },
      update: {},
      create: {
        email: 'test@example.com',
        name: 'Test User',
        role: 'admin',
        organizationId: 'org-123',
      },
    });

    console.log('✅ Created test user:', user.email);

    // Create test project
    const project = await prisma.project.upsert({
      where: { id: 'project-123' },
      update: {},
      create: {
        id: 'project-123',
        name: 'Sample Project',
        description: 'A sample project for testing',
        organizationId: 'org-123',
        userId: user.id,
      },
    });

    console.log('✅ Created test project:', project.name);

    // Create sample run
    const run = await prisma.run.create({
      data: {
        id: 'run-123',
        projectId: project.id,
        userId: user.id,
        status: 'completed',
        targetTool: 'BPMN',
        mode: 'strict',
        promptXml: `<diagramPrompt version="1.0">
          <meta>
            <title>Sample Process</title>
            <description>A simple business process</description>
          </meta>
          <creativity>
            <mode>strict</mode>
          </creativity>
          <standards>
            <targetTool>BPMN</targetTool>
          </standards>
          <userText format="plain">Start with user login, validate credentials, show dashboard if valid, show error if invalid, end process.</userText>
        </diagramPrompt>`,
        output: 'artifact-123',
        usage: {
          tokens: 1500,
          cost: 0.03,
          duration: 5000,
        },
      },
    });

    console.log('✅ Created sample run:', run.id);

    // Create sample artifact
    const artifact = await prisma.artifact.create({
      data: {
        id: 'artifact-123',
        runId: run.id,
        type: 'diagram',
        format: 'BPMN',
        url: 'http://localhost:9000/artifacts/artifact-123',
        size: 2048,
        checksum: 'sha256:abc123...',
      },
    });

    console.log('✅ Created sample artifact:', artifact.id);

    console.log('🎉 Database seeding completed successfully!');
    console.log('');
    console.log('Test credentials:');
    console.log('  Email: test@example.com');
    console.log('  Project ID: project-123');
    console.log('  Run ID: run-123');

  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();

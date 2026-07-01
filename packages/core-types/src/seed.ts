import { PrismaClient } from './generated/prisma';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create dev user
  const user = await prisma.user.upsert({
    where: { email: 'dev@diagram-compiler.com' },
    update: {},
    create: {
      email: 'dev@diagram-compiler.com',
      name: 'Development User',
    },
  });

  console.log('✅ Created dev user:', user.email);

  // Create sample project
  const project = await prisma.project.upsert({
    where: { id: 'dev-project' },
    update: {},
    create: {
      id: 'dev-project',
      name: 'Development Project',
      orgId: 'dev-org',
    },
  });

  console.log('✅ Created sample project:', project.name);

  // Create sample run
  const run = await prisma.run.upsert({
    where: { id: 'sample-run' },
    update: {},
    create: {
      id: 'sample-run',
      projectId: project.id,
      mode: 'strict',
      targetTool: 'BPMN',
      status: 'completed',
      promptXml: '<?xml version="1.0"?><diagramPrompt version="1.0"><meta><targetTool>BPMN</targetTool></meta><userText>Sample prompt</userText></diagramPrompt>',
      usageJson: {
        tokens: 100,
        cost: 0.01,
        duration: 5000,
      },
      finishedAt: new Date(),
    },
  });

  console.log('✅ Created sample run:', run.id);

  // Create sample artifact
  const artifact = await prisma.artifact.upsert({
    where: { id: 'sample-artifact' },
    update: {},
    create: {
      id: 'sample-artifact',
      runId: run.id,
      kind: 'bpmn',
      url: 'http://localhost:9000/dcp-artifacts/sample.bpmn',
      sha256: 'sample-hash',
      size: 1024,
    },
  });

  console.log('✅ Created sample artifact:', artifact.id);

  // Create sample report
  const report = await prisma.report.upsert({
    where: { id: 'sample-report' },
    update: {},
    create: {
      id: 'sample-report',
      runId: run.id,
      type: 'validation',
      summaryJson: {
        passed: true,
        warnings: [],
        errors: [],
      },
    },
  });

  console.log('✅ Created sample report:', report.id);

  console.log('🎉 Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });


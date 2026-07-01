import { z } from 'zod';

// Base types
export const TargetToolSchema = z.enum(['BPMN', 'DRAWIO']);
export const ModeSchema = z.enum(['strict', 'creative']);
export const RunStatusSchema = z.enum(['pending', 'running', 'completed', 'failed', 'cancelled']);
export const ValidationLevelSchema = z.enum(['basic', 'strict', 'enterprise']);
export const TextFormatSchema = z.enum(['plain', 'markdown', 'html']);
export const OrientationSchema = z.enum(['horizontal', 'vertical', 'auto']);

// Request schemas
export const RunRequestSchema = z.object({
  projectId: z.string().uuid(),
  targetTool: TargetToolSchema,
  mode: ModeSchema,
  promptXml: z.string().min(1),
  llmProfile: z.string().optional(),
  metadata: z.record(z.any()).optional(),
});

export const ProjectCreateSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  organizationId: z.string().uuid().optional(),
});

export const ProjectUpdateSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  description: z.string().max(500).optional(),
});

// Response schemas
export const RunStatusSchema = z.object({
  runId: z.string().uuid(),
  status: RunStatusSchema,
  output: z.string().optional(),
  reports: z.array(z.string()).optional(),
  usage: z.object({
    tokens: z.number().optional(),
    cost: z.number().optional(),
    duration: z.number().optional(),
  }).optional(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  completedAt: z.string().datetime().optional(),
});

export const ArtifactSchema = z.object({
  id: z.string().uuid(),
  runId: z.string().uuid(),
  type: z.string(),
  format: z.string(),
  url: z.string().url(),
  size: z.number(),
  checksum: z.string(),
  createdAt: z.string().datetime(),
});

export const ReportSchema = z.object({
  id: z.string().uuid(),
  runId: z.string().uuid(),
  type: z.string(),
  level: ValidationLevelSchema,
  status: z.enum(['pass', 'warn', 'fail']),
  message: z.string(),
  details: z.record(z.any()).optional(),
  createdAt: z.string().datetime(),
});

export const ProjectSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  description: z.string().optional(),
  organizationId: z.string().uuid().optional(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export const UserSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  name: z.string(),
  role: z.enum(['admin', 'user', 'viewer']),
  organizationId: z.string().uuid().optional(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

// Prompt XML schemas
export const PromptMetaSchema = z.object({
  title: z.string().optional(),
  description: z.string().optional(),
  tags: z.array(z.string()).optional(),
});

export const PromptCreativitySchema = z.object({
  mode: ModeSchema,
  temperature: z.number().min(0).max(2).optional(),
  allowedAugmentations: z.array(z.string()).optional(),
});

export const PromptStandardsSchema = z.object({
  targetTool: TargetToolSchema,
  compliance: z.array(z.string()).optional(),
  validation: z.object({
    level: ValidationLevelSchema.optional(),
    rules: z.array(z.string()).optional(),
  }).optional(),
});

export const PromptContextSchema = z.object({
  domain: z.string().optional(),
  industry: z.string().optional(),
  organization: z.string().optional(),
  references: z.array(z.string()).optional(),
});

export const PromptNotationSchema = z.object({
  style: z.string().optional(),
  layout: z.object({
    grid: z.boolean().optional(),
    spacing: z.number().optional(),
    orientation: OrientationSchema.optional(),
  }).optional(),
  colors: z.object({
    primary: z.string().optional(),
    secondary: z.string().optional(),
    accent: z.string().optional(),
  }).optional(),
});

export const PromptUserTextSchema = z.object({
  content: z.string(),
  format: TextFormatSchema.default('plain'),
});

export const DiagramPromptSchema = z.object({
  version: z.literal('1.0'),
  meta: PromptMetaSchema,
  creativity: PromptCreativitySchema,
  standards: PromptStandardsSchema,
  context: PromptContextSchema.optional(),
  notation: PromptNotationSchema.optional(),
  userText: PromptUserTextSchema,
});

// API Response schemas
export const ApiResponseSchema = z.object({
  success: z.boolean(),
  data: z.any().optional(),
  error: z.object({
    code: z.string(),
    message: z.string(),
    details: z.any().optional(),
  }).optional(),
  meta: z.object({
    timestamp: z.string().datetime(),
    requestId: z.string().uuid(),
  }).optional(),
});

export const PaginatedResponseSchema = z.object({
  data: z.array(z.any()),
  pagination: z.object({
    page: z.number(),
    limit: z.number(),
    total: z.number(),
    totalPages: z.number(),
  }),
});

// Type exports
export type RunRequest = z.infer<typeof RunRequestSchema>;
export type RunStatus = z.infer<typeof RunStatusSchema>;
export type Artifact = z.infer<typeof ArtifactSchema>;
export type Report = z.infer<typeof ReportSchema>;
export type Project = z.infer<typeof ProjectSchema>;
export type User = z.infer<typeof UserSchema>;
export type DiagramPrompt = z.infer<typeof DiagramPromptSchema>;
export type ApiResponse<T = any> = z.infer<typeof ApiResponseSchema> & { data?: T };
export type PaginatedResponse<T = any> = z.infer<typeof PaginatedResponseSchema> & { data: T[] };

// Validation helpers
export const validateRunRequest = (data: unknown) => RunRequestSchema.parse(data);
export const validateDiagramPrompt = (data: unknown) => DiagramPromptSchema.parse(data);
export const validateProjectCreate = (data: unknown) => ProjectCreateSchema.parse(data);
export const validateProjectUpdate = (data: unknown) => ProjectUpdateSchema.parse(data);

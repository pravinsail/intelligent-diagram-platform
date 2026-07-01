import { Injectable, Logger } from '@nestjs/common';
import { Project, ProjectCreateSchema, ProjectUpdateSchema } from '@diagram-compiler/core-types';

@Injectable()
export class ProjectService {
  private readonly logger = new Logger(ProjectService.name);
  private projects: Project[] = [];

  async createProject(data: any): Promise<Project> {
    this.logger.debug('Creating project', data);
    
    const validatedData = ProjectCreateSchema.parse(data);
    const project: Project = {
      id: this.generateId(),
      name: validatedData.name,
      description: validatedData.description,
      organizationId: validatedData.organizationId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.projects.push(project);
    return project;
  }

  async getProject(id: string): Promise<Project | null> {
    return this.projects.find(p => p.id === id) || null;
  }

  async listProjects(): Promise<Project[]> {
    return this.projects;
  }

  async updateProject(id: string, data: any): Promise<Project | null> {
    const project = this.projects.find(p => p.id === id);
    if (!project) return null;

    const validatedData = ProjectUpdateSchema.parse(data);
    Object.assign(project, validatedData, { updatedAt: new Date().toISOString() });
    
    return project;
  }

  async deleteProject(id: string): Promise<boolean> {
    const index = this.projects.findIndex(p => p.id === id);
    if (index === -1) return false;
    
    this.projects.splice(index, 1);
    return true;
  }

  private generateId(): string {
    return Math.random().toString(36).substr(2, 9);
  }
}

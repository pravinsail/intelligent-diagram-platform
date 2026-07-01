import { Controller, Get, Post, Put, Delete, Body, Param } from '@nestjs/common';
import { ProjectService } from './project.service';
import { Project } from '@diagram-compiler/core-types';

@Controller('projects')
export class ProjectController {
  constructor(private readonly projectService: ProjectService) {}

  @Post()
  async createProject(@Body() data: any): Promise<Project> {
    return this.projectService.createProject(data);
  }

  @Get()
  async listProjects(): Promise<Project[]> {
    return this.projectService.listProjects();
  }

  @Get(':id')
  async getProject(@Param('id') id: string): Promise<Project | null> {
    return this.projectService.getProject(id);
  }

  @Put(':id')
  async updateProject(@Param('id') id: string, @Body() data: any): Promise<Project | null> {
    return this.projectService.updateProject(id, data);
  }

  @Delete(':id')
  async deleteProject(@Param('id') id: string): Promise<{ success: boolean }> {
    const success = await this.projectService.deleteProject(id);
    return { success };
  }
}

import { NotFoundException } from "@/shared/common/app-error";
import { CloudinaryService } from "@/shared/services/cloudinary.service";
import { projectRepository, ProjectRepository } from "./project.repository";
import { ProjectListDetailResponseType, ProjectPatchSchemaType, ProjectQuerySchemaType, ProjectRequestType, ProjectResponseType } from "./project.type";

export class ProjectService {
  constructor(private readonly projectRepository: ProjectRepository) {}

  async createProject(data: ProjectRequestType): Promise<ProjectResponseType> {
    return this.projectRepository.createProject(data);
  }

  async getProjects(query: ProjectQuerySchemaType) {
    return this.projectRepository.getProjects(query);
  }

  async deleteProject(id: number) {
    const existing = await this.projectRepository.getProjectById(id);
    const deleted = await this.projectRepository.deleteProject(id);
    if (existing) {
      await CloudinaryService.deleteRecordMedia(existing);
    }
    return deleted;
  }

  async getProjectByIds(ids: number[]): Promise<ProjectListDetailResponseType> {
    return this.projectRepository.getProjectByIds(ids);
  }

  async getProjectById(id: number): Promise<ProjectResponseType> {
    const project = await this.projectRepository.getProjectById(id);
    if (!project) {
      throw new NotFoundException(`Project with id ${id} not found`);
    }
    return project;
  }

  async updatePatchProject(id: number, data: ProjectPatchSchemaType) {
    return this.projectRepository.updatePatchProject(id, data);
  }

}

export const projectService = new ProjectService(projectRepository);

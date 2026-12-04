import type { Project, ProjectForm } from "@/entities/project";
import { getBoolean, getNumber, getString } from "./formatters";

const mapperProject = (data: Record<string, unknown>): Project => {
  return {
    id: getNumber(data.id),
    authId: getNumber(data.auth_id),
    repoGithubId: getNumber(data.repo_github_id),
    repoFullName: getString(data.repo_full_name),
    branch: getString(data.branch),
    deployCommand: getString(data.deploy_command),
    active: getBoolean(data.active, true),
    createdAt: getString(data.created_at),
    updatedAt: getString(data.updated_at),
  };
};

const projectToForm = (project: Project): ProjectForm => {
  return {
    id: project.id,
    repoGithubId: project.repoGithubId ? String(project.repoGithubId) : "",
    repoFullName: project.repoFullName,
    branch: project.branch,
    deployCommand: project.deployCommand,
    active: project.active,
  };
};

const mapToJsonCreateProject = (
  project: ProjectForm,
): Record<string, unknown> => {
  return {
    repo_github_id: Number(project.repoGithubId),
    repo_full_name: project.repoFullName.trim(),
    branch: project.branch.trim(),
    deploy_command: project.deployCommand.trim(),
    active: project.active,
  };
};

const mapToJsonUpdateProject = (
  project: ProjectForm,
  code: string,
): Record<string, unknown> => {
  const payload: Record<string, unknown> = {
    code: code.trim(),
  };

  if (project.repoFullName.trim()) {
    payload.repo_full_name = project.repoFullName.trim();
  }
  if (project.branch.trim()) {
    payload.branch = project.branch.trim();
  }
  if (project.deployCommand.trim()) {
    payload.deploy_command = project.deployCommand.trim();
  }

  return payload;
};

export {
  mapperProject,
  projectToForm,
  mapToJsonCreateProject,
  mapToJsonUpdateProject,
};

import { ref, reactive } from "vue";
import { defineStore } from "pinia";
import {
  initialProjectForm,
  type CreateProjectResult,
  type Project,
  type ProjectForm,
} from "@/entities/project";
import { initialPaginationState, type Pagination } from "@/entities/pagination";
import { useApiResult } from "@/composables/useApiResult";
import { apiAuth } from "@/services/api";
import { mapperPagination } from "@/helpers/mappers/paginated";
import {
  mapperProject,
  mapToJsonCreateProject,
  mapToJsonUpdateProject,
  projectToForm,
} from "@/helpers/mappers/project";

const useProjectStore = defineStore("project", () => {
  const { exec, loading, alertMessage } = useApiResult();
  const projects = ref<Project[]>([]);
  const currentProject = ref<Project | null>(null);
  const formProject = reactive<ProjectForm>(
    structuredClone(initialProjectForm),
  );
  const pagination = reactive<Pagination>(
    structuredClone(initialPaginationState),
  );
  const search = ref("");
  const lastWebhookSecret = ref("");

  const clearForm = () => {
    Object.assign(formProject, structuredClone(initialProjectForm));
    currentProject.value = null;
  };

  const clearWebhookSecret = () => {
    lastWebhookSecret.value = "";
  };

  const getProjects = async (customParams?: {
    page?: number;
    pageSize?: number;
    search?: string;
  }) => {
    const page = customParams?.page ?? pagination.page;
    const pageSize = customParams?.pageSize ?? pagination.pageSize;
    const searchQuery = (customParams?.search ?? search.value).trim();

    return await exec(
      () =>
        apiAuth.get("/projects", {
          params: {
            page,
            page_size: pageSize,
            ...(searchQuery ? { search: searchQuery } : {}),
          },
        }),
      {
        mapper(res) {
          const payload = res.data?.data;
          if (!payload) {
            throw new Error("Error al obtener los proyectos.");
          }
          const extractedData = Array.isArray(payload.data) ? payload.data : [];

          return {
            data: extractedData.map((item: Record<string, unknown>) =>
              mapperProject(item),
            ),
            pagination: payload.paginate
              ? mapperPagination(payload.paginate)
              : {
                  total: extractedData.length,
                  totalPages: 1,
                  page,
                  pageSize,
                },
          };
        },
        onSuccess: (data) => {
          projects.value.splice(0, projects.value.length, ...data.data);
          Object.assign(pagination, structuredClone(data.pagination));
        },
        onError: () => {},
      },
    );
  };

  const getProjectById = async (id: number) => {
    return await exec(() => apiAuth.get(`/projects/${id}`), {
      mapper(res) {
        if (!res.data?.data) {
          throw new Error("Proyecto no encontrado.");
        }
        return mapperProject(res.data.data);
      },
      onSuccess: (data) => {
        currentProject.value = data;
        Object.assign(formProject, structuredClone(projectToForm(data)));
      },
      onError: () => {},
    });
  };

  const addProject = async () => {
    return await exec(
      () => apiAuth.post("/projects", mapToJsonCreateProject(formProject)),
      {
        mapper(res): CreateProjectResult {
          if (!res.data?.data) {
            throw new Error("Error al crear el proyecto.");
          }

          return {
            project: mapperProject(res.data.data),
            webhookSecret:
              typeof res.data.webhook_secret === "string"
                ? res.data.webhook_secret
                : "",
          };
        },
        onSuccess: (data) => {
          projects.value.unshift(data.project);
          lastWebhookSecret.value = data.webhookSecret;
          currentProject.value = data.project;
          Object.assign(formProject, structuredClone(initialProjectForm));
        },
        onError: () => {},
      },
    );
  };

  const updateProject = async (id: number, code: string) => {
    return await exec(
      () =>
        apiAuth.patch(
          `/projects/${id}`,
          mapToJsonUpdateProject(formProject, code),
        ),
      {
        mapper(res) {
          return res.data?.message ?? "Proyecto actualizado exitosamente";
        },
        onSuccess: () => {
          const index = projects.value.findIndex((p) => p.id === id);
          if (index !== -1) {
            const existing = projects.value[index];
            if (existing) {
              projects.value[index] = {
                ...existing,
                repoFullName:
                  formProject.repoFullName.trim() || existing.repoFullName,
                branch: formProject.branch.trim() || existing.branch,
                deployCommand:
                  formProject.deployCommand.trim() || existing.deployCommand,
              };
            }
          }
        },
        onError: () => {},
      },
    );
  };

  const toggleProjectStatus = async (id: number, code: string) => {
    return await exec(
      () =>
        apiAuth.patch(`/projects/${id}/status`, {
          code: code.trim(),
        }),
      {
        mapper(res) {
          return (
            res.data?.message ?? "Estado del proyecto actualizado exitosamente"
          );
        },
        onSuccess: () => {
          const index = projects.value.findIndex((p) => p.id === id);
          if (index !== -1 && projects.value[index]) {
            projects.value[index].active = !projects.value[index].active;
          }
          if (currentProject.value && currentProject.value.id === id) {
            currentProject.value.active = !currentProject.value.active;
          }
        },
        onError: () => {},
      },
    );
  };

  const deleteProject = async (id: number, code: string) => {
    return await exec(
      () =>
        apiAuth.delete(`/projects/${id}`, {
          headers: {
            "X-2FA-Code": code.trim(),
          },
          data: {
            code: code.trim(),
          },
        }),
      {
        mapper(res) {
          return res.data?.message ?? "Proyecto eliminado exitosamente";
        },
        onSuccess: () => {
          projects.value = projects.value.filter((p) => p.id !== id);
          if (currentProject.value?.id === id) {
            currentProject.value = null;
          }
        },
        onError: () => {},
      },
    );
  };

  return {
    projects,
    currentProject,
    formProject,
    pagination,
    search,
    lastWebhookSecret,
    loading,
    alertMessage,
    clearForm,
    clearWebhookSecret,
    getProjects,
    getProjectById,
    addProject,
    updateProject,
    toggleProjectStatus,
    deleteProject,
  };
});

export default useProjectStore;

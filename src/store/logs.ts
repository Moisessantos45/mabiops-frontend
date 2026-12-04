import { ref, reactive } from "vue";
import { defineStore } from "pinia";
import type {
  Deployment,
  DeploymentEvent,
  DeploymentLog,
} from "@/entities/logs";
import { initialPaginationState, type Pagination } from "@/entities/pagination";
import { useApiResult } from "@/composables/useApiResult";
import { API_URL, apiAuth } from "@/services/api";
import { mapperPagination } from "@/helpers/mappers/paginated";
import {
  mapperDeployment,
  mapperDeploymentEvent,
  mapperDeploymentLog,
} from "@/helpers/mappers/logs";

const useLogsStore = defineStore("logs", () => {
  const { exec, loading, alertMessage } = useApiResult();
  const deployments = ref<Deployment[]>([]);
  const recentDeployments = ref<Deployment[]>([]);
  const currentDeployment = ref<Deployment | null>(null);
  const logs = ref<DeploymentLog[]>([]);
  const loadingLogs = ref(false);
  const loadingOverview = ref(false);
  const sseConnected = ref(false);
  const activeDeploymentsByProject = ref<Record<number, DeploymentEvent>>({});
  const lastDeploymentEvent = ref<DeploymentEvent | null>(null);
  const pagination = reactive<Pagination>(
    structuredClone(initialPaginationState),
  );

  let eventSource: EventSource | null = null;
  let eventListener: ((event: DeploymentEvent) => void) | null = null;

  const clearDeploymentDetail = () => {
    currentDeployment.value = null;
    logs.value = [];
  };

  const clearDeployments = () => {
    deployments.value = [];
    clearDeploymentDetail();
    Object.assign(pagination, structuredClone(initialPaginationState));
  };

  const applyDeploymentEvent = (mapped: DeploymentEvent) => {
    lastDeploymentEvent.value = mapped;

    if (mapped.status === "pending" || mapped.status === "running") {
      activeDeploymentsByProject.value = {
        ...activeDeploymentsByProject.value,
        [mapped.projectId]: mapped,
      };
    } else {
      const updated = { ...activeDeploymentsByProject.value };
      delete updated[mapped.projectId];
      activeDeploymentsByProject.value = updated;
    }

    const patchItem = (list: Deployment[]) => {
      const idx = list.findIndex((d) => d.id === mapped.deploymentId);
      if (idx !== -1 && list[idx]) {
        list[idx] = {
          ...list[idx],
          status: mapped.status,
          exitCode: mapped.exitCode ?? list[idx].exitCode,
          durationMs: mapped.durationMs || list[idx].durationMs,
        };
      }
    };

    patchItem(deployments.value);
    patchItem(recentDeployments.value);

    if (
      currentDeployment.value &&
      currentDeployment.value.id === mapped.deploymentId
    ) {
      currentDeployment.value = {
        ...currentDeployment.value,
        status: mapped.status,
        exitCode: mapped.exitCode ?? currentDeployment.value.exitCode,
        durationMs: mapped.durationMs || currentDeployment.value.durationMs,
      };
    }
  };

  const connectEvents = (onEvent?: (event: DeploymentEvent) => void) => {
    if (onEvent) {
      eventListener = onEvent;
    }
    if (eventSource && eventSource.readyState !== EventSource.CLOSED) {
      return;
    }

    const base = API_URL.replace(/\/$/, "");
    eventSource = new EventSource(`${base}/projects/events`, {
      withCredentials: true,
    });

    eventSource.onopen = () => {
      sseConnected.value = true;
    };

    eventSource.onmessage = (event) => {
      if (!event.data) return;
      try {
        const parsed = JSON.parse(event.data) as Record<string, unknown>;
        const mapped = mapperDeploymentEvent(parsed);
        if (!mapped.projectId) return;
        applyDeploymentEvent(mapped);
        eventListener?.(mapped);
      } catch {
      }
    };

    eventSource.onerror = () => {
      sseConnected.value = false;
    };
  };

  const disconnectEvents = () => {
    if (eventSource) {
      eventSource.close();
      eventSource = null;
    }
    sseConnected.value = false;
    eventListener = null;
    activeDeploymentsByProject.value = {};
  };

  const getDeployments = async (
    projectId: number,
    customParams?: { page?: number; pageSize?: number },
  ) => {
    const page = customParams?.page ?? pagination.page;
    const pageSize = customParams?.pageSize ?? pagination.pageSize;

    return await exec(
      () =>
        apiAuth.get(`/projects/${projectId}/deployments`, {
          params: {
            page,
            page_size: pageSize,
          },
        }),
      {
        mapper(res) {
          const payload = res.data?.data;
          if (!payload) {
            throw new Error("Error al obtener los despliegues del proyecto.");
          }
          const extractedData = Array.isArray(payload.data) ? payload.data : [];

          return {
            data: extractedData.map((item: Record<string, unknown>) =>
              mapperDeployment(item),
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
          deployments.value.splice(0, deployments.value.length, ...data.data);
          Object.assign(pagination, structuredClone(data.pagination));
        },
        onError: () => {},
      },
    );
  };

  const getDeploymentDetail = async (
    projectId: number,
    deploymentId: number,
    silent = false,
  ) => {
    if (silent) {
      try {
        const res = await apiAuth.get(
          `/projects/${projectId}/deployments/${deploymentId}`,
        );
        if (res.data?.data) {
          const mapped = mapperDeployment(res.data.data);
          currentDeployment.value = mapped;
          logs.value = mapped.logs;
          const idx = deployments.value.findIndex((d) => d.id === mapped.id);
          if (idx !== -1) {
            deployments.value[idx] = { ...deployments.value[idx], ...mapped };
          }
        }
      } catch {
      }
      return;
    }

    loadingLogs.value = true;
    try {
      return await exec(
        () =>
          apiAuth.get(`/projects/${projectId}/deployments/${deploymentId}`),
        {
          mapper(res) {
            if (!res.data?.data) {
              throw new Error("Despliegue no encontrado.");
            }
            return mapperDeployment(res.data.data);
          },
          onSuccess: (data) => {
            currentDeployment.value = data;
            logs.value = data.logs;
          },
          onError: () => {},
        },
      );
    } finally {
      loadingLogs.value = false;
    }
  };

  const getDeploymentLogs = async (
    projectId: number,
    deploymentId: number,
    silent = false,
  ) => {
    if (silent) {
      try {
        const res = await apiAuth.get(
          `/projects/${projectId}/deployments/${deploymentId}/logs`,
        );
        const rawLogs = Array.isArray(res.data?.data) ? res.data.data : [];
        logs.value = rawLogs.map((log: Record<string, unknown>) =>
          mapperDeploymentLog(log),
        );
      } catch {
      }
      return;
    }

    loadingLogs.value = true;
    try {
      return await exec(
        () =>
          apiAuth.get(
            `/projects/${projectId}/deployments/${deploymentId}/logs`,
          ),
        {
          mapper(res) {
            const rawLogs = Array.isArray(res.data?.data) ? res.data.data : [];
            return rawLogs.map((log: Record<string, unknown>) =>
              mapperDeploymentLog(log),
            );
          },
          onSuccess: (mappedLogs) => {
            logs.value = mappedLogs;
          },
          onError: () => {},
        },
      );
    } finally {
      loadingLogs.value = false;
    }
  };

  const getRecentDeploymentsOverview = async (projectIds: number[]) => {
    if (projectIds.length === 0) {
      recentDeployments.value = [];
      return;
    }

    loadingOverview.value = true;
    try {
      const targetIds = projectIds.slice(0, 6);
      const responses = await Promise.allSettled(
        targetIds.map((projectId) =>
          apiAuth.get(`/projects/${projectId}/deployments`, {
            params: { page: 1, page_size: 10 },
          }),
        ),
      );

      const aggregated: Deployment[] = [];
      for (const result of responses) {
        if (result.status === "fulfilled") {
          const rawList = result.value.data?.data?.data;
          if (Array.isArray(rawList)) {
            for (const item of rawList) {
              aggregated.push(
                mapperDeployment(item as Record<string, unknown>),
              );
            }
          }
        }
      }

      aggregated.sort((a, b) => {
        const timeA = a.startedAt ? new Date(a.startedAt).getTime() : 0;
        const timeB = b.startedAt ? new Date(b.startedAt).getTime() : 0;
        return timeB - timeA;
      });

      recentDeployments.value = aggregated;
    } finally {
      loadingOverview.value = false;
    }
  };

  return {
    deployments,
    recentDeployments,
    currentDeployment,
    logs,
    pagination,
    loading,
    loadingLogs,
    loadingOverview,
    sseConnected,
    activeDeploymentsByProject,
    lastDeploymentEvent,
    alertMessage,
    clearDeploymentDetail,
    clearDeployments,
    connectEvents,
    disconnectEvents,
    getDeployments,
    getDeploymentDetail,
    getDeploymentLogs,
    getRecentDeploymentsOverview,
  };
});

export default useLogsStore;

import type {
  Deployment,
  DeploymentEvent,
  DeploymentLog,
  DeploymentStatus,
  LogStream,
} from "@/entities/logs";
import { getNullableNumber, getNumber, getString } from "./formatters";

const VALID_STATUSES: DeploymentStatus[] = [
  "pending",
  "running",
  "success",
  "failed",
];

const VALID_STREAMS: LogStream[] = ["stdout", "stderr", "system"];

const normalizeStatus = (value: unknown): DeploymentStatus => {
  const str = getString(value, "pending") as DeploymentStatus;
  return VALID_STATUSES.includes(str) ? str : "pending";
};

const normalizeStream = (value: unknown): LogStream => {
  const str = getString(value, "stdout") as LogStream;
  return VALID_STREAMS.includes(str) ? str : "stdout";
};

const mapperDeploymentLog = (data: Record<string, unknown>): DeploymentLog => {
  return {
    id: getNumber(data.id),
    deploymentId: getNumber(data.deployment_id),
    lineNumber: getNumber(data.line_number),
    stream: normalizeStream(data.stream),
    message: getString(data.message),
    createdAt: getString(data.created_at),
  };
};

const mapperDeployment = (data: Record<string, unknown>): Deployment => {
  const rawLogs = Array.isArray(data.logs) ? data.logs : [];

  return {
    id: getNumber(data.id),
    projectId: getNumber(data.project_id),
    commitHash: getString(data.commit_hash),
    commitMessage: getString(data.commit_message),
    pusher: getString(data.pusher),
    status: normalizeStatus(data.status),
    exitCode: getNullableNumber(data.exit_code),
    durationMs: getNumber(data.duration_ms),
    startedAt: getString(data.started_at),
    finishedAt: getString(data.finished_at),
    logs: rawLogs.map((log) =>
      mapperDeploymentLog(log as Record<string, unknown>),
    ),
  };
};

const mapperDeploymentEvent = (
  data: Record<string, unknown>,
): DeploymentEvent => {
  return {
    projectId: getNumber(data.project_id),
    deploymentId: getNumber(data.deployment_id),
    repoFullName: getString(data.repo_full_name),
    branch: getString(data.branch),
    status: normalizeStatus(data.status),
    exitCode: getNullableNumber(data.exit_code),
    durationMs: getNumber(data.duration_ms),
    message: getString(data.message),
  };
};

export { mapperDeploymentLog, mapperDeployment, mapperDeploymentEvent };

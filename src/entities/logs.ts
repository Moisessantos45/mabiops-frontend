type DeploymentStatus = "pending" | "running" | "success" | "failed";

type LogStream = "stdout" | "stderr" | "system";

interface DeploymentLog {
  id: number;
  deploymentId: number;
  lineNumber: number;
  stream: LogStream;
  message: string;
  createdAt: string;
}

interface Deployment {
  id: number;
  projectId: number;
  commitHash: string;
  commitMessage: string;
  pusher: string;
  status: DeploymentStatus;
  exitCode: number | null;
  durationMs: number;
  startedAt: string;
  finishedAt: string;
  logs: DeploymentLog[];
}

const initialDeploymentLog: DeploymentLog = {
  id: 0,
  deploymentId: 0,
  lineNumber: 0,
  stream: "stdout",
  message: "",
  createdAt: "",
};

const initialDeployment: Deployment = {
  id: 0,
  projectId: 0,
  commitHash: "",
  commitMessage: "",
  pusher: "",
  status: "pending",
  exitCode: null,
  durationMs: 0,
  startedAt: "",
  finishedAt: "",
  logs: [],
};

export { initialDeploymentLog, initialDeployment };
export type { DeploymentStatus, LogStream, DeploymentLog, Deployment };

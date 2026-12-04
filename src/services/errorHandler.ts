import { isAxiosError } from "axios";

const ErrorHandler = (
  error: unknown,
): { msg: string; status: number | undefined; code?: string } => {
  if (isAxiosError(error)) {
    const responseData = error.response?.data as
      | Record<string, unknown>
      | undefined;
    const serverMessage =
      (typeof responseData?.message === "string" && responseData.message) ||
      (typeof responseData?.error === "string" && responseData.error) ||
      (typeof responseData?.msg === "string" && responseData.msg) ||
      "";
    const serverCode =
      typeof responseData?.code === "string" ? responseData.code : undefined;

    if (serverMessage) {
      return {
        msg: serverMessage,
        status: error.response?.status,
        code: serverCode,
      };
    }

    if (error.response?.status === 400) {
      return {
        msg: "Datos inválidos. Verifica los campos.",
        status: error.response?.status,
        code: serverCode,
      };
    }

    if (error.response?.status === 401) {
      return {
        msg: "No autorizado. Verifica tu sesión.",
        status: error.response?.status,
        code: serverCode,
      };
    }

    if (error.response?.status === 409) {
      return {
        msg: "El recurso ya existe con esos parámetros.",
        status: error.response?.status,
        code: serverCode,
      };
    }

    if (error.response?.status === 429) {
      return {
        msg: "Demasiadas peticiones. Intenta de nuevo en unos segundos.",
        status: error.response?.status,
        code: serverCode,
      };
    }

    return {
      msg: error.message || "Error del servidor",
      status: error.response?.status,
      code: serverCode,
    };
  }

  return {
    msg: error instanceof Error ? error.message : "Error desconocido",
    status: 500,
    code: "UNKNOWN_ERROR",
  };
};

export default ErrorHandler;

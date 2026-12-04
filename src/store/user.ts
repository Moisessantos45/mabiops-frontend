import { reactive } from "vue";
import { defineStore } from "pinia";
import { useApiResult } from "@/composables/useApiResult";
import { initialUserState, type User } from "@/entities/user";
import { apiAuth } from "@/services/api";
import { mapperUser, userToJson } from "@/helpers/mappers/user";

const useUserStore = defineStore("user", () => {
  const { exec, loading, alertMessage } = useApiResult();
  const dataForm = reactive<User>(structuredClone(initialUserState));

  const resetUserState = () => {
    Object.assign(dataForm, structuredClone(initialUserState));
  };

  const getUser = async () => {
    return await exec(() => apiAuth.get("/users/me"), {
      mapper(res) {
        const extractedData = res.data?.data ?? null;
        if (!extractedData) {
          throw new Error(
            "Error al obtener el perfil del usuario. Por favor, intenta de nuevo.",
          );
        }
        return mapperUser(extractedData);
      },
      onSuccess: (data) => {
        Object.assign(dataForm, structuredClone(data));
      },
      onError: () => {},
    });
  };

  const updateUser = async () => {
    return await exec(() => apiAuth.put("/users/me", userToJson(dataForm)), {
      mapper(res) {
        const extractedMessage = res.data?.message ?? "";
        if (!extractedMessage) {
          throw new Error(
            "Error al actualizar el perfil. Por favor, intenta de nuevo.",
          );
        }
        return extractedMessage;
      },
      onSuccess: () => {
        getUser();
      },
      onError: () => {},
    });
  };

  return {
    dataForm,
    loading,
    alertMessage,
    resetUserState,
    getUser,
    updateUser,
  };
});

export default useUserStore;

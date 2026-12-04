import useAuthStore from "@/store/auth";
import { createRouter, createWebHistory } from "vue-router";

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: "/",
      name: "login",
      component: () => import("../views/auth/Login.vue"),
    },
    {
      path: "/admin",
      component: () => import("../features/AdminLayout.vue"),
      meta: { requiresAuth: true },
      children: [
        {
          path: "",
          name: "admin-dashboard",
          component: () => import("../views/admin/DashboardView.vue"),
          meta: { title: "Dashboard" },
        },
        {
          path: "projects",
          name: "admin-projects",
          component: () => import("../views/admin/ProjectsView.vue"),
          meta: { title: "Proyectos" },
        },
        {
          path: "projects/new",
          name: "admin-project-new",
          component: () => import("../views/admin/ProjectFormView.vue"),
          meta: { title: "Nuevo Proyecto" },
        },
        {
          path: "projects/:id/edit",
          name: "admin-project-edit",
          component: () => import("../views/admin/ProjectFormView.vue"),
          meta: { title: "Editar Proyecto" },
        },
        {
          path: "projects/:id/deployments",
          name: "admin-project-deployments",
          component: () => import("../views/admin/ProjectDeploymentsView.vue"),
          meta: { title: "Despliegues y Logs" },
        },
        {
          path: "form-projects",
          name: "admin-form-projects",
          component: () => import("../views/admin/ProjectFormView.vue"),
          meta: { title: "Proyecto" },
        },
        {
          path: "profile",
          name: "admin-profile",
          component: () => import("../views/admin/ProfileView.vue"),
          meta: { title: "Mi Cuenta", requiresProfile: true },
        },
      ],
    },
    {
      path: "/auth/2fa",
      name: "auth-two-factor-login",
      component: () => import("../views/auth/LoginTwoFactor.vue"),
    },
    {
      path: "/forgot-password",
      name: "forgot-password",
      component: () => import("../views/auth/ForgotPassword.vue"),
    },
    {
      path: "/forgot-password/:token",
      name: "reset-password",
      component: () => import("../views/auth/ResetPassword.vue"),
    },
    {
      path: "/generate-two-factor",
      name: "generate-two-factor",
      component: () => import("../views/auth/TwoFactor.vue"),
      meta: { requiresAuth: true },
    },
    {
      path: "/:catchAll(.*)",
      redirect: "/",
    },
  ],
  scrollBehavior(_, __, savedPosition) {
    if (savedPosition) {
      return savedPosition;
    }
    return { top: 0 };
  },
});

router.beforeEach(async (to) => {
  const authStore = useAuthStore();
  const requiresAuth = to.matched.some((record) => record.meta.requiresAuth);

  if (requiresAuth && authStore.requiresTwoFactor) {
    return { name: "auth-two-factor-login" };
  }

  if (requiresAuth && !authStore.loading && !authStore.authenticated) {
    await authStore.getSession();
  }

  if (requiresAuth && (!authStore.authenticated || authStore.requiresTwoFactor)) {
    return authStore.requiresTwoFactor
      ? { name: "auth-two-factor-login" }
      : { name: "login" };
  }

  if (to.name === "auth-two-factor-login") {
    if (authStore.authenticated && !authStore.requiresTwoFactor) {
      return { name: "admin-dashboard" };
    }
    if (!authStore.requiresTwoFactor) {
      return { name: "login" };
    }
  }

  if (authStore.authenticated && to.name === "login") {
    return {
      name:
        authStore.authData?.fullProfile === false
          ? "admin-profile"
          : "admin-dashboard",
    };
  }

  const profileIncomplete =
    authStore.authenticated && authStore.authData?.fullProfile === false;

  if (
    profileIncomplete &&
    to.name !== "admin-profile" &&
    to.name !== "generate-two-factor"
  ) {
    return { name: "admin-profile" };
  }
});

export default router;

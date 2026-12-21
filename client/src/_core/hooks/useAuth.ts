import { useState } from "react";
import { trpc } from "@/lib/trpc";

export function useAuth() {
  const utils = trpc.useUtils();

  const [logoutFailed, setLogoutFailed] = useState(false);

  const meQuery = trpc.auth.me.useQuery(undefined, {
    retry: false,
    staleTime: 0,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
    refetchInterval: 30000,
  });

  const logoutMutation = trpc.auth.logout.useMutation({
    retry: false,
  });

  const logout = async () => {
    setLogoutFailed(false);

    try {
      await logoutMutation.mutateAsync();

      await Promise.all([
        utils.auth.me.cancel(),
        utils.contact.getLeads.cancel(),
        utils.contact.getStats.cancel(),
      ]);

      utils.auth.me.setData(undefined, null);

      await Promise.all([
        utils.contact.getLeads.reset(),
        utils.contact.getStats.reset(),
      ]);

      await utils.auth.me.invalidate();
    } catch {
      setLogoutFailed(true);
    }
  };

  const user = meQuery.isError ? null : (meQuery.data ?? null);

  return {
    user,
    loading: meQuery.isLoading,
    error: meQuery.error,
    isAuthenticated: user !== null,
    isAdmin: user?.role === "admin",
    logout,
    logoutFailed,
    isLoggingOut: logoutMutation.isPending,
    refresh: meQuery.refetch,
  };
}

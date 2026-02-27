import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";

export function usePublicBusiness(id: number | null) {
  return useQuery({
    queryKey: [api.public.getBusiness.path, id],
    queryFn: async () => {
      if (!id) return null;
      const url = buildUrl(api.public.getBusiness.path, { id });
      const res = await fetch(url);
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch business info");
      return api.public.getBusiness.responses[200].parse(await res.json());
    },
    enabled: !!id,
  });
}

export function useUpdateBusiness() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, updates }: { id: number; updates: typeof api.businesses.update.input._type }) => {
      const url = buildUrl(api.businesses.update.path, { id });
      const res = await fetch(url, {
        method: api.businesses.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update business settings");
      return api.businesses.update.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.auth.me.path] });
    },
  });
}

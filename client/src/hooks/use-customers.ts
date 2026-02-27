import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";

export function useCustomers(search?: string) {
  return useQuery({
    queryKey: [api.customers.list.path, search],
    queryFn: async () => {
      const url = new URL(api.customers.list.path, window.location.origin);
      if (search) url.searchParams.append("search", search);
      const res = await fetch(url.toString(), { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch customers");
      return api.customers.list.responses[200].parse(await res.json());
    },
  });
}

export function useCustomer(id: string | null) {
  return useQuery({
    queryKey: [api.customers.get.path, id],
    queryFn: async () => {
      if (!id) return null;
      const url = buildUrl(api.customers.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch customer");
      return api.customers.get.responses[200].parse(await res.json());
    },
    enabled: !!id,
  });
}

export function useCreateCustomer() {
  return useMutation({
    mutationFn: async (data: typeof api.customers.create.input._type) => {
      const res = await fetch(api.customers.create.path, {
        method: api.customers.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        if (res.status === 400) {
          const err = api.customers.create.responses[400].parse(await res.json());
          throw new Error(err.message);
        }
        throw new Error("Failed to create customer profile");
      }
      return api.customers.create.responses[201].parse(await res.json());
    },
  });
}

export function useScanCustomer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: typeof api.customers.scan.input._type) => {
      const res = await fetch(api.customers.scan.path, {
        method: api.customers.scan.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) {
        if (res.status === 404) throw new Error("Customer not found");
        throw new Error("Failed to process scan");
      }
      return api.customers.scan.responses[200].parse(await res.json());
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [api.customers.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.customers.get.path, data.customer.id] });
    },
  });
}

export function useRedeemReward() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: typeof api.customers.redeem.input._type) => {
      const res = await fetch(api.customers.redeem.path, {
        method: api.customers.redeem.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to redeem reward");
      return api.customers.redeem.responses[200].parse(await res.json());
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [api.customers.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.customers.get.path, data.customer.id] });
    },
  });
}

import { DataProvider } from "react-admin";
import { apiClient } from "./api/client";

const normalizeList = <T extends { id?: string | number }>(items: T[], fallbackKey: keyof T) =>
  items.map((item, index) => ({
    ...item,
    id: item.id ?? item[fallbackKey] ?? index + 1,
  }));

const dataProvider: DataProvider = {
  getList: async (resource) => {
    switch (resource) {
      case "sites": {
        const { data, error } = await apiClient.get("/sites");
        if (error || !data) throw error;
        return { data: normalizeList(data, "id"), total: data.length };
      }
      case "routes": {
        const { data, error } = await apiClient.get("/routes");
        if (error || !data) throw error;
        return { data: normalizeList(data, "id"), total: data.length };
      }
      case "certificates": {
        const { data, error } = await apiClient.get("/certs");
        if (error || !data) throw error;
        const normalized = data.map((item, index) => ({
          ...item,
          id: item.subject ?? `cert-${index + 1}`,
        }));
        return { data: normalized, total: data.length };
      }
      case "logs": {
        const { data, error } = await apiClient.get("/logs");
        if (error || !data) throw error;
        const normalized = data.map((item, index) => ({
          ...item,
          id: item.timestamp ?? `log-${index + 1}`,
        }));
        return { data: normalized, total: data.length };
      }
      case "proxmox": {
        const { data, error } = await apiClient.get("/proxmox/inventory");
        if (error || !data) throw error;
        const normalized = data.map((item, index) => ({
          ...item,
          id: item.vmid ?? `pmx-${index + 1}`,
        }));
        return { data: normalized, total: data.length };
      }
      default:
        throw new Error(`Unknown resource: ${resource}`);
    }
  },
  getOne: async () => ({ data: {} }),
  getMany: async () => ({ data: [] }),
  getManyReference: async () => ({ data: [], total: 0 }),
  update: async () => ({ data: {} }),
  updateMany: async () => ({ data: [] }),
  create: async () => ({ data: {} }),
  delete: async () => ({ data: {} }),
  deleteMany: async () => ({ data: [] }),
};

export default dataProvider;

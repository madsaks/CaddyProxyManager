import {
  Datagrid,
  List,
  TextField,
  useListContext,
  useNotify,
  useUnselectAll,
  Button,
} from "react-admin";
import { apiClient } from "../api/client";

const ProxmoxBulkActions = () => {
  const { selectedIds, data } = useListContext();
  const notify = useNotify();
  const unselectAll = useUnselectAll();

  const handleImport = async () => {
    const selections = selectedIds
      .map((id) => data[id])
      .filter(Boolean)
      .map((item) => ({
        type: item.type,
        vmid: item.vmid,
        node: item.node,
      }));

    try {
      const { error } = await apiClient.post("/instances/import", { selections });
      if (error) {
        throw error;
      }
      notify(`Imported ${selections.length} instance(s).`, { type: "info" });
      unselectAll("proxmox");
    } catch {
      notify("Failed to import instances.", { type: "warning" });
    }
  };

  return (
    <Button label="Import selected" onClick={handleImport} disabled={selectedIds.length === 0} />
  );
};

const ProxmoxDiscovery = () => (
  <List>
    <Datagrid bulkActionButtons={<ProxmoxBulkActions />} rowClick="toggleSelection">
      <TextField source="type" label="Type" />
      <TextField source="vmid" label="VMID" />
      <TextField source="node" label="Node" />
    </Datagrid>
  </List>
);

export default ProxmoxDiscovery;

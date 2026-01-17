import { BooleanField, Datagrid, FunctionField, List, TextField } from "react-admin";

const SitesList = () => (
  <List>
    <Datagrid bulkActionButtons={false}>
      <TextField source="id" />
      <FunctionField
        label="Hosts"
        render={(record) => (record.hosts ? record.hosts.join(", ") : "-")}
      />
      <BooleanField source="tlsEnabled" label="TLS" />
    </Datagrid>
  </List>
);

export default SitesList;

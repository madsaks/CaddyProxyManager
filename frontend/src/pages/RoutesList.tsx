import { Datagrid, FunctionField, List, TextField } from "react-admin";

const RoutesList = () => (
  <List>
    <Datagrid bulkActionButtons={false}>
      <TextField source="id" />
      <FunctionField
        label="Match"
        render={(record) => (record.match ? JSON.stringify(record.match) : "-")}
      />
    </Datagrid>
  </List>
);

export default RoutesList;

import { Datagrid, List, TextField } from "react-admin";

const LogsList = () => (
  <List>
    <Datagrid bulkActionButtons={false}>
      <TextField source="timestamp" label="Timestamp" />
      <TextField source="level" label="Level" />
      <TextField source="message" label="Message" />
    </Datagrid>
  </List>
);

export default LogsList;

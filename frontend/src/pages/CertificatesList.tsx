import { Datagrid, List, TextField } from "react-admin";

const CertificatesList = () => (
  <List>
    <Datagrid bulkActionButtons={false}>
      <TextField source="subject" label="Subject" />
      <TextField source="expires" label="Expires" />
    </Datagrid>
  </List>
);

export default CertificatesList;

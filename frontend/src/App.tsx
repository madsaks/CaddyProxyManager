import { Admin, CustomRoutes, Resource } from "react-admin";
import { Route } from "react-router-dom";
import authProvider from "./authProvider";
import dataProvider from "./dataProvider";
import Dashboard from "./pages/Dashboard";
import SitesList from "./pages/SitesList";
import RoutesList from "./pages/RoutesList";
import CertificatesList from "./pages/CertificatesList";
import LogsList from "./pages/LogsList";
import ProxmoxDiscovery from "./pages/ProxmoxDiscovery";
import AssistantChat from "./pages/AssistantChat";
import SettingsPage from "./pages/SettingsPage";

const App = () => (
  <Admin
    dataProvider={dataProvider}
    authProvider={authProvider}
    dashboard={Dashboard}
  >
    <Resource name="sites" list={SitesList} />
    <Resource name="routes" list={RoutesList} />
    <Resource name="certificates" list={CertificatesList} />
    <Resource name="logs" list={LogsList} />
    <Resource name="proxmox" list={ProxmoxDiscovery} />
    <CustomRoutes>
      <Route path="/assistant" element={<AssistantChat />} />
      <Route path="/settings" element={<SettingsPage />} />
    </CustomRoutes>
  </Admin>
);

export default App;

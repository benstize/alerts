import { useState } from "react";
import Tabs from "./components/Tabs";

import HourlyFlow from "./pages/HourlyFlow";
import AlertsArchitecture from "./pages/AlertsArchitecture";
import ImmediateGatewayAlerts from "./pages/ImmediateGatewayAlerts";
import DailyGatewayAlerts from "./pages/DailyGatewayAlerts";
import WhyAlertDeliveries from "./pages/WhyAlertDeliveries";
import DeviceTables from "./pages/DeviceTables";
import DailyDeviceAlerts from "./pages/DailyDeviceAlerts";
import ImmediateDeviceAlerts from "./pages/ImmediateDeviceAlerts";

const TABS = [
  { id: "hourly", label: "Hourly Flow", view: <HourlyFlow /> },
  { id: "architecture", label: "Alerts Architecture", view: <AlertsArchitecture /> },
  { id: "immediate-gw", label: "Immediate Gateways", view: <ImmediateGatewayAlerts /> },
  { id: "daily-gw", label: "Daily Gateways", view: <DailyGatewayAlerts /> },
  { id: "why-deliveries", label: "Why Deliveries", view: <WhyAlertDeliveries /> },
  { id: "device-tables", label: "Device Tables", view: <DeviceTables /> },
  { id: "daily-dev", label: "Daily Devices", view: <DailyDeviceAlerts /> },
  { id: "immediate-dev", label: "Immediate Devices", view: <ImmediateDeviceAlerts /> },
];

export default function App() {
  const [active, setActive] = useState("hourly");
  const current = TABS.find((t) => t.id === active) || TABS[0];

  return (
    <>
      <Tabs tabs={TABS} active={active} onChange={setActive} />
      {current.view}
    </>
  );
}

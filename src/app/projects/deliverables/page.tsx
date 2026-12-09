import { PortalHeader } from "@/components/site-header";
import { DeliverablesView } from "./view";

export const metadata = { title: "Deliverables · RAiOSH" };

export default function DeliverablesPage() {
  return (
    <>
      <PortalHeader active="deliverables" />
      <DeliverablesView />
    </>
  );
}

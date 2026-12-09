import { FieldApp } from "./field-app";

export const metadata = { title: "RAiOSH Field" };

export default function FieldPage() {
  return (
    <div className="flex flex-1 justify-center bg-navy sm:py-8">
      <FieldApp />
    </div>
  );
}

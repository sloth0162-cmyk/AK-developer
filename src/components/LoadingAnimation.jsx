import { House } from "lucide-react";

export default function LoadingAnimation({ label = "Loading" }) {
  return <div role="status" className="flex min-h-60 flex-col items-center justify-center gap-3 text-sm text-blue-700">
    <House size={32}/>
    <span>{label}</span>
    <progress className="d-progress w-32 motion-reduce:hidden"/>
  </div>;
}

import { Spinner } from "@/ui/shadcn/spinner";

export default function Loader({ size = "1rem", color }) {
  return <Spinner style={{ width: size, height: size, color }} />;
}

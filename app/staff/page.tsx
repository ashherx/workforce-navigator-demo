import type { Metadata } from "next";
import { Staff } from "@/components/Staff";

export const metadata: Metadata = { title: "Staff view, Next Stop demo" };

export default function Page() {
  return <Staff />;
}

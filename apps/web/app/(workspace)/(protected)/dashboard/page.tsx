import type { Metadata } from "next";
import { getActiveWorkspaceView } from "@/features/workspace/navigation";

export const metadata: Metadata = {
  title: "Dashboard · SyncSpace",
  description: "Your SyncSpace workspace.",
};

export default async function DashboardPage(props: PageProps<"/dashboard">) {
  const { scope } = await props.searchParams;
  const isShared =
    getActiveWorkspaceView(
      "/dashboard",
      typeof scope === "string" ? scope : null,
    ) === "shared";

  return (
    <div className="mx-auto w-full max-w-5xl px-5 py-6 sm:px-6 sm:py-8 lg:px-10 lg:py-10">
      <h1 className="text-2xl leading-8 font-semibold tracking-tight text-foreground">
        {isShared ? "Shared with me" : "Documents"}
      </h1>
    </div>
  );
}

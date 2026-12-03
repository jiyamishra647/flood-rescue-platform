import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function LegacyClustersRedirect({ searchParams }) {
  const sp = await searchParams;
  const qs = new URLSearchParams();
  if (sp?.eps) qs.set("eps", String(sp.eps));
  if (sp?.minPts) qs.set("minPts", String(sp.minPts));
  const query = qs.toString();
  redirect(query ? `/admin/map?${query}` : "/admin/map");
}

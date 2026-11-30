import { redirect } from "next/navigation";

export default async function DatabaseDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  redirect(`/dashboard/performance?database=${id}`);
}

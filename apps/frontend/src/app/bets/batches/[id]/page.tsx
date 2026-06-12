import { redirect } from "next/navigation";

export default async function BetBatchDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  redirect(`/bets/${id}`);
}

import { getToken } from "@/lib/auth";
import { PendingPayments } from "@/components/dashboard/pendingPayments";

export default async function PaymentsPage() {
  const token = await getToken();

  return <PendingPayments token={token!} />;
}

import { redirect } from "next/navigation";

export default async function CheckoutPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  redirect("/pay/" + encodeURIComponent(token));
}

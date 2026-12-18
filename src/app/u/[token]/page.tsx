import { notFound } from "next/navigation";
import { BudnyApp } from "@/components/BudnyApp";
import { getUserByAccessToken } from "@/lib/auth";

export const dynamic = "force-dynamic";

interface PrivateUserPageProps {
  params: Promise<{ token: string }>;
}

export default async function PrivateUserPage({ params }: PrivateUserPageProps) {
  const { token } = await params;
  const user = await getUserByAccessToken(token);

  if (!user) {
    notFound();
  }

  return <BudnyApp accessToken={token} />;
}

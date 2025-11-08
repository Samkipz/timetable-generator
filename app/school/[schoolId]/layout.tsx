import { ReactNode } from "react";
import { notFound } from "next/navigation";
import { getSchoolById } from "@/lib/db";

export default async function SchoolLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ schoolId: string }>;
}) {
  const { schoolId } = await params;
  const school = await getSchoolById(schoolId);

  if (!school) {
    notFound();
  }

  return <>{children}</>;
}

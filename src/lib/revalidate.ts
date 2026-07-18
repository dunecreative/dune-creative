import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";

export async function revalidatePortfolioPages(): Promise<void> {
  revalidatePath("/portfolios");

  const categories = await prisma.portfolioCategory.findMany({
    select: { slug: true },
  });

  for (const { slug } of categories) {
    revalidatePath(`/portfolios/${slug}`);
  }
}

export function revalidateContentPages(): void {
  revalidatePath("/");
  revalidatePath("/about");
  revalidatePath("/services");
  revalidatePath("/contact");
  revalidatePath("/portfolios");
  revalidatePath("/motion");
}

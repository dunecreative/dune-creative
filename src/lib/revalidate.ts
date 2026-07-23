import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";

export async function revalidatePortfolioPages(): Promise<void> {
  revalidatePath("/portfolios");

  const categories = await prisma.portfolioCategory.findMany({
    select: { slug: true, projects: { select: { slug: true } } },
  });

  for (const { slug, projects } of categories) {
    revalidatePath(`/portfolios/${slug}`);
    for (const project of projects) {
      revalidatePath(`/portfolios/${slug}/${project.slug}`);
    }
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

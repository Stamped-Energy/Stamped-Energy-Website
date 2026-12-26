import { energyOptimizationPage } from "@/lib/content/buyer-pages";
import { BuyerPageRoute, buildBuyerPageMetadata } from "@/lib/content/buyer-page-routes";
import { PAGE_SEO } from "@/lib/seo/pages";

export const metadata = buildBuyerPageMetadata(PAGE_SEO.solutionsEnergyOptimization);

export default function EnergyOptimizationPage() {
  return (
    <BuyerPageRoute
      seo={PAGE_SEO.solutionsEnergyOptimization}
      content={energyOptimizationPage}
      breadcrumbSegment="Energy optimization"
    />
  );
}
import { predictiveMaintenancePage } from "@/lib/content/buyer-pages";
import { BuyerPageRoute, buildBuyerPageMetadata } from "@/lib/content/buyer-page-routes";
import { PAGE_SEO } from "@/lib/seo/pages";

export const metadata = buildBuyerPageMetadata(PAGE_SEO.solutionsPredictiveMaintenance);

export default function PredictiveMaintenancePage() {
  return (
    <BuyerPageRoute
      seo={PAGE_SEO.solutionsPredictiveMaintenance}
      content={predictiveMaintenancePage}
      breadcrumbSegment="Predictive maintenance"
    />
  );
}
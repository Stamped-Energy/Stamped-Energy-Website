import { compareIndustrialAiPage } from "@/lib/content/buyer-pages";
import { BuyerPageRoute, buildBuyerPageMetadata } from "@/lib/content/buyer-page-routes";
import { PAGE_SEO } from "@/lib/seo/pages";

export const metadata = buildBuyerPageMetadata(PAGE_SEO.compareIndustrialAi);

export default function CompareIndustrialAiPage() {
  return (
    <BuyerPageRoute
      seo={PAGE_SEO.compareIndustrialAi}
      content={compareIndustrialAiPage}
      breadcrumbSegment="Industrial AI vs MES and SCADA"
    />
  );
}
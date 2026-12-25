import { SITE_ORIGIN } from "@/lib/config/admin-host";

/** True on a copy of the site put up for opinions, never on the live site. Set SITE_PREVIEW=1 on that deployment. */
export const isSitePreview = () => process.env.SITE_PREVIEW === "1";

/**
 * Where chat apps and social sites fetch the title, picture and address of a shared link. It is the live site, except on
 * a preview copy, which sets SITE_SHARE_URL to its own address so its links show its own picture.
 */
export const SHARE_ORIGIN = (isSitePreview() && process.env.SITE_SHARE_URL?.replace(/\/$/, "")) || SITE_ORIGIN;

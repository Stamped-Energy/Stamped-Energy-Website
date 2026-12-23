/** True on a copy of the site put up for opinions, never on the live site. Set SITE_PREVIEW=1 on that deployment. */
export const isSitePreview = () => process.env.SITE_PREVIEW === "1";

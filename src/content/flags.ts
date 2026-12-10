// Switches for parts of the site that are hidden for now.
//
// SHOW_ERP: the ERPs behind Heritage.Clo, Jual Tanah and PHYLLA are kept off the site until Metro's
// launches its ERP as a product. While it is false:
//  - the ERP pages (/<id>-erp, src/pages/[project]-erp.astro) are not built at all,
//  - the overview pages show one door, to the website, and no staff roles (ProjectPage.astro),
//  - the website pages lose the Overview / The website / The ERP switch's ERP tab and the door to the ERP
//    (ProjectPart.astro),
//  - every sentence about an ERP shows its website-only version instead (erpText below), and the share
//    picture is public/share.jpg rather than public/share-erp.jpg.
// The ERP words, screenshots and code all stay in the repo. Set it to true to bring everything back.
export const SHOW_ERP = false;

/** The text to show: the version that mentions the ERP while SHOW_ERP is on, otherwise the one that doesn't. */
export const erpText = <T>(withErp: T, withoutErp: T): T => (SHOW_ERP ? withErp : withoutErp);

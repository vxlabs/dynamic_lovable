import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { getDocument } from "@/lib/firestore";
import type { SEOSettings } from "@/types";

interface SEOHeadProps {
  title?: string;
  description?: string;
  ogImage?: string;
  canonicalUrl?: string;
  keywords?: string;
  noIndex?: boolean;
}

const SEOHead = ({ title, description, ogImage, canonicalUrl, keywords, noIndex }: SEOHeadProps) => {
  const [seo, setSeo] = useState<SEOSettings | null>(null);

  useEffect(() => {
    getDocument<SEOSettings>("settings", "seo").then((doc) => {
      if (doc) {
        const { id, ...rest } = doc;
        setSeo(rest as SEOSettings);
      }
    });
  }, []);

  const siteTitle = seo?.siteTitle || "IronGym";
  const template = seo?.titleTemplate || "%s | IronGym";
  const finalTitle = title ? template.replace("%s", title) : siteTitle;
  const finalDesc = description || seo?.defaultDescription || "";
  const finalOg = ogImage || seo?.defaultOgImage || "";
  const schemaData = seo?.schemaOrgData;

  return (
    <Helmet>
      <title>{finalTitle}</title>
      {finalDesc && <meta name="description" content={finalDesc} />}
      {keywords && <meta name="keywords" content={keywords} />}
      {noIndex && <meta name="robots" content="noindex, nofollow" />}

      {/* Open Graph */}
      <meta property="og:title" content={finalTitle} />
      {finalDesc && <meta property="og:description" content={finalDesc} />}
      {finalOg && <meta property="og:image" content={finalOg} />}
      <meta property="og:type" content="website" />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={finalTitle} />
      {finalDesc && <meta name="twitter:description" content={finalDesc} />}
      {finalOg && <meta name="twitter:image" content={finalOg} />}

      {/* Canonical */}
      {canonicalUrl && <link rel="canonical" href={canonicalUrl} />}

      {/* JSON-LD */}
      {schemaData && (
        <script type="application/ld+json">{JSON.stringify(schemaData)}</script>
      )}

      {/* Analytics */}
      {seo?.analyticsId && (
        <script async src={`https://www.googletagmanager.com/gtag/js?id=${seo.analyticsId}`} />
      )}
      {seo?.analyticsId && (
        <script>{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${seo.analyticsId}');`}</script>
      )}
    </Helmet>
  );
};

export default SEOHead;

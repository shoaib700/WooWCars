import { useEffect } from 'react';

interface SEOProps {
  title?: string;
  description?: string;
  keywords?: string[];
  canonicalUrl?: string;
  ogImage?: string;
}

export function SEO({ 
  title = "London Transfer Network | Premium Airport Transfers & UK Tours", 
  description = "Reliable airport transfers to Heathrow, Gatwick, Stansted, Luton & City. Fixed price long-distance travel and tour packages across the UK.",
  keywords = ["london airport transfer", "heathrow taxi", "gatwick minicab", "stansted transfer", "luton taxi", "london city airport car", "uk tour packages", "long distance taxi london"],
  canonicalUrl = "https://london-transfer-network.replit.app",
  ogImage = "/attached_assets/hero-bg.png"
}: SEOProps) {
  const siteTitle = "London Transfer Network";
  const fullTitle = title === siteTitle ? title : `${title} | ${siteTitle}`;

  useEffect(() => {
    // Update Title
    document.title = fullTitle;

    // Helper to update meta tags
    const updateMeta = (name: string, content: string, attribute = 'name') => {
      let element = document.querySelector(`meta[${attribute}="${name}"]`);
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attribute, name);
        document.head.appendChild(element);
      }
      element.setAttribute('content', content);
    };

    // Update Standard Meta
    updateMeta('description', description);
    updateMeta('keywords', keywords.join(", "));

    // Update Open Graph
    updateMeta('og:title', fullTitle, 'property');
    updateMeta('og:description', description, 'property');
    updateMeta('og:image', ogImage, 'property');
    updateMeta('og:url', canonicalUrl, 'property');

    // Update Twitter
    updateMeta('twitter:title', fullTitle);
    updateMeta('twitter:description', description);
    updateMeta('twitter:image', ogImage);

    // Update Canonical
    let link = document.querySelector('link[rel="canonical"]');
    if (!link) {
      link = document.createElement('link');
      link.setAttribute('rel', 'canonical');
      document.head.appendChild(link);
    }
    link.setAttribute('href', canonicalUrl);

    // Add Structured Data (JSON-LD)
    const structuredData = {
      "@context": "https://schema.org",
      "@type": "TaxiService",
      "name": "London Transfer Network",
      "image": canonicalUrl + ogImage,
      "telephone": "+442012345678",
      "email": "bookings@londontransfernetwork.com",
      "priceRange": "££",
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "London",
        "addressLocality": "London",
        "addressCountry": "UK"
      },
      "areaServed": {
        "@type": "City",
        "name": "London"
      },
      "provider": {
        "@type": "Organization",
        "name": "London Transfer Network"
      },
      "potentialAction": {
        "@type": "ReserveAction",
        "target": {
          "@type": "EntryPoint",
          "urlTemplate": canonicalUrl,
          "inLanguage": "en-US",
          "actionPlatform": [
            "http://schema.org/DesktopWebPlatform",
            "http://schema.org/IOSPlatform",
            "http://schema.org/AndroidPlatform"
          ]
        },
        "result": {
          "@type": "Reservation",
          "name": "Taxi Booking"
        }
      }
    };

    let script = document.querySelector('script[type="application/ld+json"]');
    if (!script) {
      script = document.createElement('script');
      script.setAttribute('type', 'application/ld+json');
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(structuredData);

  }, [fullTitle, description, keywords, canonicalUrl, ogImage]);

  return null;
}

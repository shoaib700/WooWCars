import { useEffect } from 'react';

interface SEOProps {
  title?: string;
  description?: string;
  keywords?: string[];
  canonicalUrl?: string;
  ogImage?: string;
}

export function SEO({ 
  title = "Heathrow Airport Minicabs | Official Online Booking", 
  description = "Book reliable, fixed-price minicabs to and from London Heathrow Airport (LHR). Professional drivers, flight monitoring, and meet & greet included.",
  keywords = ["heathrow minicab", "taxi to heathrow", "heathrow airport transfer", "london heathrow car service", "minicab booking heathrow"],
  canonicalUrl = "https://heathrow-minicab.replit.app",
  ogImage = "/attached_assets/hero-bg.png"
}: SEOProps) {
  const siteTitle = "HeathrowExec";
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
      "name": "Heathrow Executive Transfers",
      "image": canonicalUrl + ogImage,
      "telephone": "+442012345678",
      "email": "bookings@heathrowexec.com",
      "priceRange": "££",
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "Heathrow Airport",
        "addressLocality": "Hounslow",
        "postalCode": "TW6 1AP",
        "addressCountry": "UK"
      },
      "areaServed": {
        "@type": "City",
        "name": "London"
      },
      "provider": {
        "@type": "Organization",
        "name": "HeathrowExec"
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

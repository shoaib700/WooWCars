import { storage } from "./storage";
import { DEFAULT_KEYWORDS } from "@shared/schema";

// Pre-built blog templates for airport transfer sector
const BLOG_TEMPLATES = [
  {
    title: "Ultimate Guide to {{airport}} Airport Transfers",
    slug: "guide-to-{{airport_slug}}-airport-transfers",
    content: `# Ultimate Guide to {{airport}} Airport Transfers

Traveling through {{airport}} Airport? Getting to and from the airport doesn't have to be stressful. Our comprehensive {{airport}} airport transfer service ensures a smooth, comfortable journey every time.

## Why Choose Professional Airport Transfers?

**Reliability You Can Count On**
Our drivers monitor your flight in real-time. If your flight is delayed, we adjust accordingly - no extra charges, no stress.

**Door-to-Door Convenience**
We pick you up from your exact location and drop you right at the terminal. No dragging luggage through public transport.

**Fixed Prices**
Know exactly what you'll pay before you book. No surge pricing, no hidden fees.

## Popular {{airport}} Transfer Routes

- {{airport}} to Central London
- {{airport}} to {{destination}}
- {{airport}} to major hotels
- {{airport}} for business travelers

## Our Vehicle Options

Whether you're traveling solo or with family, we have the right vehicle:

- **{{vehicle}}**: Perfect for business travelers
- **MPV**: Ideal for families with luggage
- **Minibus**: Groups up to 8 passengers

## Book Your Transfer Today

Don't leave your airport transfer to chance. Book with us for {{benefit}} and professional service every time.

Contact us for a free quote or book online in minutes!
`,
    excerpt: "Complete guide to stress-free {{airport}} Airport transfers with professional drivers and fixed prices.",
    category: "transport",
    tags: ["airport transfer", "{{airport}}", "london transport"],
    metaTitle: "{{airport}} Airport Transfer Guide | Professional Service",
    metaDescription: "Book reliable {{airport}} airport transfers. Fixed prices, flight tracking, and door-to-door service. Professional drivers available 24/7.",
    variables: ["airport", "airport_slug", "destination", "vehicle", "benefit"]
  },
  {
    title: "Top 10 Tips for Stress-Free Airport Travel to {{destination}}",
    slug: "tips-stress-free-airport-travel-{{destination_slug}}",
    content: `# Top 10 Tips for Stress-Free Airport Travel to {{destination}}

Planning a trip to {{destination}}? Here are our expert tips for making your airport journey as smooth as possible.

## 1. Book Your Transfer in Advance
Don't wait until the last minute. Pre-booking your airport transfer guarantees availability and often saves money.

## 2. Share Your Flight Details
When you book with us, we track your flight automatically. Delayed? We'll be there when you actually land.

## 3. Allow Extra Time
For {{airport}} Airport, we recommend arriving 3 hours before international flights and 2 hours for domestic.

## 4. Consider a {{vehicle}}
For longer journeys to {{destination}}, traveling in a comfortable {{vehicle}} makes all the difference.

## 5. Know Your Terminal
{{airport}} has multiple terminals. Make sure you know which one you need!

## 6. Pack Smart
Our vehicles accommodate standard luggage. Got extra bags? Let us know when booking.

## 7. Use Meet & Greet Service
Our drivers will meet you in arrivals with a name board. No searching for your ride.

## 8. Keep Important Documents Handy
Passport, tickets, booking confirmation - keep them accessible.

## 9. Charge Your Devices
Our vehicles have charging ports so you can stay connected during your journey.

## 10. Relax and Enjoy
With {{benefit}}, you can sit back and enjoy the ride to {{destination}}.

Ready to book? Get your instant quote today!
`,
    excerpt: "Expert tips for stress-free airport travel to {{destination}}. Book reliable transfers with fixed prices.",
    category: "travel-tips",
    tags: ["travel tips", "{{destination}}", "airport advice"],
    metaTitle: "10 Tips for Stress-Free Travel to {{destination}}",
    metaDescription: "Expert airport travel tips for {{destination}}. Book professional transfers with {{benefit}}.",
    variables: ["airport", "destination", "destination_slug", "vehicle", "benefit"]
  },
  {
    title: "Why {{service}} Makes All the Difference",
    slug: "why-{{service_slug}}-makes-difference",
    content: `# Why {{service}} Makes All the Difference

When it comes to airport transfers, {{service}} isn't just a nice-to-have - it's essential for a stress-free journey.

## The {{service}} Advantage

### Professional Standards
Our commitment to {{service}} means every journey is handled with care and precision.

### Customer Satisfaction
{{benefit}} isn't just a promise - it's what our customers experience every single trip.

### Reliability
From {{airport}} to {{destination}}, we deliver consistent, high-quality service.

## What Our Customers Say

"The {{service}} was exceptional. {{benefit}} made my business trip so much easier." - Business Traveler

"Traveling with family to {{destination}} was stress-free thanks to their attention to detail." - Family Customer

## Book With Confidence

Experience the difference that {{service}} makes. Book your next airport transfer today and enjoy:

- {{benefit}}
- Professional drivers
- Clean, comfortable {{vehicle}} options
- Real-time flight tracking
- Fixed, transparent pricing

Get your instant quote now!
`,
    excerpt: "Discover why {{service}} is essential for stress-free airport transfers.",
    category: "services",
    tags: ["{{service}}", "quality service", "airport transfer"],
    metaTitle: "{{service}} - The Key to Great Airport Transfers",
    metaDescription: "Experience the difference {{service}} makes. Professional airport transfers with {{benefit}}.",
    variables: ["service", "service_slug", "benefit", "airport", "destination", "vehicle"]
  }
];

// Pre-built social post templates
const SOCIAL_TEMPLATES = [
  {
    platform: "facebook",
    content: "✈️ Flying from {{airport}} soon? Book your airport transfer today and enjoy {{benefit}}!\n\n🚗 Professional drivers\n⏰ Flight tracking included\n💰 Fixed prices - no surprises\n\nBook now: [link]\n\n#AirportTransfer #{{airport}} #LondonTravel",
    hashtags: ["AirportTransfer", "LondonTravel", "{{airport}}"],
    variables: ["airport", "benefit"]
  },
  {
    platform: "facebook",
    content: "Heading to {{destination}}? ✨\n\nOur {{vehicle}} service offers:\n✅ {{benefit}}\n✅ Door-to-door convenience\n✅ Comfortable journey\n\nGet your instant quote today! 🚗\n\n#{{destination}} #Transport #Travel",
    hashtags: ["Transport", "Travel", "{{destination}}"],
    variables: ["destination", "vehicle", "benefit"]
  },
  {
    platform: "twitter",
    content: "Flying from {{airport}}? ✈️ Book your transfer now!\n\n✅ {{benefit}}\n✅ Fixed prices\n✅ Flight tracking\n\n#AirportTransfer #London",
    hashtags: ["AirportTransfer", "London"],
    variables: ["airport", "benefit"]
  },
  {
    platform: "twitter",
    content: "{{service}} is what sets us apart! 🚗\n\nBook your {{airport}} transfer today and experience the difference.\n\n#{{airport}} #Travel #Service",
    hashtags: ["Travel", "Service"],
    variables: ["service", "airport"]
  },
  {
    platform: "linkedin",
    content: "Business travel made simple.\n\nOur {{service}} ensures your {{airport}} transfer runs smoothly every time. {{benefit}} comes as standard.\n\nProfessional drivers • Fixed prices • Flight tracking\n\nPerfect for corporate travelers who value reliability and comfort.\n\n#BusinessTravel #CorporateTransport #{{airport}}",
    hashtags: ["BusinessTravel", "CorporateTransport"],
    variables: ["service", "airport", "benefit"]
  },
  {
    platform: "instagram",
    content: "Your journey starts here! 🚗✨\n\nFrom {{airport}} to {{destination}} in comfort and style.\n\n📍 {{benefit}}\n🚗 {{vehicle}}\n⭐ Professional service\n\nBook now - link in bio!\n\n#LondonLife #Travel #AirportTransfer #{{airport}} #Luxury",
    hashtags: ["LondonLife", "Travel", "AirportTransfer", "Luxury"],
    variables: ["airport", "destination", "vehicle", "benefit"]
  }
];

// Pre-built ad templates
const AD_TEMPLATES = [
  {
    platform: "google_ads",
    headline: "{{airport}} Airport Transfers - {{benefit}}",
    description: "Professional airport transfer service from {{airport}}. Fixed prices, flight tracking, comfortable {{vehicle}}. Book online now!",
    callToAction: "Book Now",
    variables: ["airport", "benefit", "vehicle"]
  },
  {
    platform: "google_ads",
    headline: "{{destination}} Transfers from £40",
    description: "Reliable transfers to {{destination}}. {{benefit}}. Professional drivers, clean vehicles. Get instant quote!",
    callToAction: "Get Quote",
    variables: ["destination", "benefit"]
  },
  {
    platform: "facebook",
    headline: "{{airport}} to {{destination}} - Easy Booking",
    description: "Skip the queues! Book your {{airport}} airport transfer online. {{benefit}} guaranteed. Professional {{vehicle}} service.",
    callToAction: "Book Transfer",
    variables: ["airport", "destination", "benefit", "vehicle"]
  },
  {
    platform: "linkedin",
    headline: "Executive {{airport}} Transfers",
    description: "Corporate travel made easy. {{service}} for business professionals. {{benefit}} with every booking.",
    callToAction: "Learn More",
    variables: ["airport", "service", "benefit"]
  }
];

export class FreeContentEngine {
  // Substitute variables in template content
  private static substituteVariables(template: string, variables: Record<string, string>): string {
    let result = template;
    for (const [key, value] of Object.entries(variables)) {
      const regex = new RegExp(`\\{\\{${key}\\}\\}`, 'gi');
      result = result.replace(regex, value);
    }
    return result;
  }

  // Get random item from array
  private static getRandomItem<T>(arr: readonly T[] | T[]): T {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  // Generate random variable values
  private static getRandomVariables(): Record<string, string> {
    const airport = this.getRandomItem(DEFAULT_KEYWORDS.airports);
    const destination = this.getRandomItem(DEFAULT_KEYWORDS.destinations);
    const vehicle = this.getRandomItem(DEFAULT_KEYWORDS.vehicles);
    const service = this.getRandomItem(DEFAULT_KEYWORDS.services);
    const benefit = this.getRandomItem(DEFAULT_KEYWORDS.benefits);

    return {
      airport,
      airport_slug: airport.toLowerCase().replace(/\s+/g, '-'),
      destination,
      destination_slug: destination.toLowerCase().replace(/\s+/g, '-'),
      vehicle,
      service,
      service_slug: service.toLowerCase().replace(/\s+/g, '-'),
      benefit
    };
  }

  // Generate a blog post from templates (FREE - no API call)
  static async generateBlogPost(websiteId?: string): Promise<{
    success: boolean;
    blog?: any;
    error?: string;
  }> {
    try {
      const template = this.getRandomItem(BLOG_TEMPLATES);
      const variables = this.getRandomVariables();
      
      const title = this.substituteVariables(template.title, variables);
      const slug = this.substituteVariables(template.slug, variables) + '-' + Date.now();
      const content = this.substituteVariables(template.content, variables);
      const excerpt = this.substituteVariables(template.excerpt, variables);
      const metaTitle = this.substituteVariables(template.metaTitle, variables);
      const metaDescription = this.substituteVariables(template.metaDescription, variables);
      const tags = template.tags.map(tag => this.substituteVariables(tag, variables));

      const blog = await storage.createSeoBlog({
        websiteId,
        title,
        slug,
        content,
        excerpt,
        category: template.category,
        tags,
        metaTitle,
        metaDescription,
        status: "draft"
      });

      return { success: true, blog };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  // Generate social posts from templates (FREE - no API call)
  static async generateSocialPosts(websiteId?: string, platforms?: string[]): Promise<{
    success: boolean;
    posts: any[];
    error?: string;
  }> {
    try {
      const posts: any[] = [];
      const targetPlatforms = platforms || ['facebook', 'twitter', 'linkedin', 'instagram'];
      
      for (const platform of targetPlatforms) {
        const platformTemplates = SOCIAL_TEMPLATES.filter(t => t.platform === platform);
        if (platformTemplates.length === 0) continue;
        
        const template = this.getRandomItem(platformTemplates);
        const variables = this.getRandomVariables();
        
        const content = this.substituteVariables(template.content, variables);
        const hashtags = template.hashtags.map(tag => this.substituteVariables(tag, variables));

        const post = await storage.createSocialPost({
          websiteId,
          platform,
          content,
          hashtags,
          status: "draft"
        });

        posts.push(post);
      }

      return { success: true, posts };
    } catch (error: any) {
      return { success: false, posts: [], error: error.message };
    }
  }

  // Generate ad copy from templates (FREE - no API call)
  static async generateAdCopy(websiteId?: string, platforms?: string[]): Promise<{
    success: boolean;
    ads: any[];
    error?: string;
  }> {
    try {
      const ads: any[] = [];
      const targetPlatforms = platforms || ['google_ads', 'facebook'];
      
      for (const platform of targetPlatforms) {
        const platformTemplates = AD_TEMPLATES.filter(t => t.platform === platform);
        if (platformTemplates.length === 0) continue;
        
        const template = this.getRandomItem(platformTemplates);
        const variables = this.getRandomVariables();
        
        const headline = this.substituteVariables(template.headline, variables);
        const description = this.substituteVariables(template.description, variables);

        const ad = await storage.createAiContentVariant({
          websiteId,
          contentType: "ad_copy",
          platform,
          title: headline,
          content: JSON.stringify({
            headline,
            description,
            callToAction: template.callToAction
          }),
          targetSector: "airport_transfer",
          qualityScore: 70,
          status: "draft"
        });

        ads.push(ad);
      }

      return { success: true, ads };
    } catch (error: any) {
      return { success: false, ads: [], error: error.message };
    }
  }

  // Generate full content package (FREE - no API calls)
  static async generateFullContentPackage(websiteId?: string): Promise<{
    success: boolean;
    blogs: any[];
    socialPosts: any[];
    ads: any[];
    message: string;
  }> {
    const results = {
      success: true,
      blogs: [] as any[],
      socialPosts: [] as any[],
      ads: [] as any[],
      message: ""
    };

    // Generate 1 blog post
    const blogResult = await this.generateBlogPost(websiteId);
    if (blogResult.success && blogResult.blog) {
      results.blogs.push(blogResult.blog);
    }

    // Generate social posts for all platforms
    const socialResult = await this.generateSocialPosts(websiteId);
    if (socialResult.success) {
      results.socialPosts = socialResult.posts;
    }

    // Generate ad copy
    const adResult = await this.generateAdCopy(websiteId);
    if (adResult.success) {
      results.ads = adResult.ads;
    }

    results.message = `Generated ${results.blogs.length} blog(s), ${results.socialPosts.length} social post(s), and ${results.ads.length} ad(s) - completely FREE!`;

    return results;
  }

  // Rule-based optimization (FREE - no API call)
  static async runOptimization(): Promise<{
    success: boolean;
    improvements: string[];
    message: string;
  }> {
    const improvements: string[] = [];

    try {
      // Get all content variants
      const variants = await storage.getAiContentVariants();
      
      for (const variant of variants) {
        // Rule: If CTR < 1% and impressions > 100, mark as underperforming
        const ctr = variant.clicks && variant.impressions 
          ? (variant.clicks / variant.impressions) * 100 
          : 0;
        
        if (variant.impressions && variant.impressions > 100 && ctr < 1.0) {
          await storage.updateAiContentVariant(variant.id, { status: "paused" });
          improvements.push(`Paused underperforming ${variant.contentType} (CTR: ${ctr.toFixed(2)}%)`);
        }
        
        // Rule: If CTR > 3%, mark as winner
        if (variant.impressions && variant.impressions > 100 && ctr > 3.0) {
          improvements.push(`Identified high performer: ${variant.contentType} (CTR: ${ctr.toFixed(2)}%)`);
        }
      }

      // Auto-generate new content to replace paused ones
      if (improvements.length > 0) {
        const newContent = await this.generateFullContentPackage();
        improvements.push(`Generated replacement content: ${newContent.message}`);
      }

      return {
        success: true,
        improvements,
        message: improvements.length > 0 
          ? `Optimization complete: ${improvements.length} actions taken` 
          : "No optimization needed - all content performing well"
      };
    } catch (error: any) {
      return {
        success: false,
        improvements: [],
        message: error.message
      };
    }
  }

  // Seed initial templates to database
  static async seedTemplates(): Promise<void> {
    // This would populate the database with the templates
    // For now, templates are stored in code for simplicity
    console.log("Template library ready with", BLOG_TEMPLATES.length, "blog templates,", 
      SOCIAL_TEMPLATES.length, "social templates,", AD_TEMPLATES.length, "ad templates");
  }
}

export default FreeContentEngine;

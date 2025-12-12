import OpenAI from "openai";
import { storage } from "./storage";
import type { 
  InsertAiContentVariant, 
  InsertAiOptimizationRun,
  InsertSectorProfile,
  InsertAiGeneratedImage,
  AiContentVariant,
  SectorProfile
} from "@shared/schema";

const openai = new OpenAI({
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
});

export interface GenerationResult {
  success: boolean;
  content?: any;
  error?: string;
  tokensUsed?: number;
}

export interface OptimizationResult {
  runId: string;
  improvements: string[];
  variantsCreated: number;
  variantsRetired: number;
  recommendations: string;
}

export class AIEngine {
  private static async analyzeWebsiteSector(websiteUrl: string): Promise<{
    sector: string;
    keywords: string[];
    audience: string;
    painPoints: string[];
    sellingPoints: string[];
  }> {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are a marketing analyst specializing in sector identification and keyword research. Analyze websites and identify their business sector, target keywords, and marketing opportunities."
        },
        {
          role: "user",
          content: `Analyze this website URL and identify:
1. Primary business sector (e.g., airport_transfer, luxury_travel, corporate_transport, tourism)
2. Top 10 SEO keywords to target
3. Target audience description
4. Top 5 customer pain points this business solves
5. Top 5 unique selling points to emphasize

Website: ${websiteUrl}

Respond in JSON format:
{
  "sector": "sector_name",
  "keywords": ["keyword1", "keyword2", ...],
  "audience": "description of target audience",
  "painPoints": ["pain1", "pain2", ...],
  "sellingPoints": ["usp1", "usp2", ...]
}`
        }
      ],
      response_format: { type: "json_object" }
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    return {
      sector: result.sector || "general",
      keywords: result.keywords || [],
      audience: result.audience || "",
      painPoints: result.painPoints || [],
      sellingPoints: result.sellingPoints || []
    };
  }

  static async analyzeSectorForWebsite(websiteId: string, websiteUrl: string): Promise<SectorProfile> {
    const analysis = await this.analyzeWebsiteSector(websiteUrl);
    
    const profile = await storage.createSectorProfile({
      websiteId,
      sectorName: analysis.sector,
      primaryKeywords: analysis.keywords.slice(0, 5),
      secondaryKeywords: analysis.keywords.slice(5),
      targetAudience: analysis.audience,
      painPoints: analysis.painPoints,
      uniqueSellingPoints: analysis.sellingPoints,
      contentAngles: []
    });

    return profile;
  }

  static async generateBlogPost(
    websiteId: string | undefined,
    sector: string,
    keywords: string[],
    websiteUrl?: string
  ): Promise<GenerationResult> {
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: `You are an expert SEO content writer specializing in the ${sector} industry. Create engaging, informative blog posts optimized for search engines while providing genuine value to readers.`
          },
          {
            role: "user",
            content: `Create a comprehensive SEO-optimized blog post for a ${sector} business${websiteUrl ? ` (${websiteUrl})` : ''}.

Target keywords: ${keywords.join(", ")}

Requirements:
1. Create a compelling title with primary keyword
2. Write 800-1200 words of valuable content
3. Include H2 and H3 subheadings
4. Natural keyword integration (2-3% density)
5. Include a call-to-action at the end
6. Write meta description (150-160 chars)

Respond in JSON format:
{
  "title": "Blog Post Title",
  "metaDescription": "SEO meta description here",
  "content": "Full blog post content in markdown format",
  "excerpt": "2-3 sentence summary",
  "suggestedTags": ["tag1", "tag2", ...]
}`
          }
        ],
        response_format: { type: "json_object" }
      });

      const result = JSON.parse(response.choices[0].message.content || "{}");
      const tokensUsed = response.usage?.total_tokens || 0;

      const variant = await storage.createAiContentVariant({
        websiteId,
        contentType: "blog",
        title: result.title,
        content: result.content,
        targetKeywords: keywords,
        targetSector: sector,
        qualityScore: 80,
        status: "draft"
      });

      const slug = result.title?.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'untitled';
      
      await storage.createSeoBlog({
        websiteId,
        title: result.title,
        slug: slug + '-' + Date.now(),
        content: result.content,
        excerpt: result.excerpt,
        category: sector,
        tags: result.suggestedTags || keywords,
        metaTitle: result.title,
        metaDescription: result.metaDescription,
        status: "draft"
      });

      return {
        success: true,
        content: { ...result, variantId: variant.id },
        tokensUsed
      };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  static async generateAdCopy(
    websiteId: string | undefined,
    platform: string,
    sector: string,
    keywords: string[],
    websiteUrl?: string
  ): Promise<GenerationResult> {
    try {
      const platformSpecs: Record<string, string> = {
        google_ads: "Headlines: max 30 chars each (provide 5). Descriptions: max 90 chars each (provide 3).",
        facebook: "Primary text: 125 chars. Headline: 40 chars. Description: 30 chars. Also suggest image concept.",
        instagram: "Caption: 150 chars max. Include relevant hashtags. Suggest image concept.",
        linkedin: "Professional tone. Headline: 70 chars. Body: 300 chars. CTA text.",
        twitter: "Tweet: 280 chars max. Include hashtags and CTA.",
        tiktok: "Hook: 10 words max. Description: 150 chars. Trending hashtags.",
      };

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: `You are an expert digital advertising copywriter specializing in ${platform} ads for the ${sector} industry. Create compelling ad copy that drives clicks and conversions.`
          },
          {
            role: "user",
            content: `Create optimized ad copy for ${platform} advertising.

Business sector: ${sector}
${websiteUrl ? `Website: ${websiteUrl}` : ''}
Target keywords: ${keywords.join(", ")}

Platform specifications:
${platformSpecs[platform] || "Create engaging ad copy appropriate for the platform."}

Respond in JSON format:
{
  "headlines": ["headline1", "headline2", ...],
  "descriptions": ["desc1", "desc2", ...],
  "primaryText": "main ad copy",
  "callToAction": "CTA text",
  "hashtags": ["hashtag1", "hashtag2"],
  "imagePrompt": "description for AI image generation",
  "targetAudience": "who this ad targets"
}`
          }
        ],
        response_format: { type: "json_object" }
      });

      const result = JSON.parse(response.choices[0].message.content || "{}");
      const tokensUsed = response.usage?.total_tokens || 0;

      const variant = await storage.createAiContentVariant({
        websiteId,
        contentType: "ad_copy",
        platform,
        title: result.headlines?.[0] || "Ad Copy",
        content: JSON.stringify(result),
        targetKeywords: keywords,
        targetSector: sector,
        qualityScore: 75,
        status: "draft"
      });

      return {
        success: true,
        content: { ...result, variantId: variant.id },
        tokensUsed
      };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  static async generateSocialPost(
    websiteId: string | undefined,
    platform: string,
    sector: string,
    topic?: string
  ): Promise<GenerationResult> {
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: `You are a social media manager creating engaging ${platform} content for a ${sector} business.`
          },
          {
            role: "user",
            content: `Create an engaging ${platform} post${topic ? ` about: ${topic}` : ''}.

Business sector: ${sector}

Requirements:
- Match ${platform}'s tone and style
- Include relevant hashtags
- Include a call-to-action
- Be authentic and engaging

Respond in JSON format:
{
  "content": "The full post text",
  "hashtags": ["hashtag1", "hashtag2", ...],
  "suggestedImagePrompt": "AI image prompt for accompanying visual",
  "bestPostingTime": "suggested time to post",
  "engagementTips": ["tip1", "tip2"]
}`
          }
        ],
        response_format: { type: "json_object" }
      });

      const result = JSON.parse(response.choices[0].message.content || "{}");
      const tokensUsed = response.usage?.total_tokens || 0;

      const variant = await storage.createAiContentVariant({
        websiteId,
        contentType: "social_post",
        platform,
        content: result.content,
        targetSector: sector,
        qualityScore: 70,
        status: "draft"
      });

      await storage.createSocialPost({
        websiteId,
        platform,
        content: result.content,
        hashtags: result.hashtags,
        status: "draft"
      });

      return {
        success: true,
        content: { ...result, variantId: variant.id },
        tokensUsed
      };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  static async generateImage(
    websiteId: string | undefined,
    prompt: string,
    purpose: string,
    platform?: string
  ): Promise<GenerationResult> {
    try {
      const response = await openai.images.generate({
        model: "gpt-image-1",
        prompt: `Professional marketing image for ${purpose}: ${prompt}. Clean, modern, high-quality commercial style.`,
        n: 1,
        size: "1024x1024",
      });

      const imageData = response.data?.[0];
      const imageUrl = imageData?.url || (imageData as any)?.b64_json;
      
      if (!imageUrl) {
        return { success: false, error: "No image generated" };
      }

      const image = await storage.createAiGeneratedImage({
        websiteId,
        prompt,
        revisedPrompt: (imageData as any)?.revised_prompt,
        imageUrl,
        purpose,
        platform,
        status: "active"
      });

      return {
        success: true,
        content: { imageId: image.id, imageUrl, prompt }
      };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  static async analyzeAndOptimize(websiteId?: string): Promise<OptimizationResult> {
    const run = await storage.createAiOptimizationRun({
      websiteId,
      runType: "self_correction",
      status: "running",
      contentType: "all"
    });

    try {
      const variants = await storage.getAiContentVariants(websiteId);
      const activeVariants = variants.filter(v => v.status === 'active' && v.impressions && v.impressions > 100);
      
      const improvements: string[] = [];
      let variantsCreated = 0;
      let variantsRetired = 0;

      for (const variant of activeVariants) {
        const ctr = variant.clicks && variant.impressions 
          ? (variant.clicks / variant.impressions) * 100 
          : 0;
        
        if (ctr < 1.0) {
          const response = await openai.chat.completions.create({
            model: "gpt-4o",
            messages: [
              {
                role: "system",
                content: "You are a conversion rate optimization expert. Analyze underperforming content and suggest improvements."
              },
              {
                role: "user",
                content: `This ${variant.contentType} content has a CTR of ${ctr.toFixed(2)}%, which is below target.

Current content:
${variant.content}

Platform: ${variant.platform || 'general'}
Keywords: ${variant.targetKeywords?.join(', ') || 'none'}

Provide an improved version with:
1. Stronger hook/headline
2. Clearer value proposition
3. Better call-to-action

Respond in JSON:
{
  "improvedContent": "the improved content",
  "changes": ["change1", "change2"],
  "expectedImprovement": "expected % CTR increase"
}`
              }
            ],
            response_format: { type: "json_object" }
          });

          const result = JSON.parse(response.choices[0].message.content || "{}");
          
          await storage.createAiContentVariant({
            websiteId: variant.websiteId || undefined,
            contentType: variant.contentType,
            platform: variant.platform || undefined,
            title: variant.title || undefined,
            content: result.improvedContent,
            targetKeywords: variant.targetKeywords || undefined,
            targetSector: variant.targetSector || undefined,
            variant: variant.variant === 'A' ? 'B' : 'A',
            parentVariantId: variant.id,
            qualityScore: (variant.qualityScore || 0) + 10,
            status: "draft"
          });

          await storage.updateAiContentVariant(variant.id, { status: "paused" });
          
          improvements.push(`Improved ${variant.contentType}: ${result.changes?.join(', ')}`);
          variantsCreated++;
        }

        if (ctr > 3.0 && !variant.isWinner) {
          await storage.updateAiContentVariant(variant.id, { status: 'active' } as any);
          improvements.push(`Marked ${variant.contentType} as winner (CTR: ${ctr.toFixed(2)}%)`);
        }
      }

      const recommendations = await this.generateRecommendations(websiteId, variants);

      await storage.updateAiOptimizationRun(run.id, {
        status: "completed",
        variantsAnalyzed: activeVariants.length,
        variantsCreated,
        variantsRetired,
        improvements,
        recommendations: JSON.stringify(recommendations),
        completedAt: new Date()
      });

      return {
        runId: run.id,
        improvements,
        variantsCreated,
        variantsRetired,
        recommendations: JSON.stringify(recommendations)
      };
    } catch (error: any) {
      await storage.updateAiOptimizationRun(run.id, {
        status: "failed",
        errorMessage: error.message,
        completedAt: new Date()
      });
      throw error;
    }
  }

  private static async generateRecommendations(
    websiteId: string | undefined,
    variants: AiContentVariant[]
  ): Promise<any> {
    const stats = {
      totalVariants: variants.length,
      activeVariants: variants.filter(v => v.status === 'active').length,
      avgCTR: variants.reduce((sum, v) => sum + (Number(v.ctr) || 0), 0) / (variants.length || 1),
      topPerformers: variants.filter(v => v.isWinner).length,
      byType: {} as Record<string, number>
    };

    variants.forEach(v => {
      stats.byType[v.contentType] = (stats.byType[v.contentType] || 0) + 1;
    });

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are a digital marketing strategist. Analyze content performance and provide actionable recommendations."
        },
        {
          role: "user",
          content: `Analyze this content performance data and provide strategic recommendations:

${JSON.stringify(stats, null, 2)}

Provide 5 specific, actionable recommendations in JSON:
{
  "recommendations": [
    {"priority": "high/medium/low", "action": "specific action", "expectedImpact": "expected result"},
    ...
  ],
  "contentGaps": ["gap1", "gap2"],
  "nextSteps": ["step1", "step2"]
}`
        }
      ],
      response_format: { type: "json_object" }
    });

    return JSON.parse(response.choices[0].message.content || "{}");
  }

  static async generateFullCampaign(
    websiteId: string | undefined,
    websiteUrl: string,
    options: {
      generateBlogs?: boolean;
      generateAds?: boolean;
      generateSocial?: boolean;
      generateImages?: boolean;
      platforms?: string[];
    } = {}
  ): Promise<{
    sectorProfile: SectorProfile | null;
    blogs: GenerationResult[];
    ads: GenerationResult[];
    socialPosts: GenerationResult[];
    images: GenerationResult[];
  }> {
    const {
      generateBlogs = true,
      generateAds = true,
      generateSocial = true,
      generateImages = true,
      platforms = ['google_ads', 'facebook', 'instagram', 'linkedin']
    } = options;

    const results = {
      sectorProfile: null as SectorProfile | null,
      blogs: [] as GenerationResult[],
      ads: [] as GenerationResult[],
      socialPosts: [] as GenerationResult[],
      images: [] as GenerationResult[]
    };

    try {
      const analysis = await this.analyzeWebsiteSector(websiteUrl);
      
      if (websiteId) {
        results.sectorProfile = await storage.createSectorProfile({
          websiteId,
          sectorName: analysis.sector,
          primaryKeywords: analysis.keywords.slice(0, 5),
          secondaryKeywords: analysis.keywords.slice(5),
          targetAudience: analysis.audience,
          painPoints: analysis.painPoints,
          uniqueSellingPoints: analysis.sellingPoints,
          contentAngles: []
        });
      }

      if (generateBlogs) {
        const blogResult = await this.generateBlogPost(
          websiteId,
          analysis.sector,
          analysis.keywords,
          websiteUrl
        );
        results.blogs.push(blogResult);
      }

      if (generateAds) {
        for (const platform of platforms) {
          const adResult = await this.generateAdCopy(
            websiteId,
            platform,
            analysis.sector,
            analysis.keywords,
            websiteUrl
          );
          results.ads.push(adResult);
        }
      }

      if (generateSocial) {
        const socialPlatforms = ['facebook', 'twitter', 'linkedin', 'instagram'];
        for (const platform of socialPlatforms) {
          const socialResult = await this.generateSocialPost(
            websiteId,
            platform,
            analysis.sector
          );
          results.socialPosts.push(socialResult);
        }
      }

      if (generateImages) {
        const imagePrompts = [
          `Professional ${analysis.sector} service - clean modern design`,
          `Happy customers using ${analysis.sector} service`,
          `Premium vehicle or service for ${analysis.sector}`
        ];
        
        for (const prompt of imagePrompts) {
          const imageResult = await this.generateImage(
            websiteId,
            prompt,
            'marketing',
            'general'
          );
          results.images.push(imageResult);
        }
      }

    } catch (error: any) {
      console.error("Campaign generation error:", error);
    }

    return results;
  }
}

export default AIEngine;

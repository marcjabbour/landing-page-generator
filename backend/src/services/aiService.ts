import OpenAI from 'openai';
import { IHeroSection, IBenefitsSection, IFeaturesSection, IDesignSystem } from '../models/Project';

let openai: OpenAI | null = null;

const getOpenAIClient = (): OpenAI => {
  if (!openai) {
    if (!process.env.OPENAI_API_KEY) {
      throw new Error('OPENAI_API_KEY environment variable is required');
    }
    openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }
  return openai;
};

export interface GeneratedContent {
  hero: IHeroSection;
  benefits: IBenefitsSection;
  features: IFeaturesSection;
  designSystem: IDesignSystem;
}

export class AIService {
  private static async callOpenAI(prompt: string): Promise<string> {
    const client = getOpenAIClient();
    const completion = await client.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: "You are a professional copywriter specializing in landing pages. Always return valid JSON in the exact format requested."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.7,
    });

    return completion.choices[0]?.message?.content || '';
  }

  static async generateInitialContent(userPrompt: string): Promise<GeneratedContent> {
    const prompt = `
Generate a complete landing page with design system for: "${userPrompt}"

Analyze the business/product and determine:
1. Industry type (e.g., tech, food, healthcare, etc.)
2. Appropriate design style (modern, classic, minimalist, bold, elegant, playful)
3. Color scheme that matches the brand personality
4. Typography that fits the industry and style
5. Hero background image concept

Return a JSON object with this exact structure:
{
  "hero": {
    "title": "Compelling main headline (max 60 chars)",
    "description": "Engaging description that explains the value proposition (max 150 chars)",
    "ctaText": "Action-oriented button text (max 20 chars)",
    "ctaUrl": "#",
    "backgroundImage": "Brief description for hero background image (e.g., 'Modern coffee shop interior with warm lighting')",
    "style": {
      "gradientStart": "#hex-color (hero section gradient start)",
      "gradientEnd": "#hex-color (hero section gradient end)",
      "textColor": "#ffffff (hero text color)",
      "titleColor": "#ffffff (hero title color)",
      "accentColor": "#hex-color (hero CTA button color)"
    }
  },
  "benefits": {
    "title": "Why Choose Us section title",
    "description": "Brief intro to the benefits section",
    "benefits": [
      {
        "title": "Benefit 1 title",
        "description": "Clear explanation of this benefit",
        "icon": "💡"
      },
      {
        "title": "Benefit 2 title",
        "description": "Clear explanation of this benefit",
        "icon": "⚡"
      },
      {
        "title": "Benefit 3 title",
        "description": "Clear explanation of this benefit",
        "icon": "🎯"
      }
    ],
    "style": {
      "gradientStart": "#hex-color (benefits section gradient start)",
      "gradientEnd": "#hex-color (benefits section gradient end)",
      "textColor": "#ffffff (benefits text color)",
      "titleColor": "#ffffff (benefits title color)",
      "accentColor": "#hex-color (benefits accent color)"
    }
  },
  "features": {
    "title": "Features section title",
    "description": "Brief intro to the features",
    "features": [
      "Feature 1 description",
      "Feature 2 description",
      "Feature 3 description",
      "Feature 4 description",
      "Feature 5 description"
    ],
    "style": {
      "gradientStart": "#hex-color (features section gradient start)",
      "gradientEnd": "#hex-color (features section gradient end)",
      "textColor": "#ffffff (features text color)",
      "titleColor": "#ffffff (features title color)",
      "accentColor": "#hex-color (features accent color)"
    }
  },
  "designSystem": {
    "colorScheme": {
      "primary": "#hex-color (main brand color)",
      "secondary": "#hex-color (complementary color)",
      "accent": "#hex-color (call-to-action color)",
      "background": "#ffffff (always use white or very light colors for card backgrounds)",
      "text": "#hex-color (dark color for readability, must contrast well with background)",
      "textLight": "#hex-color (medium dark color for secondary text)",
      "benefitsGradientStart": "#hex-color (benefits section gradient start)",
      "benefitsGradientEnd": "#hex-color (benefits section gradient end)",
      "featuresGradientStart": "#hex-color (features section gradient start)",
      "featuresGradientEnd": "#hex-color (features section gradient end)"
    },
    "typography": {
      "headingFont": "Google Font name for headings",
      "bodyFont": "Google Font name for body text",
      "headingFontUrl": "https://fonts.googleapis.com/css2?family=Font+Name:wght@400;600;700&display=swap",
      "bodyFontUrl": "https://fonts.googleapis.com/css2?family=Font+Name:wght@300;400;500&display=swap"
    },
    "style": "modern|classic|minimalist|bold|elegant|playful",
    "industry": "industry category"
  }
}

Choose colors and fonts that authentically represent the business type and create a cohesive, professional brand experience.

IMPORTANT: Ensure proper color contrast:
- Background should always be white (#ffffff) or very light colors for readability
- Text colors should be dark (#2c3e50 or similar) to contrast well with light backgrounds
- Never use similar colors for background and text
- Test accessibility by ensuring at least 4.5:1 contrast ratio`;

    const response = await this.callOpenAI(prompt);

    try {
      return JSON.parse(response);
    } catch (error) {
      throw new Error('Failed to parse AI response as JSON');
    }
  }

  static async editSection(
    sectionType: 'hero' | 'benefits' | 'features' | 'design',
    elementType: string,
    currentContent: any,
    editInstruction: string
  ): Promise<any> {
    // Check if this is an image-related request for hero section
    const isImageRequest = sectionType === 'hero' &&
      (editInstruction.toLowerCase().includes('image') ||
       editInstruction.toLowerCase().includes('picture') ||
       editInstruction.toLowerCase().includes('photo') ||
       editInstruction.toLowerCase().includes('visual') ||
       editInstruction.toLowerCase().includes('background'));

    // Enhanced prompt for image-related requests
    const prompt = isImageRequest ? `
Current ${sectionType} section content:
${JSON.stringify(currentContent, null, 2)}

User wants to edit the "${elementType}" with this instruction: "${editInstruction}"

IMPORTANT: If the user is requesting a new image, change in image, or describing what the image should look like, you MUST update the "backgroundImage" field with a detailed description for image generation (NOT a URL).

Examples:
- "regenerate image" → use current description or create one based on hero content
- "make the image show a coffee shop" → set backgroundImage to "Modern coffee shop interior with warm lighting and customers"
- "change image to sunset" → set backgroundImage to "Beautiful sunset landscape with warm colors"

Return the complete updated ${sectionType} section as JSON, modifying what the user requested while keeping everything else the same.

${this.getSectionSchema(sectionType)}` : `
Current ${sectionType} section content:
${JSON.stringify(currentContent, null, 2)}

User wants to edit the "${elementType}" with this instruction: "${editInstruction}"

Return the complete updated ${sectionType} section as JSON, modifying only what the user requested while keeping everything else exactly the same.

${this.getSectionSchema(sectionType)}`;

    const response = await this.callOpenAI(prompt);

    try {
      const updatedContent = JSON.parse(response);

      // If this is a hero section with image changes, generate a new image
      if (isImageRequest && sectionType === 'hero') {
        try {
          let imageDescription: string;

          // Priority 1: Check if AI extracted a new description from user's instruction
          if (updatedContent.backgroundImage &&
              typeof updatedContent.backgroundImage === 'string' &&
              !updatedContent.backgroundImage.startsWith('http') &&
              updatedContent.backgroundImage !== currentContent.backgroundImage) {
            imageDescription = updatedContent.backgroundImage;
          }
          // Priority 2: Extract description directly from user instruction if it contains image details
          else if (this.containsImageDescription(editInstruction)) {
            imageDescription = this.extractImageDescription(editInstruction, updatedContent.title || currentContent.title);
          }
          // Priority 3: Use current description if available and not a URL
          else if (currentContent.backgroundImage &&
                   typeof currentContent.backgroundImage === 'string' &&
                   !currentContent.backgroundImage.startsWith('http')) {
            imageDescription = currentContent.backgroundImage;
          }
          // Priority 4: Create description from hero content
          else {
            imageDescription = `Professional hero image for ${updatedContent.title || currentContent.title}. ${updatedContent.description || currentContent.description}`;
          }

          const newImageUrl = await this.generateHeroImage(imageDescription);
          if (newImageUrl) {
            updatedContent.backgroundImage = newImageUrl;
          } else {
            // If image generation failed, keep existing image or set placeholder
            updatedContent.backgroundImage = currentContent.backgroundImage || null;
          }
        } catch (imageError) {
          console.error('Failed to regenerate hero image:', imageError);
          // Keep the existing image on failure
          updatedContent.backgroundImage = currentContent.backgroundImage;
        }
      }

      return updatedContent;
    } catch (error) {
      throw new Error('Failed to parse AI edit response as JSON');
    }
  }

  private static containsImageDescription(instruction: string): boolean {
    const imageKeywords = ['show', 'display', 'picture of', 'image of', 'background with', 'scene with', 'featuring'];
    const lowerInstruction = instruction.toLowerCase();
    return imageKeywords.some(keyword => lowerInstruction.includes(keyword));
  }

  private static extractImageDescription(instruction: string, heroTitle: string): string {
    // Try to extract meaningful image description from user instruction
    const lowerInstruction = instruction.toLowerCase();

    // Remove common instruction prefixes to get to the actual description
    const cleanedInstruction = instruction
      .replace(/^(regenerate|generate|create|make|change|update)\s+(the\s+)?(image|picture|photo|background)\s+(to\s+|with\s+|of\s+|showing\s+)?/i, '')
      .replace(/^(show|display)\s+/i, '')
      .trim();

    // If we extracted something meaningful, use it, otherwise fallback
    if (cleanedInstruction.length > 5) {
      return `Professional hero image: ${cleanedInstruction}. High quality, suitable for business website.`;
    } else {
      return `Professional hero image for ${heroTitle}. Modern, clean, high-quality business visual.`;
    }
  }

  static async generateHeroImage(imageDescription: string): Promise<string | null> {
    try {
      const client = getOpenAIClient();

      const response = await client.images.generate({
        model: "dall-e-3",
        prompt: `Create a professional background image: ${imageDescription}. Style: clean, modern, high-quality, suitable for business website. No text overlays.`,
        size: "1792x1024",
        quality: "standard",
        n: 1,
      });

      return response.data?.[0]?.url ?? null;
    } catch (error) {
      console.error('Image generation failed:', error);
      return null; // Gracefully handle image generation failures
    }
  }

  private static getSectionSchema(sectionType: string): string {
    switch (sectionType) {
      case 'hero':
        return `Return JSON matching: {"title": string, "description": string, "ctaText": string, "ctaUrl": string, "backgroundImage": string, "style": {"gradientStart": string, "gradientEnd": string, "textColor": string, "titleColor": string, "accentColor": string}}`;
      case 'benefits':
        return `Return JSON matching: {"title": string, "description": string, "benefits": [{"title": string, "description": string, "icon": string}], "style": {"gradientStart": string, "gradientEnd": string, "textColor": string, "titleColor": string, "accentColor": string}}`;
      case 'features':
        return `Return JSON matching: {"title": string, "description": string, "features": [string], "style": {"gradientStart": string, "gradientEnd": string, "textColor": string, "titleColor": string, "accentColor": string}}`;
      case 'design':
        return `Return JSON matching: {"colorScheme": {"primary": string, "secondary": string, "accent": string, "background": string, "text": string, "textLight": string, "benefitsGradientStart": string, "benefitsGradientEnd": string, "featuresGradientStart": string, "featuresGradientEnd": string}, "typography": {"headingFont": string, "bodyFont": string, "headingFontUrl": string, "bodyFontUrl": string}, "style": string, "industry": string}`;
      default:
        return '';
    }
  }
}
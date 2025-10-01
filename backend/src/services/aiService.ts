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
  static async classifyElementType(instruction: string, sectionType: string): Promise<string> {
    const prompt = `Analyze this user instruction and determine which specific element they want to edit.

User instruction: "${instruction}"
Section type: "${sectionType}"

Available element types:
- title: editing the main headline/title
- description: editing the description/subtitle text
- cta: editing button text (only for hero section)
- image: editing/changing/generating images or backgrounds
- style: editing colors, themes, visual styling
- benefits-list: editing benefit items (only for benefits section)
- features-list: editing feature items (only for features section)
- general: broad changes affecting multiple elements

Examples:
"Make this more exciting" → title
"Change the text" → description
"Show a coffee shop" → image
"Make it blue" → style
"Add more benefits" → benefits-list
"Update the features" → features-list
"Improve this section" → general
"Change the title to Coffee" → title

CRITICAL: Return ONLY one word - the element type. Do not return JSON, do not use quotes, do not explain. Just the single word like: title`;

    try {
      const response = await this.callOpenAI(prompt);
      let elementType = response.trim().toLowerCase();

      // Handle case where AI returns JSON despite instructions
      if (elementType.startsWith('{') || elementType.startsWith('"')) {
        try {
          const parsed = JSON.parse(elementType);
          if (typeof parsed === 'object' && parsed.element) {
            elementType = parsed.element.toLowerCase();
          } else if (typeof parsed === 'string') {
            elementType = parsed.toLowerCase();
          }
        } catch (parseError) {
          console.warn('Failed to parse JSON response, extracting element type manually');
          // Try to extract element type from malformed JSON
          const match = elementType.match(/"?element"?\s*:\s*"?(\w+)"?/i);
          if (match) {
            elementType = match[1].toLowerCase();
          }
        }
      }

      // Clean up any remaining quotes or whitespace
      elementType = elementType.replace(/['"]/g, '').trim();

      // Validate the response
      const validTypes = ['title', 'description', 'cta', 'image', 'style', 'benefits-list', 'features-list', 'general'];
      if (validTypes.includes(elementType)) {
        console.log(`AI classified instruction as elementType: ${elementType}`);
        return elementType;
      } else {
        console.warn(`AI returned invalid elementType: ${response}, extracted: ${elementType}, falling back to 'general'`);
        return 'general';
      }
    } catch (error) {
      console.error('Element classification failed:', error);
      return 'general'; // Safe fallback
    }
  }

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
    // Generate targeted prompt based on element type
    const prompt = this.generateTargetedPrompt(sectionType, elementType, currentContent, editInstruction);

    const response = await this.callOpenAI(prompt);

    // Handle field-specific responses
    const updatedContent = { ...currentContent };

    try {
      switch (elementType) {
        case 'title':
          updatedContent.title = this.extractTextFromResponse(response, ['title', 'newTitle', 'headline']);
          break;

        case 'description':
          updatedContent.description = this.extractTextFromResponse(response, ['description', 'newDescription', 'text']);
          break;

        case 'cta':
          updatedContent.ctaText = this.extractTextFromResponse(response, ['cta', 'ctaText', 'buttonText', 'button']);
          break;

        case 'image':
          const imageDescription = response.trim();
          if (sectionType === 'hero') {
            // Generate new image using the AI-provided description
            try {
              const newImageUrl = await this.generateHeroImage(imageDescription);
              if (newImageUrl) {
                updatedContent.backgroundImage = newImageUrl;
              } else {
                // If image generation failed, keep existing image
                console.warn('Image generation failed, keeping existing image');
              }
            } catch (imageError) {
              console.error('Failed to regenerate hero image:', imageError);
              // Keep existing image on failure
            }
          } else {
            updatedContent.backgroundImage = imageDescription;
          }
          break;

        case 'style':
          try {
            const styleUpdate = JSON.parse(response.trim());
            updatedContent.style = { ...updatedContent.style, ...styleUpdate };
          } catch (parseError) {
            throw new Error('Invalid style JSON response from AI');
          }
          break;

        case 'benefits-list':
          try {
            const benefitsUpdate = JSON.parse(response.trim());
            updatedContent.benefits = benefitsUpdate;
          } catch (parseError) {
            throw new Error('Invalid benefits JSON response from AI');
          }
          break;

        case 'features-list':
          try {
            const featuresUpdate = this.parseFeaturesList(response.trim());
            updatedContent.features = featuresUpdate;
          } catch (parseError) {
            throw new Error(`Invalid features JSON response from AI: ${parseError instanceof Error ? parseError.message : 'Unknown error'}`);
          }
          break;

        case 'general':
        default:
          // For general edits, parse as full JSON section
          try {
            const fullUpdate = JSON.parse(response);
            return fullUpdate;
          } catch (parseError) {
            throw new Error('Failed to parse AI edit response as JSON');
          }
      }

      return updatedContent;
    } catch (error) {
      throw new Error(`Failed to process ${elementType} edit: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private static extractTextFromResponse(response: string, possibleKeys: string[]): string {
    const trimmedResponse = response.trim();

    // If it doesn't look like JSON, return as-is
    if (!trimmedResponse.startsWith('{') && !trimmedResponse.startsWith('"')) {
      return trimmedResponse;
    }

    // Try to parse as JSON and extract the text
    try {
      const parsed = JSON.parse(trimmedResponse);

      if (typeof parsed === 'string') {
        return parsed;
      }

      if (typeof parsed === 'object' && parsed !== null) {
        // Try each possible key
        for (const key of possibleKeys) {
          if (parsed[key] && typeof parsed[key] === 'string') {
            return parsed[key];
          }
        }
      }
    } catch (parseError) {
      // If JSON parsing fails, try regex extraction
      for (const key of possibleKeys) {
        const regex = new RegExp(`"${key}"\\s*:\\s*"([^"]*)"`, 'i');
        const match = trimmedResponse.match(regex);
        if (match && match[1]) {
          return match[1];
        }
      }
    }

    // Fallback: return the original response, cleaned up
    return trimmedResponse.replace(/^["']+|["']+$/g, '');
  }

  private static parseFeaturesList(response: string): string[] {
    const trimmedResponse = response.trim();

    try {
      const parsed = JSON.parse(trimmedResponse);

      // If it's already a proper array of strings
      if (Array.isArray(parsed) && parsed.every(item => typeof item === 'string')) {
        return parsed;
      }

      // Handle nested structures like {"newFeatures": [...]}
      if (typeof parsed === 'object' && parsed !== null) {
        // Try common keys that might contain the features array
        const possibleKeys = ['features', 'newFeatures', 'featuresList', 'items'];
        for (const key of possibleKeys) {
          if (Array.isArray(parsed[key])) {
            const features = parsed[key];
            // Convert objects to strings if needed
            return features.map((item: any) =>
              typeof item === 'string' ? item : JSON.stringify(item)
            );
          }
        }
      }

      // If it's a single feature, wrap in array
      if (typeof parsed === 'string') {
        return [parsed];
      }

    } catch (parseError) {
      // Try to extract array from malformed JSON using regex
      const arrayMatch = trimmedResponse.match(/\[([\s\S]*)\]/);
      if (arrayMatch) {
        try {
          const arrayContent = arrayMatch[1];
          // Simple parsing of quoted strings
          const features = arrayContent
            .split(/,\s*/)
            .map(item => item.trim().replace(/^["']+|["']+$/g, ''))
            .filter(item => item.length > 0);

          if (features.length > 0) {
            return features;
          }
        } catch (regexError) {
          // Continue to fallback
        }
      }
    }

    // Final fallback: split by newlines or commas
    const lines = trimmedResponse
      .split(/[\n,]/)
      .map(line => line.trim().replace(/^[-•*]\s*/, '').replace(/^["']+|["']+$/g, ''))
      .filter(line => line.length > 0 && !line.includes('{') && !line.includes('}'));

    if (lines.length > 0) {
      return lines;
    }

    throw new Error(`Could not parse features from response: ${trimmedResponse}`);
  }

  private static generateTargetedPrompt(
    sectionType: string,
    elementType: string,
    currentContent: any,
    editInstruction: string
  ): string {
    switch (elementType) {
      case 'title':
        return `Current title: "${currentContent.title || ''}"

User instruction: "${editInstruction}"

Generate a new compelling, concise title (max 60 characters) that matches this instruction.

CRITICAL: Return ONLY the title text itself, no JSON, no quotes, no explanations. Just the title.

Example:
If user says "make it say Coffee", return: Coffee!
NOT: {"title": "Coffee!"} or "Coffee!" or The new title is "Coffee!"

Just return the actual title text:`;

      case 'description':
        return `Current description: "${currentContent.description || ''}"

User instruction: "${editInstruction}"

Generate new engaging description text (max 150 characters) that matches this instruction.

CRITICAL: Return ONLY the description text itself, no JSON, no quotes, no explanations. Just the description text.`;

      case 'cta':
        return `Current call-to-action button text: "${currentContent.ctaText || ''}"

User instruction: "${editInstruction}"

Generate new action-oriented button text (max 20 characters) that matches this instruction.

CRITICAL: Return ONLY the button text itself, no JSON, no quotes, no explanations. Just the button text.`;

      case 'image':
        return `Current image description: "${currentContent.backgroundImage || 'No current image'}"

User instruction: "${editInstruction}"

Based on the instruction, create a detailed description for image generation (NOT a URL).

Examples:
- "coffee shop scene" → "Modern coffee shop interior with warm lighting and customers"
- "tech office" → "Modern tech startup office with people collaborating"
- "sunset background" → "Beautiful sunset landscape with warm golden colors"

Return ONLY the image description text, nothing else.`;

      case 'style':
        return `Current style: ${JSON.stringify(currentContent.style || {}, null, 2)}

User instruction: "${editInstruction}"

Update the style properties based on the instruction. Return ONLY a JSON object with the updated style properties.

Expected format: {"gradientStart": "#hex", "gradientEnd": "#hex", "textColor": "#hex", "titleColor": "#hex", "accentColor": "#hex"}`;

      case 'benefits-list':
        const isBenefitsAddOperation = editInstruction.toLowerCase().includes('add') ||
                                      editInstruction.toLowerCase().includes('more') ||
                                      editInstruction.toLowerCase().includes('additional');

        if (isBenefitsAddOperation) {
          return `Current benefits: ${JSON.stringify(currentContent.benefits || [], null, 2)}

User instruction: "${editInstruction}"

The user wants to ADD benefits to the existing list. Return a COMPLETE array that includes ALL current benefits PLUS the new ones.

CRITICAL: Return ONLY a valid JSON array that contains:
1. All existing benefits (keep them exactly as they are)
2. Plus the new benefits requested

Format: [{"title": "string", "description": "string", "icon": "emoji"}]

Just return the complete array:`;
        } else {
          return `Current benefits: ${JSON.stringify(currentContent.benefits || [], null, 2)}

User instruction: "${editInstruction}"

Update/replace the benefits array based on the instruction. Return ONLY a JSON array of benefit objects.

Format: [{"title": "string", "description": "string", "icon": "emoji"}]`;
        }

      case 'features-list':
        const isAddOperation = editInstruction.toLowerCase().includes('add') ||
                              editInstruction.toLowerCase().includes('more') ||
                              editInstruction.toLowerCase().includes('additional');

        if (isAddOperation) {
          return `Current features: ${JSON.stringify(currentContent.features || [], null, 2)}

User instruction: "${editInstruction}"

The user wants to ADD features to the existing list. Return a COMPLETE array that includes ALL current features PLUS the new ones.

CRITICAL: Return ONLY a valid JSON array of strings that contains:
1. All existing features (keep them exactly as they are)
2. Plus the new features requested

Example: If current features are ["A", "B"] and user says "add C", return ["A", "B", "C"]

Format:
[
  "Existing feature 1",
  "Existing feature 2",
  "New feature 1",
  "New feature 2"
]

Just return the complete array:`;
        } else {
          return `Current features: ${JSON.stringify(currentContent.features || [], null, 2)}

User instruction: "${editInstruction}"

Update/replace the features array based on the instruction.

CRITICAL: Return ONLY a valid JSON array of strings. Each feature must be a simple string.

Format:
[
  "Feature 1 description",
  "Feature 2 description",
  "Feature 3 description"
]

Just return the array directly:`;
        }

      case 'general':
      default:
        return `Current ${sectionType} section content:
${JSON.stringify(currentContent, null, 2)}

User instruction: "${editInstruction}"

Analyze the instruction and update the appropriate fields. Return the complete updated ${sectionType} section as JSON.

${this.getSectionSchema(sectionType)}`;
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
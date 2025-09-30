import OpenAI from 'openai';
import { IHeroSection, IBenefitsSection, IFeaturesSection } from '../models/Project';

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
Generate landing page content for: "${userPrompt}"

Return a JSON object with this exact structure:
{
  "hero": {
    "title": "Compelling main headline (max 60 chars)",
    "description": "Engaging description that explains the value proposition (max 150 chars)",
    "ctaText": "Action-oriented button text (max 20 chars)",
    "ctaUrl": "#"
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
    ]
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
    ]
  }
}

Make the content professional, engaging, and relevant to the business/product described.`;

    const response = await this.callOpenAI(prompt);

    try {
      return JSON.parse(response);
    } catch (error) {
      throw new Error('Failed to parse AI response as JSON');
    }
  }

  static async editSection(
    sectionType: 'hero' | 'benefits' | 'features',
    elementType: string,
    currentContent: any,
    editInstruction: string
  ): Promise<any> {
    const prompt = `
Current ${sectionType} section content:
${JSON.stringify(currentContent, null, 2)}

User wants to edit the "${elementType}" with this instruction: "${editInstruction}"

Return the complete updated ${sectionType} section as JSON, modifying only what the user requested while keeping everything else exactly the same.

${this.getSectionSchema(sectionType)}`;

    const response = await this.callOpenAI(prompt);

    try {
      return JSON.parse(response);
    } catch (error) {
      throw new Error('Failed to parse AI edit response as JSON');
    }
  }

  private static getSectionSchema(sectionType: string): string {
    switch (sectionType) {
      case 'hero':
        return `Return JSON matching: {"title": string, "description": string, "ctaText": string, "ctaUrl": string}`;
      case 'benefits':
        return `Return JSON matching: {"title": string, "description": string, "benefits": [{"title": string, "description": string, "icon": string}]}`;
      case 'features':
        return `Return JSON matching: {"title": string, "description": string, "features": [string]}`;
      default:
        return '';
    }
  }
}
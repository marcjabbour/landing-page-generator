import { Schema } from 'mongoose';

// Shared schema definitions to eliminate duplication

export const SectionStyleSchema = new Schema({
  background: String,
  gradientStart: String,
  gradientEnd: String,
  textColor: String,
  titleColor: String,
  accentColor: String
}, { _id: false });

export const HeroSectionSchema = new Schema({
  title: {
    type: String,
    required: [true, 'Hero title is required'],
    trim: true,
    maxlength: [200, 'Hero title cannot be more than 200 characters']
  },
  description: {
    type: String,
    required: [true, 'Hero description is required'],
    trim: true,
    maxlength: [500, 'Hero description cannot be more than 500 characters']
  },
  ctaText: {
    type: String,
    required: [true, 'CTA text is required'],
    trim: true,
    maxlength: [50, 'CTA text cannot be more than 50 characters']
  },
  ctaUrl: {
    type: String,
    trim: true
  },
  backgroundImage: {
    type: String,
    trim: true
  },
  style: SectionStyleSchema
}, { _id: false });

export const BenefitItemSchema = new Schema({
  title: {
    type: String,
    required: [true, 'Benefit title is required'],
    trim: true,
    maxlength: [100, 'Benefit title cannot be more than 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Benefit description is required'],
    trim: true,
    maxlength: [300, 'Benefit description cannot be more than 300 characters']
  },
  icon: {
    type: String,
    trim: true
  }
}, { _id: false });

export const BenefitsSectionSchema = new Schema({
  title: {
    type: String,
    required: [true, 'Benefits title is required'],
    trim: true,
    maxlength: [200, 'Benefits title cannot be more than 200 characters']
  },
  description: {
    type: String,
    required: [true, 'Benefits description is required'],
    trim: true,
    maxlength: [500, 'Benefits description cannot be more than 500 characters']
  },
  benefits: {
    type: [BenefitItemSchema],
    validate: {
      validator: function(benefits: any[]) {
        return benefits && benefits.length >= 3 && benefits.length <= 6;
      },
      message: 'Benefits must have between 3 and 6 items'
    }
  },
  style: SectionStyleSchema
}, { _id: false });

export const FeaturesSectionSchema = new Schema({
  title: {
    type: String,
    required: [true, 'Features title is required'],
    trim: true,
    maxlength: [200, 'Features title cannot be more than 200 characters']
  },
  description: {
    type: String,
    required: [true, 'Features description is required'],
    trim: true,
    maxlength: [500, 'Features description cannot be more than 500 characters']
  },
  features: {
    type: [String],
    validate: {
      validator: function(features: string[]) {
        return features && features.length >= 3 && features.length <= 50;
      },
      message: 'Features must have between 3 and 50 items'
    }
  },
  style: SectionStyleSchema
}, { _id: false });

export const ColorSchemeSchema = new Schema({
  primary: {
    type: String,
    required: [true, 'Primary color is required'],
    match: [/^#[0-9A-F]{6}$/i, 'Primary color must be a valid hex color']
  },
  secondary: {
    type: String,
    required: [true, 'Secondary color is required'],
    match: [/^#[0-9A-F]{6}$/i, 'Secondary color must be a valid hex color']
  },
  accent: {
    type: String,
    required: [true, 'Accent color is required'],
    match: [/^#[0-9A-F]{6}$/i, 'Accent color must be a valid hex color']
  },
  background: {
    type: String,
    required: [true, 'Background color is required'],
    match: [/^#[0-9A-F]{6}$/i, 'Background color must be a valid hex color']
  },
  text: {
    type: String,
    required: [true, 'Text color is required'],
    match: [/^#[0-9A-F]{6}$/i, 'Text color must be a valid hex color']
  },
  textLight: {
    type: String,
    required: [true, 'Light text color is required'],
    match: [/^#[0-9A-F]{6}$/i, 'Light text color must be a valid hex color']
  },
  benefitsGradientStart: String,
  benefitsGradientEnd: String,
  featuresGradientStart: String,
  featuresGradientEnd: String
}, { _id: false });

export const TypographySchema = new Schema({
  headingFont: {
    type: String,
    required: [true, 'Heading font is required'],
    trim: true
  },
  bodyFont: {
    type: String,
    required: [true, 'Body font is required'],
    trim: true
  },
  headingFontUrl: {
    type: String,
    trim: true
  },
  bodyFontUrl: {
    type: String,
    trim: true
  }
}, { _id: false });

export const DesignSystemSchema = new Schema({
  colorScheme: {
    type: ColorSchemeSchema,
    required: [true, 'Color scheme is required']
  },
  typography: {
    type: TypographySchema,
    required: [true, 'Typography is required']
  },
  style: {
    type: String,
    enum: ['modern', 'classic', 'minimalist', 'bold', 'elegant', 'playful'],
    required: [true, 'Design style is required']
  },
  industry: {
    type: String,
    required: [true, 'Industry is required'],
    trim: true,
    maxlength: [100, 'Industry cannot be more than 100 characters']
  }
}, { _id: false });
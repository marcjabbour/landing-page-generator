import mongoose, { Document, Schema } from 'mongoose';

export interface ISectionStyle {
  background?: string;
  gradientStart?: string;
  gradientEnd?: string;
  textColor?: string;
  titleColor?: string;
  accentColor?: string;
}

export interface IHeroSection {
  title: string;
  description: string;
  ctaText: string;
  ctaUrl?: string;
  backgroundImage?: string;
  style?: ISectionStyle;
}

export interface IBenefit {
  title: string;
  description: string;
  icon?: string;
}

export interface IBenefitsSection {
  title: string;
  description: string;
  benefits: IBenefit[];
  style?: ISectionStyle;
}

export interface IFeaturesSection {
  title: string;
  description: string;
  features: string[];
  style?: ISectionStyle;
}

export interface IColorScheme {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  text: string;
  textLight: string;
  benefitsGradientStart: string;
  benefitsGradientEnd: string;
  featuresGradientStart: string;
  featuresGradientEnd: string;
}

export interface ITypography {
  headingFont: string;
  bodyFont: string;
  headingFontUrl?: string;
  bodyFontUrl?: string;
}

export interface IDesignSystem {
  colorScheme: IColorScheme;
  typography: ITypography;
  style: 'modern' | 'classic' | 'minimalist' | 'bold' | 'elegant' | 'playful';
  industry: string;
}

export interface IEditHistory {
  timestamp: Date;
  sectionType: 'hero' | 'benefits' | 'features' | 'design';
  elementType: string;
  instruction: string;
  previousContent: any;
  newContent: any;
}

export interface IProject extends Document {
  title: string;
  originalPrompt: string;
  hero: IHeroSection;
  benefits: IBenefitsSection;
  features: IFeaturesSection;
  designSystem: IDesignSystem;
  editHistory: IEditHistory[];
  isGenerating: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const SectionStyleSchema = new Schema({
  background: { type: String },
  gradientStart: { type: String },
  gradientEnd: { type: String },
  textColor: { type: String },
  titleColor: { type: String },
  accentColor: { type: String }
}, { _id: false });

const HeroSectionSchema = new Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  ctaText: { type: String, required: true },
  ctaUrl: { type: String, default: '#' },
  backgroundImage: { type: String },
  style: SectionStyleSchema
}, { _id: false });

const BenefitSchema = new Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  icon: { type: String }
}, { _id: false });

const BenefitsSectionSchema = new Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  benefits: [BenefitSchema],
  style: SectionStyleSchema
}, { _id: false });

const FeaturesSectionSchema = new Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  features: [{ type: String, required: true }],
  style: SectionStyleSchema
}, { _id: false });

const ColorSchemeSchema = new Schema({
  primary: { type: String, required: true },
  secondary: { type: String, required: true },
  accent: { type: String, required: true },
  background: { type: String, required: true },
  text: { type: String, required: true },
  textLight: { type: String, required: true },
  benefitsGradientStart: { type: String, required: true },
  benefitsGradientEnd: { type: String, required: true },
  featuresGradientStart: { type: String, required: true },
  featuresGradientEnd: { type: String, required: true }
}, { _id: false });

const TypographySchema = new Schema({
  headingFont: { type: String, required: true },
  bodyFont: { type: String, required: true },
  headingFontUrl: { type: String },
  bodyFontUrl: { type: String }
}, { _id: false });

const DesignSystemSchema = new Schema({
  colorScheme: ColorSchemeSchema,
  typography: TypographySchema,
  style: {
    type: String,
    enum: ['modern', 'classic', 'minimalist', 'bold', 'elegant', 'playful'],
    required: true
  },
  industry: { type: String, required: true }
}, { _id: false });

const EditHistorySchema = new Schema({
  timestamp: { type: Date, default: Date.now },
  sectionType: {
    type: String,
    enum: ['hero', 'benefits', 'features', 'design'],
    required: true
  },
  elementType: { type: String, required: true },
  instruction: { type: String, required: true },
  previousContent: { type: Schema.Types.Mixed },
  newContent: { type: Schema.Types.Mixed }
}, { _id: false });

const ProjectSchema: Schema = new Schema({
  title: {
    type: String,
    required: [true, 'Project title is required'],
    trim: true,
    maxlength: [100, 'Title cannot be more than 100 characters']
  },
  originalPrompt: {
    type: String,
    required: [true, 'Original prompt is required'],
    trim: true
  },
  hero: {
    type: HeroSectionSchema,
    required: false
  },
  benefits: {
    type: BenefitsSectionSchema,
    required: false
  },
  features: {
    type: FeaturesSectionSchema,
    required: false
  },
  designSystem: {
    type: DesignSystemSchema,
    required: false
  },
  editHistory: [EditHistorySchema],
  isGenerating: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

export default mongoose.model<IProject>('Project', ProjectSchema);
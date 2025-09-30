import mongoose, { Document, Schema } from 'mongoose';
import {
  ISectionStyle,
  IHeroSection,
  IBenefitsSection,
  IFeaturesSection,
  IDesignSystem
} from './Project';

export interface IProjectVersion extends Document {
  projectId: string;
  versionNumber: number;
  parentVersionId?: string;

  // Content (immutable snapshots)
  hero?: IHeroSection;
  benefits?: IBenefitsSection;
  features?: IFeaturesSection;
  designSystem?: IDesignSystem;

  // Metadata
  commitMessage?: string;
  createdBy?: string;
  isGenerated: boolean; // true if AI generated, false if edited
  createdAt: Date;
}

// Reuse the existing schemas from Project.ts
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

const ProjectVersionSchema: Schema = new Schema({
  projectId: {
    type: String,
    required: [true, 'Project ID is required'],
    index: true
  },
  versionNumber: {
    type: Number,
    required: [true, 'Version number is required'],
    min: 1
  },
  parentVersionId: {
    type: String,
    required: false,
    index: true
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
  commitMessage: {
    type: String,
    required: false,
    maxlength: [200, 'Commit message cannot be more than 200 characters']
  },
  createdBy: {
    type: String,
    required: false
  },
  isGenerated: {
    type: Boolean,
    required: true,
    default: false
  }
}, {
  timestamps: { createdAt: true, updatedAt: false } // Versions are immutable
});

// Compound index for efficient queries
ProjectVersionSchema.index({ projectId: 1, versionNumber: 1 }, { unique: true });
ProjectVersionSchema.index({ projectId: 1, createdAt: -1 });

export default mongoose.model<IProjectVersion>('ProjectVersion', ProjectVersionSchema);
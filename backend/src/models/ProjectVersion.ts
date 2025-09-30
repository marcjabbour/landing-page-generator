import mongoose, { Document, Schema } from 'mongoose';
import {
  ISectionStyle,
  IHeroSection,
  IBenefitsSection,
  IFeaturesSection,
  IDesignSystem
} from './Project';
import {
  HeroSectionSchema,
  BenefitsSectionSchema,
  FeaturesSectionSchema,
  DesignSystemSchema
} from './schemas';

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

// Using shared schemas to eliminate duplication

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
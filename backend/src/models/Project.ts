import mongoose, { Document, Schema } from 'mongoose';

export interface IHeroSection {
  title: string;
  description: string;
  ctaText: string;
  ctaUrl?: string;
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
}

export interface IFeaturesSection {
  title: string;
  description: string;
  features: string[];
}

export interface IEditHistory {
  timestamp: Date;
  sectionType: 'hero' | 'benefits' | 'features';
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
  editHistory: IEditHistory[];
  isGenerating: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const HeroSectionSchema = new Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  ctaText: { type: String, required: true },
  ctaUrl: { type: String, default: '#' }
}, { _id: false });

const BenefitSchema = new Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  icon: { type: String }
}, { _id: false });

const BenefitsSectionSchema = new Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  benefits: [BenefitSchema]
}, { _id: false });

const FeaturesSectionSchema = new Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  features: [{ type: String, required: true }]
}, { _id: false });

const EditHistorySchema = new Schema({
  timestamp: { type: Date, default: Date.now },
  sectionType: {
    type: String,
    enum: ['hero', 'benefits', 'features'],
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
  editHistory: [EditHistorySchema],
  isGenerating: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

export default mongoose.model<IProject>('Project', ProjectSchema);
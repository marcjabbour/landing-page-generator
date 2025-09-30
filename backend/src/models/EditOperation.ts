import mongoose, { Document, Schema } from 'mongoose';

export interface IEditOperation extends Document {
  projectId: string;
  fromVersionId: string;
  toVersionId: string;
  sectionType: 'hero' | 'benefits' | 'features' | 'design';
  elementType: string;
  instruction: string;
  createdBy?: string;
  createdAt: Date;
}

const EditOperationSchema: Schema = new Schema({
  projectId: {
    type: String,
    required: [true, 'Project ID is required'],
    index: true
  },
  fromVersionId: {
    type: String,
    required: [true, 'From version ID is required'],
    index: true
  },
  toVersionId: {
    type: String,
    required: [true, 'To version ID is required'],
    index: true
  },
  sectionType: {
    type: String,
    enum: ['hero', 'benefits', 'features', 'design'],
    required: [true, 'Section type is required']
  },
  elementType: {
    type: String,
    required: [true, 'Element type is required']
  },
  instruction: {
    type: String,
    required: [true, 'Instruction is required'],
    trim: true,
    maxlength: [1000, 'Instruction cannot be more than 1000 characters']
  },
  createdBy: {
    type: String,
    required: false
  }
}, {
  timestamps: { createdAt: true, updatedAt: false } // Operations are immutable
});

// Compound index for efficient queries
EditOperationSchema.index({ projectId: 1, createdAt: -1 });

export default mongoose.model<IEditOperation>('EditOperation', EditOperationSchema);
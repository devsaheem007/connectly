import mongoose from 'mongoose'

const uploadSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    url: { type: String, required: true },
    publicId: { type: String, required: true, unique: true },
    resourceType: { type: String, default: 'raw' },
    folder: {
      type: String,
      enum: ['chat', 'avatars'],
      required: true,
    },
    name: { type: String, required: true, maxlength: 140 },
    mimeType: { type: String, required: true, maxlength: 100 },
    size: { type: Number, required: true, min: 0 },
    kind: {
      type: String,
      enum: ['image', 'video', 'audio', 'file'],
      required: true,
    },
  },
  { timestamps: true }
)

uploadSchema.index({ owner: 1, createdAt: -1 })

export default mongoose.model('Upload', uploadSchema)

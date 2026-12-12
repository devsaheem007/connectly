import { Router } from 'express'
import { protect } from '../middleware/auth.js'
import { ApiError, asyncHandler } from '../utils/ApiError.js'
import { storeFile, removeStored, uploadFiles, uploadImage } from '../utils/upload.js'
import Upload from '../models/Upload.js'

const router = Router()
router.use(protect)

async function createOwnedUpload(file, folder, owner) {
  const stored = await storeFile(file, folder)

  try {
    const upload = await Upload.create({
      owner,
      folder,
      ...stored,
    })

    return { upload, stored }
  } catch (error) {
    await removeStored(stored)
    throw error
  }
}

// Chat attachments (up to 6 files, 15 MB each)
router.post(
  '/files',
  uploadFiles,
  asyncHandler(async (req, res) => {
    if (!req.files?.length) throw new ApiError(400, 'No files received')

    const registered = []

    try {
      for (const file of req.files) {
        registered.push(await createOwnedUpload(file, 'chat', req.user._id))
      }

      const attachments = registered.map(({ upload }) => ({
        uploadId: upload._id.toString(),
        url: upload.url,
        name: upload.name,
        mimeType: upload.mimeType,
        size: upload.size,
        kind: upload.kind,
      }))

      res.status(201).json({ attachments })
    } catch (error) {
      await Promise.all(
        registered.map(async ({ upload, stored }) => {
          await Upload.deleteOne({ _id: upload._id })
          await removeStored(stored)
        })
      )

      throw error
    }
  })
)

// Single image (group avatars)
router.post(
  '/image',
  uploadImage,
  asyncHandler(async (req, res) => {
    if (!req.file) throw new ApiError(400, 'No image received')

    const { upload } = await createOwnedUpload(
      req.file,
      'avatars',
      req.user._id
    )

    res.status(201).json({
      uploadId: upload._id.toString(),
      url: upload.url,
    })
  })
)

export default router

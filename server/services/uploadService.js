import Upload from '../models/Upload.js'
import Message from '../models/Message.js'
import Conversation from '../models/Conversation.js'
import User from '../models/User.js'
import { removeStored } from '../utils/upload.js'

/**
 * Delete a registered physical upload only when no database record references it.
 * Legacy files without Upload records are deliberately left untouched.
 */
export async function cleanupUnreferencedUpload(uploadId) {
  if (!uploadId) return false

  const upload = await Upload.findById(uploadId)
  if (!upload) return false

  const [messageRef, conversationRef, userRef] = await Promise.all([
    Message.exists({ 'attachments.uploadId': upload._id }),
    Conversation.exists({ avatarUploadId: upload._id }),
    User.exists({ avatarUploadId: upload._id }),
  ])

  if (messageRef || conversationRef || userRef) return false

  await removeStored(upload)
  await Upload.deleteOne({ _id: upload._id })

  return true
}

export async function cleanupUnreferencedUploads(uploadIds = []) {
  const uniqueIds = [...new Set(uploadIds.filter(Boolean).map(String))]

  for (const uploadId of uniqueIds) {
    await cleanupUnreferencedUpload(uploadId)
  }
}

import axios from "axios"
import * as ImageManipulator from "expo-image-manipulator"
import Constants from "expo-constants"
import { API_BASE_URL } from "../utils/api"

export const uploadToCloudinary = async (uri: string): Promise<string> => {
  const extra: any = (Constants.expoConfig?.extra as any) || (Constants.manifest as any)?.extra || {}
  const CLOUD_NAME = extra.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME || extra.cloudinaryCloudName || process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME
  const UPLOAD_PRESET = extra.EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET || extra.cloudinaryUploadPreset || process.env.EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET

  if (!CLOUD_NAME || !UPLOAD_PRESET) {
    console.error("Cloudinary env missing: EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME or EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET")
    throw new Error("Cloudinary is not configured. Please set Cloudinary env variables.")
  }

  try {
    console.log('[Cloudinary] cloud:', CLOUD_NAME)
    console.log('[Cloudinary] preset set:', Boolean(UPLOAD_PRESET))
    // Compress & resize before upload
    const manipulated = await ImageManipulator.manipulateAsync(
      uri,
      [{ resize: { width: 1080 } }],
      { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG }
    )

    const formData = new FormData()
    // @ts-ignore React Native FormData typing
    formData.append("file", {
      uri: manipulated.uri,
      type: "image/jpeg",
      name: `profile_${Date.now()}.jpg`,
    })
    // Always save to folder
    formData.append("folder", "profile_images")

    // Prefer signed uploads via backend signature
    try {
      console.log('[Cloudinary] Requesting signature from backend:', `${API_BASE_URL}/cloudinary/sign`)
      const signRes = await axios.post(`${API_BASE_URL}/cloudinary/sign`, {
        folder: "profile_images",
      }, { timeout: 10000 })

      console.log('[Cloudinary] Signature received, uploading with signed request')
      const { signature, timestamp, api_key } = signRes.data
      formData.append('api_key', api_key)
      formData.append('timestamp', String(timestamp))
      formData.append('signature', signature)

      const url = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`
      const response = await axios.post(url, formData, {
        headers: { "Content-Type": "multipart/form-data" },
        timeout: 60000,
      })
      console.log('[Cloudinary] Signed upload successful!')
      return response.data.secure_url
    } catch (signError: any) {
      console.warn('[Cloudinary] Sign endpoint failed, falling back to unsigned:', signError.message)
      // Fallback to unsigned preset if signature path not available
      // Append unsigned preset only in fallback
      formData.append("upload_preset", UPLOAD_PRESET)
      const url = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`
      const response = await axios.post(url, formData, {
        headers: { "Content-Type": "multipart/form-data" },
        timeout: 60000,
      })
      console.log('[Cloudinary] Unsigned upload successful!')
      return response.data.secure_url
    }
  } catch (error: any) {
    if (error?.response) {
      console.error('[Cloudinary] Upload failed:', error.response.status, error.response.data)
    } else if (error?.request) {
      console.error('[Cloudinary] No response from Cloudinary:', error.message)
    } else {
      console.error('[Cloudinary] Setup error:', error.message)
    }
    throw new Error("Failed to upload image to Cloudinary. Please try again.")
  }
}



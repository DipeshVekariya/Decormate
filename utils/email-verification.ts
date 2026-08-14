import { db } from "../config/firebase"
import { doc, setDoc, getDoc, updateDoc, serverTimestamp, collection, query, where, getDocs } from "firebase/firestore"
import { Alert } from "react-native"

// Your EmailJS credentials
const EMAILJS_SERVICE_ID = "service_s9pclht"
const EMAILJS_TEMPLATE_ID = "template_1gxz7l4"
const EMAILJS_PUBLIC_KEY = "7EFXAP420UlSIbVjl"
// Add your private key here
const EMAILJS_PRIVATE_KEY = "cScwwDvd6Lgxo3ZkRQ-DC" // Replace with your actual private key

// Generate a random 6-digit verification code
export function generateVerificationCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString()
}

// Check if an email has already been verified
export async function isEmailAlreadyVerified(email: string): Promise<boolean> {
  try {
    // First check in verificationCodes collection
    const verificationRef = doc(db, "verificationCodes", email.toLowerCase())
    const verificationDoc = await getDoc(verificationRef)

    if (verificationDoc.exists() && verificationDoc.data().verified === true) {
      return true
    }

    // Also check in users collection if the email exists
    // This is assuming you store user data in a 'users' collection
    const usersRef = collection(db, "users")
    const q = query(usersRef, where("email", "==", email.toLowerCase()))
    const querySnapshot = await getDocs(q)

    return !querySnapshot.empty
  } catch (error) {
    
    return false
  }
}

// Store the verification code in Firestore
export async function storeVerificationCode(email: string, code: string): Promise<boolean> {
  try {
    // Create the verificationCodes collection if it doesn't exist
    const verificationRef = doc(db, "verificationCodes", email.toLowerCase())

    // Check if the document exists
    const docSnap = await getDoc(verificationRef)

    if (docSnap.exists()) {
      // Update existing document
      await updateDoc(verificationRef, {
        code,
        createdAt: serverTimestamp(),
        verified: false,
        attempts: 0,
      })
    } else {
      // Create new document
      await setDoc(verificationRef, {
        code,
        createdAt: serverTimestamp(),
        verified: false,
        attempts: 0,
      })
    }

    return true
  } catch (error) {
    console.error("Error storing verification code:", error)
    return false
  }
}

// Verify the code entered by the user
export async function verifyCode(email: string, enteredCode: string): Promise<boolean> {
  try {
    const verificationRef = doc(db, "verificationCodes", email.toLowerCase())
    const verificationDoc = await getDoc(verificationRef)

    if (!verificationDoc.exists()) {
      console.error("Verification document not found")
      return false
    }

    const data = verificationDoc.data()
    const storedCode = data.code
    const attempts = data.attempts || 0

    // Update attempts
    await updateDoc(verificationRef, {
      attempts: attempts + 1,
    })

    // Check if code matches
    if (storedCode === enteredCode) {
      // Mark as verified
      await updateDoc(verificationRef, {
        verified: true,
        verifiedAt: serverTimestamp(),
      })
      return true
    }

    return false
  } catch (error) {
    console.error("Error verifying code:", error)
    return false
  }
}

// Send a verification email using EmailJS REST API directly (React Native compatible)
export async function sendVerificationEmail(
  email: string,
  displayName: string,
  code: string,
  router?: any, // Optional router for navigation
): Promise<boolean> {
  try {
    // Check if email is already verified
    const alreadyVerified = await isEmailAlreadyVerified(email)

    if (alreadyVerified) {
      // Show alert that email is already verified
      Alert.alert(
        "Email Already Verified",
        "This email has already been verified. Please use a different email or try logging in.",
        [
          {
            text: "Use Different Email",
            style: "cancel",
          },
          {
            text: "Go to Login",
            onPress: () => {
              if (router) {
                router.push("/login")
              }
            },
            style: "default",
          },
        ],
      )
      return false
    }

    // First ensure the verification code is stored in Firestore
    const stored = await storeVerificationCode(email, code)

    if (!stored) {
      throw new Error("Failed to store verification code")
    }

    // Prepare the data for EmailJS - using exact parameter names from the API docs
    const data = {
      service_id: EMAILJS_SERVICE_ID,
      template_id: EMAILJS_TEMPLATE_ID,
      user_id: EMAILJS_PUBLIC_KEY,
      accessToken: EMAILJS_PRIVATE_KEY, // Changed from private_key to accessToken
      template_params: {
        to_email: email,
        to_name: displayName,
        verification_code: code,
      },
    }

    // Safe logging - don't log sensitive information
    console.log(`Sending verification email to ${email}`)

    // Send email using EmailJS REST API
    const response = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error("EmailJS API error:", response.status, errorText)
      throw new Error(`Email sending failed with status: ${response.status}`)
    }

    // For development/testing, also log the code to console
    console.log(`
      Verification Code for ${email}: ${code}
      Email sent successfully!
    `)

    return true
  } catch (error) {
    console.error("Error sending verification email:", error)
    throw error
  }
}

// For backward compatibility, keep the old function name
export const simulateSendVerificationEmail = sendVerificationEmail


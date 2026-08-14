import { useCallback, useEffect } from "react"
import { InteractionManager, Platform } from "react-native"
import { Stack, usePathname, useRouter } from "expo-router"
import { AuthProvider } from "../context/authContext"
import { ThemeProvider } from "../context/themeContext"
import * as Linking from "expo-linking"
import { consumeARReturnContext } from "../utils/arReturnContext"
import { updateNavigationHistory } from "../utils/navigationHistory"

type GlobalWithOptionalLocation = typeof globalThis & {
  location?: {
    origin?: string
  }
}

export default function RootLayout() {
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    if (Platform.OS === "web") {
      return
    }

    const globalObject = globalThis as GlobalWithOptionalLocation
    if (!globalObject.location) {
      globalObject.location = { origin: "" } as any
    } else if (typeof globalObject.location.origin !== "string") {
      globalObject.location.origin = ""
    }
  }, [])

  useEffect(() => {
    if (typeof pathname === "string") {
      updateNavigationHistory(pathname)
    }
  }, [pathname])

  const handleReturnFromAR = useCallback(
    async (itemId: string) => {
    const context = await consumeARReturnContext()
    const productPath = context?.productPath ?? `/product-details/${itemId}`
    const referrerPath = context?.referrerPath

    if (referrerPath && referrerPath !== productPath) {
      router.navigate(referrerPath)
      InteractionManager.runAfterInteractions(() => {
        router.navigate(productPath)
      })
      return
    }

    router.navigate(productPath)
    },
    [router],
  )

  useEffect(() => {
    const handleUrl = ({ url }: { url: string }) => {
      if (!url) return

      const { path, queryParams } = Linking.parse(url)

      if (path === "ar/return") {
        console.log("Returned from AR:", queryParams)
        const itemId = queryParams?.item

        if (typeof itemId === "string" && itemId.length > 0) {
          void handleReturnFromAR(itemId)
        }
      }
    }

    const subscription = Linking.addEventListener("url", handleUrl)

    Linking.getInitialURL().then((initialUrl) => {
      if (initialUrl) {
        handleUrl({ url: initialUrl })
      }
    })

    return () => {
      subscription.remove()
    }
  }, [handleReturnFromAR])

  return (
    <ThemeProvider>
      <AuthProvider>
        {/* Use Stack only, not both Stack and Slot */}
        <Stack screenOptions={{ headerShown: false }} />
      </AuthProvider>
    </ThemeProvider>
  )
}


let currentPath: string | null = null
let previousPath: string | null = null

export const updateNavigationHistory = (nextPath: string | null | undefined) => {
  if (!nextPath) {
    return
  }

  if (currentPath === nextPath) {
    return
  }

  previousPath = currentPath
  currentPath = nextPath
}

export const getPreviousPath = () => previousPath

export const getCurrentPath = () => currentPath

export const resetNavigationHistory = () => {
  currentPath = null
  previousPath = null
}



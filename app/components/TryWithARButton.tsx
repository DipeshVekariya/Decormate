import { ComponentProps, useCallback, useState } from "react"
import { ActivityIndicator, Pressable, StyleProp, StyleSheet, Text, TextStyle, ViewStyle } from "react-native"
import { MaterialCommunityIcons } from "@expo/vector-icons"
import { openARApp } from "../../utils/openARApp"

type TryWithARButtonProps = {
  itemId: string | number
  color?: string
  label?: string
  style?: StyleProp<ViewStyle>
  textStyle?: StyleProp<TextStyle>
  disabled?: boolean
  iconName?: ComponentProps<typeof MaterialCommunityIcons>["name"]
  iconSize?: number
  iconColor?: string
  onBeforeOpen?: () => Promise<void> | void
}

export const TryWithARButton = ({
  itemId,
  color,
  label = "Try with AR",
  style,
  textStyle,
  disabled,
  iconName = "cube-scan",
  iconSize = 20,
  iconColor = "#FFFFFF",
  onBeforeOpen,
}: TryWithARButtonProps) => {
  const [isOpening, setIsOpening] = useState(false)

  const handlePress = useCallback(async () => {
    if (!itemId || isOpening) {
      return
    }

    try {
      setIsOpening(true)
      if (onBeforeOpen) {
        await onBeforeOpen()
      }
      await openARApp({ item: itemId, color })
    } finally {
      setIsOpening(false)
    }
  }, [color, itemId, isOpening, onBeforeOpen])

  const isDisabled = disabled || isOpening || !itemId

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled }}
      style={({ pressed }) => [
        styles.button,
        pressed && !isDisabled ? styles.pressed : null,
        isDisabled ? styles.disabled : null,
        style,
      ]}
      onPress={handlePress}
      disabled={isDisabled}
    >
      {isOpening ? (
        <ActivityIndicator color="#FFFFFF" />
      ) : (
        <>
          {iconName ? (
            <MaterialCommunityIcons name={iconName} size={iconSize} color={iconColor} style={styles.icon} />
          ) : null}
          <Text style={[styles.label, textStyle]}>{label}</Text>
        </>
      )}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    backgroundColor: "#1D4E4F",
    gap: 8,
  },
  pressed: {
    opacity: 0.8,
  },
  disabled: {
    opacity: 0.6,
  },
  icon: {
    marginRight: 6,
  },
  label: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
})

export default TryWithARButton



import type React from "react"
import { View, StyleSheet } from "react-native"
import ChatScreen from "./components/ChatScreen"

const Home: React.FC = () => {
  return (
    <View style={styles.container}>
      <ChatScreen />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
})

export default Home


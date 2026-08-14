import type { NativeStackNavigationProp } from "@react-navigation/native-stack"

export type RootStackParamList = {
  Home: undefined
  Chat: { mode?: "consultation" | "analysis" }
  StyleMatching: undefined
  Visualization3D: undefined
  DesignerContacts: undefined
}

export type HomeScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, "Home">
export type ChatScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, "Chat">

// Default export to satisfy Expo Router requirements
const NavigationTypes = {
  RootStackParamList: null as any as RootStackParamList,
  HomeScreenNavigationProp: null as any as HomeScreenNavigationProp,
  ChatScreenNavigationProp: null as any as ChatScreenNavigationProp
};

export default NavigationTypes;

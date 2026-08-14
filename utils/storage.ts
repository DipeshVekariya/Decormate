// Simple utility for storing and retrieving chat data
// In a real app, you would use AsyncStorage or another persistent storage solution

// Singleton pattern to simulate storage across the app
class ChatStorage {
    private static instance: ChatStorage
    private chatHistory: any[] = []
    private hasStartedChat = false
  
    private constructor() {}
  
    public static getInstance(): ChatStorage {
      if (!ChatStorage.instance) {
        ChatStorage.instance = new ChatStorage()
      }
      return ChatStorage.instance
    }
  
    public saveChatHistory(messages: any[]): void {
      this.chatHistory = [...messages]
      this.hasStartedChat = this.chatHistory.length > 1 // More than just the welcome message
      console.log("Chat history saved:", this.chatHistory.length, "messages")
    }
  
    public getChatHistory(): any[] {
      return [...this.chatHistory]
    }
  
    public hasChat(): boolean {
      return this.hasStartedChat
    }
  
    public clearChatHistory(): void {
      this.chatHistory = []
      this.hasStartedChat = false
    }
  }
  
  export const chatStorage = ChatStorage.getInstance()
  
  
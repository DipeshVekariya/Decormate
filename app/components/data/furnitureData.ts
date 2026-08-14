export interface FurnitureSuggestion {
    name: string
    description: string
    price: string
    image: string
  }
  
  // Sample furniture suggestions based on room type with images
  export const livingRoomFurniture: FurnitureSuggestion[] = [
    {
      name: "Modern Sectional Sofa",
      description: "L-shaped fabric sectional with chaise",
      price: "$1,299",
      image:
        "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1770&q=80",
    },
    {
      name: "Minimalist Coffee Table",
      description: "Walnut wood with glass top",
      price: "$449",
      image:
        "https://images.unsplash.com/photo-1634712282287-14ed57b9cc89?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1206&q=80",
    },
    {
      name: "Accent Chair",
      description: "Mid-century inspired velvet chair",
      price: "$399",
      image:
        "https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1365&q=80",
    },
  ]
  
  export const bedroomFurniture: FurnitureSuggestion[] = [
    {
      name: "Platform Bed Frame",
      description: "Queen size with built-in storage",
      price: "$899",
      image:
        "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1770&q=80",
    },
    {
      name: "Nightstand Set",
      description: "Pair of matching bedside tables",
      price: "$349",
      image:
        "https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1770&q=80",
    },
    {
      name: "Dresser",
      description: "6-drawer solid wood dresser",
      price: "$799",
      image:
        "https://images.unsplash.com/photo-1595515106969-1ce29566ff1c?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1770&q=80",
    },
  ]
  
  export const kitchenFurniture: FurnitureSuggestion[] = [
    {
      name: "Bar Stools Set",
      description: "Set of 3 counter-height stools",
      price: "$279",
      image:
        "https://images.unsplash.com/photo-1551300275-c4e01e6721d6?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1770&q=80",
    },
    {
      name: "Kitchen Island Cart",
      description: "Movable island with storage",
      price: "$499",
      image:
        "https://images.unsplash.com/photo-1556910103-1c02745aae4d?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1770&q=80",
    },
    {
      name: "Dining Set",
      description: "Table with 4 chairs, modern design",
      price: "$899",
      image:
        "https://images.unsplash.com/photo-1617098900591-3f90928e8c54?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1770&q=80",
    },
  ]
  
  export const bathroomFurniture: FurnitureSuggestion[] = [
    {
      name: "Vanity Cabinet",
      description: "36-inch with marble countertop",
      price: "$699",
      image:
        "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1770&q=80",
    },
    {
      name: "Storage Tower",
      description: "Slim bathroom storage solution",
      price: "$199",
      image:
        "https://images.unsplash.com/photo-1584622781564-1d987f7333c1?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1770&q=80",
    },
    {
      name: "Mirror Cabinet",
      description: "LED-lit mirror with storage",
      price: "$349",
      image:
        "https://images.unsplash.com/photo-1507652313519-d4e9174996dd?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1770&q=80",
    },
  ]
  
// Default export to satisfy Expo Router requirements
const FurnitureData = {
  livingRoomFurniture,
  bedroomFurniture,
  kitchenFurniture,
  bathroomFurniture
};

export default FurnitureData;

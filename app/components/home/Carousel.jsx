"use client"

import { View, Image, StyleSheet, Dimensions } from "react-native"
import Carousel from "react-native-reanimated-carousel"
import fn1 from "../../../assets/images/fn1.jpg"
import fn2 from "../../../assets/images/fn2.jpg"
import fn3 from "../../../assets/images/fn3.jpg"
import fn4 from "../../../assets/images/fn4.jpg"
import fn5 from "../../../assets/images/fn5.jpg"
import fn6 from "../../../assets/images/fn6.jpg"
import fn7 from "../../../assets/images/fn7.jpg"
import fn8 from "../../../assets/images/fn8.jpg"
import { useTheme } from "../../../context/themeContext"

const { width, height } = Dimensions.get("window")

const CustomCarousel = () => {
  const { colors } = useTheme()
  const slides = [fn1, fn2, fn3, fn4, fn5, fn6, fn7, fn8]

  const styles = StyleSheet.create({
    carouselContainer: {
      width: "100%",
      alignItems: "center",
      marginVertical: 10,
      backgroundColor: colors.background,
    },
    imageWrapper: {
      width: "100%",
      height: "100%",
      borderRadius: 15,
      overflow: "hidden",
      borderWidth: 1,
      borderColor: colors.theme === "dark" ? "#333" : "#eee",
    },
    image: {
      width: "100%",
      height: "100%",
      resizeMode: "cover",
    },
  })

  return (
    <View style={styles.carouselContainer}>
      <Carousel
        width={width * 0.85}
        height={height * 0.5}
        autoPlay
        autoPlayInterval={5000}
        data={slides}
        loop
        scrollAnimationDuration={1000}
        renderItem={({ item }) => (
          <View style={styles.imageWrapper}>
            <Image source={item} style={styles.image} />
          </View>
        )}
      />
    </View>
  )
}

export default CustomCarousel


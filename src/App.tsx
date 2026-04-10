import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@Components/index"

function App() {

  return (
      <Carousel>
        <CarouselContent>
          <CarouselItem>...</CarouselItem>
          <CarouselItem>...</CarouselItem>
          <CarouselItem>...</CarouselItem>
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
  )
}
  
export default App
import { Button, Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@Components/index"
import { Heart } from "lucide-react"

function App() {

  return (
      <Item>
        <ItemMedia variant="icon">
          <Heart />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Title</ItemTitle>
          <ItemDescription>Description</ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button>Action</Button>
        </ItemActions>
      </Item>
  )
}
  
export default App
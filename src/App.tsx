import { Button, Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@Components/index"
import { Heart } from "lucide-react"

function App() {

  return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Heart />
          </EmptyMedia>
          <EmptyTitle>No data</EmptyTitle>
          <EmptyDescription>No data found</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button>Add data</Button>
        </EmptyContent>
      </Empty>
  )
}
  
export default App
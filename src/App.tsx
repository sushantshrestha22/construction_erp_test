import { Button, ButtonGroup, Separator } from "@Components/index"

function App() {
  return (
    <h1 className="text-3xl font-bold text-blue-500">
      Tailwind v4 working 
       <div className="flex min-h-svh flex-col items-center justify-center">
      <ButtonGroup>
        <Button>Button 1</Button>
        <Separator orientation="vertical" />
        <Button>Button 2</Button>
      </ButtonGroup>
    </div>
    </h1>
  )
}
  
export default App
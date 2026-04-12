import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@Components/index"


function App() {

  return (
      <ResizablePanelGroup orientation="horizontal">
        <ResizablePanel>One</ResizablePanel>
        <ResizableHandle />
        <ResizablePanel>Two</ResizablePanel>
      </ResizablePanelGroup>
  )
}
  
export default App
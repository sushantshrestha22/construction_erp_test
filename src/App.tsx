import { HoverCard, HoverCardContent, HoverCardTrigger } from "@Components/index"

function App() {

  return (
      <HoverCard>
        <HoverCardTrigger>Hover</HoverCardTrigger>
        <HoverCardContent>
          The React Framework – created and maintained by @vercel.
        </HoverCardContent>
      </HoverCard>
  )
}
  
export default App
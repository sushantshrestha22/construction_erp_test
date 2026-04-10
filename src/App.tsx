import { AspectRatio } from "@Components/index"

function App() {
  return (
    <h1 className="text-3xl font-bold text-blue-500">
      Tailwind v4 working 
       <div className="flex min-h-svh flex-col items-center justify-center">
      <AspectRatio ratio={16 / 9}>
        Ratio
      </AspectRatio>
    </div>
    </h1>
  )
}
  
export default App
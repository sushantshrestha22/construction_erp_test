import { AlertDialog, AlertDialogTrigger, AlertDialogContent } from "@Components/index"
import { Button } from "@Components/index"

function App() {
  return (
    <h1 className="text-3xl font-bold text-blue-500">
      Tailwind v4 working 
       <div className="flex min-h-svh flex-col items-center justify-center">
      <AlertDialog>
  <AlertDialogTrigger asChild>
    <Button variant="outline">Show Dialog</Button>
  </AlertDialogTrigger>
  <AlertDialogContent>
    Alert
  </AlertDialogContent>
</AlertDialog>
    </div>
    </h1>
  )
}
  
export default App
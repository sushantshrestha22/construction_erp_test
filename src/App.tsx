import { Calendar } from "@Components/index"
import React from "react"

function App() {
  
  const [date, setDate] = React.useState<Date | undefined>(new Date())

  return (
    <h1 className="text-3xl font-bold text-blue-500">
      Tailwind v4 working 
       <div className="flex min-h-svh flex-col items-center justify-center">
      <Calendar
        mode="single"
        selected={date}
        onSelect={setDate}
        className="rounded-lg border"
      />
    </div>
    </h1>
  )
}
  
export default App
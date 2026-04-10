import { Accordion, 
         AccordionContent,
         AccordionItem,
         AccordionTrigger, } from "@Components/ui/Accordion"

function App() {
  return (
    <h1 className="text-3xl font-bold text-blue-500">
      Tailwind v4 working 
       <div className="flex min-h-svh flex-col items-center justify-center">
      <Accordion type="single" collapsible defaultValue="item-1">
  <AccordionItem value="item-1">
    <AccordionTrigger>Is it accessible?</AccordionTrigger>
    <AccordionContent>
      Yes. It adheres to the WAI-ARIA design pattern.
    </AccordionContent>
  </AccordionItem>
</Accordion>
    </div>
    </h1>
  )
}
  
export default App
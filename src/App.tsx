import { DirectionProvider } from "@Components/index"

function App() {

  return (
      <html dir="rtl">
        <body>
          <DirectionProvider dir="rtl">
            {/* Your app content */}
          </DirectionProvider>
        </body>
      </html>
  )
}
  
export default App
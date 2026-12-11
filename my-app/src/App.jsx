import IteneraryBoard from './components/IteneraryBoard'
import { TripProvider } from './context/TripProvider'

export default function App() {
  return (
    <TripProvider>
      <main>
        <h1>Trip Itinerary Planner</h1>
        <IteneraryBoard />
      </main>
    </TripProvider>
  )
}
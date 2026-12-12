import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'
import { TripProvider } from './context/TripProvider'

const renderApp = () => {
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <TripProvider>
        <App />
      </TripProvider>
    </StrictMode>,
  )
}

const { worker } = await import('./mocks/browser')
await worker.start({ onUnhandledRequest: 'bypass' })

renderApp()

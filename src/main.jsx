import '@fortawesome/fontawesome-free/css/all.min.css'
import './styles/globals.css'
import App from './App'
import ReactDOM from 'react-dom/client'
import { HelmetProvider } from 'react-helmet-async'

try {
  localStorage.removeItem('cwh_token')
  localStorage.removeItem('cwh_user_token')
} catch {
  // Authentication does not depend on browser storage.
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <HelmetProvider>
    <App />
  </HelmetProvider>
)

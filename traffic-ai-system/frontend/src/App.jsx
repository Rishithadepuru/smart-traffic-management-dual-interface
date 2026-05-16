import { useState, useEffect } from 'react'
import SplashScreen from './components/SplashScreen'
import LoginScreen  from './components/LoginScreen'
import Dashboard    from './pages/Dashboard'

const App = () => {
  const [showSplash,       setShowSplash]       = useState(true)
  const [isAuthenticated,  setIsAuthenticated]  = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 5000)
    return () => clearTimeout(timer)
  }, [])

  if (showSplash)        return <SplashScreen />
  if (!isAuthenticated)  return <LoginScreen onLogin={() => setIsAuthenticated(true)} />
  return <Dashboard />
}

export default App

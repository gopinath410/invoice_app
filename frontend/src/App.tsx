import { useState, useEffect } from 'react'
import { LoginForm } from '@/components/login-form'
import { SignupForm } from '@/components/signup-form'
import { Dashboard } from '@/pages/Dashboard'
import './App.css'

const InvoiceLogo = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 0 0 2.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 0 0-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75 2.25 2.25 0 0 0-.1-.664m-5.8 0A2.251 2.251 0 0 1 13.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25Z" />
  </svg>
)

type Page = 'login' | 'signup' | 'dashboard'

interface User {
  id: string
  name: string
  email: string
}

function App() {
  const [page, setPage] = useState<Page>('login')
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const checkSession = async () => {
      const token = localStorage.getItem('token')
      if (!token) {
        setIsLoading(false)
        return
      }

      try {
        const res = await fetch('http://localhost:3000/api/auth/me', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })
        const data = await res.json()
        
        if (res.ok && data.user) {
          setUser(data.user)
          setPage('dashboard')
        } else {
          localStorage.removeItem('token')
        }
      } catch (err) {
        localStorage.removeItem('token')
      } finally {
        setIsLoading(false)
      }
    }

    checkSession()
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('token')
    setUser(null)
    setPage('login')
  }

  const handleLoginSuccess = () => {
    // We could fetch user details again, or wait for a reload.
    // For now, simple transition. The session effect will run next load.
    window.location.reload()
  }

  if (isLoading) {
    return <div className="min-h-svh flex items-center justify-center bg-background text-foreground">Loading...</div>
  }

  // Dashboard is full-screen — render separately from the split layout
  if (page === 'dashboard') {
    return <Dashboard onLogout={handleLogout} user={user} />
  }

  return (
    <div className="grid min-h-svh lg:grid-cols-2 bg-background text-foreground">
      {/* Left panel — image */}
      <div className="relative hidden lg:block">
        <img
          src="/login-bg.png"
          alt="Invoice app background"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 flex flex-col justify-end p-10 bg-gradient-to-t from-black/70 via-black/20 to-transparent">
          <div className="flex items-center gap-2 mb-4">
            <InvoiceLogo className="size-8 text-white" />
            <span className="text-white text-xl font-semibold tracking-tight">InvoiceApp</span>
          </div>
          <blockquote className="text-white/80 text-sm leading-relaxed max-w-xs">
            "Streamline your invoicing, get paid faster, and keep your finances crystal clear."
          </blockquote>
        </div>
      </div>

      {/* Right panel — form */}
      <div className="flex flex-col items-center justify-center gap-6 p-6 md:p-10">
        {/* Mobile logo */}
        <div className="flex items-center gap-2 lg:hidden">
          <InvoiceLogo className="size-6" />
          <span className="text-lg font-semibold">InvoiceApp</span>
        </div>

        <div className="w-full max-w-sm">
          {page === 'login' ? (
            <LoginForm
              onSignup={() => setPage('signup')}
              onLogin={handleLoginSuccess}
            />
          ) : (
            <SignupForm
              onLogin={() => setPage('login')}
              onSignup={handleLoginSuccess}
            />
          )}
        </div>
      </div>
    </div>
  )
}

export default App

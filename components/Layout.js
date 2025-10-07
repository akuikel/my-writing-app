// components/Layout.js - Simple, Clean Layout

import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useRouter } from 'next/router'
import Link from 'next/link'

export default function Layout({ children }) {
  const router = useRouter()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Fetch current session
    const fetchSession = async () => {
      const { data } = await supabase.auth.getSession()
      setUser(data.session?.user ?? null)
      setLoading(false)
    }
    fetchSession()

    // Listen to auth changes
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    // Cleanup
    return () => {
      if (listener) listener.subscription.unsubscribe()
    }
  }, [])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/')
  }

  const handleLogin = () => {
    router.push('/login')
  }

  // Check if current user is the admin
  const isAdmin = user?.email === 'aavashkuikel@gmail.com'

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50">
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Simple Clean Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            {/* Simple Logo */}
            <h1 
              className="text-xl font-medium text-gray-900 cursor-pointer"
              onClick={() => router.push('/')}
            >
              Writing Space
            </h1>

            {/* Simple Navigation */}
            <nav className="flex items-center space-x-8">
              <Link 
                href="/letters" 
                className="text-gray-700 hover:text-gray-900 transition-colors"
              >
                Letters
              </Link>
              <Link 
                href="/poems" 
                className="text-gray-700 hover:text-gray-900 transition-colors"
              >
                Poems
              </Link>
              <Link 
                href="/notes" 
                className="text-gray-700 hover:text-gray-900 transition-colors"
              >
                Notes
              </Link>

              {/* Simple Auth */}
              {user ? (
                <div className="flex items-center space-x-4">
                  <button
                    onClick={handleLogout}
                    className="text-gray-700 hover:text-gray-900 transition-colors"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <button
                  onClick={handleLogin}
                  className="px-4 py-2 bg-gray-900 text-white rounded hover:bg-gray-800 transition-colors"
                >
                  Login
                </button>
              )}
            </nav>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="py-8 px-6">
        {children}
      </main>
    </div>
  )
}
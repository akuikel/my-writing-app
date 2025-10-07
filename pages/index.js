// pages/index.js - Simple, Clean Dashboard

import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

export default function Dashboard() {
  const [stats, setStats] = useState({
    letters: 0,
    poems: 0,
    notes: 0,
    total: 0
  })
  const [recentItems, setRecentItems] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStats()
    fetchRecentItems()
  }, [])

  const fetchStats = async () => {
    try {
      const [lettersRes, poemsRes, notesRes] = await Promise.all([
        supabase.from('letters').select('id', { count: 'exact', head: true }),
        supabase.from('poems').select('id', { count: 'exact', head: true }),
        supabase.from('notes').select('id', { count: 'exact', head: true })
      ])

      const letterCount = lettersRes.count || 0
      const poemCount = poemsRes.count || 0
      const noteCount = notesRes.count || 0

      setStats({
        letters: letterCount,
        poems: poemCount,
        notes: noteCount,
        total: letterCount + poemCount + noteCount
      })
    } catch (error) {
      console.error('Error fetching stats:', error)
    }
  }

  const fetchRecentItems = async () => {
    try {
      const [lettersRes, poemsRes, notesRes] = await Promise.all([
        supabase.from('letters').select('*').order('created_at', { ascending: false }).limit(5),
        supabase.from('poems').select('*').order('created_at', { ascending: false }).limit(5),
        supabase.from('notes').select('*').order('created_at', { ascending: false }).limit(5)
      ])

      const allItems = [
        ...(lettersRes.data || []).map(item => ({ ...item, type: 'letter' })),
        ...(poemsRes.data || []).map(item => ({ ...item, type: 'poem' })),
        ...(notesRes.data || []).map(item => ({ ...item, type: 'note' }))
      ]

      allItems.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      setRecentItems(allItems.slice(0, 6))
    } catch (error) {
      console.error('Error fetching recent items:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-600"></div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Simple Header */}
      <div className="text-center">
        <h1 className="text-3xl font-light text-gray-900 mb-2">Writing Collection</h1>
        <p className="text-gray-600">Personal thoughts and stories</p>
      </div>

      {/* Simple Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="text-center p-4 bg-white rounded border">
          <div className="text-2xl font-light text-gray-900">{stats.total}</div>
          <div className="text-sm text-gray-600">Total</div>
        </div>
        <div className="text-center p-4 bg-white rounded border">
          <div className="text-2xl font-light text-gray-900">{stats.letters}</div>
          <div className="text-sm text-gray-600">Letters</div>
        </div>
        <div className="text-center p-4 bg-white rounded border">
          <div className="text-2xl font-light text-gray-900">{stats.poems}</div>
          <div className="text-sm text-gray-600">Poems</div>
        </div>
        <div className="text-center p-4 bg-white rounded border">
          <div className="text-2xl font-light text-gray-900">{stats.notes}</div>
          <div className="text-sm text-gray-600">Notes</div>
        </div>
      </div>

      {/* Recent Writings */}
      <div className="bg-white rounded border">
        <div className="p-6 border-b">
          <h2 className="text-lg font-medium text-gray-900">Recent Writings</h2>
        </div>
        
        <div className="p-6">
          {recentItems.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500">No writings yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentItems.map((item) => (
                <div key={`${item.type}-${item.id}`} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded">
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900">{item.title}</h3>
                    <div className="flex items-center space-x-2 text-sm text-gray-500">
                      <span className="capitalize">{item.type}</span>
                      <span>•</span>
                      <span>{new Date(item.date).toLocaleDateString()}</span>
                      {item.location && (
                        <>
                          <span>•</span>
                          <span>{item.location}</span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="text-xs text-gray-400">
                    {new Date(item.created_at).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
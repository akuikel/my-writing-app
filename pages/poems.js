import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useRouter } from 'next/router'

export default function Poems() {
  const [poems, setPoems] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [selectedPoem, setSelectedPoem] = useState(null)
  const [editingPoem, setEditingPoem] = useState(null)
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    date: new Date().toISOString().split('T')[0],
    location: ''
  })
  const [editData, setEditData] = useState({
    title: '',
    content: '',
    date: '',
    location: ''
  })
  const [saving, setSaving] = useState(false)
  const router = useRouter()

  useEffect(() => {
    fetchPoems()
    fetchUser()
  }, [])

  const fetchUser = async () => {
    const { data } = await supabase.auth.getSession()
    setUser(data.session?.user ?? null)
  }

  const fetchPoems = async () => {
    const { data, error } = await supabase
      .from('poems')
      .select('*')
      .order('created_at', { ascending: false })

    if (!error) {
      setPoems(data)
    }
    setLoading(false)
  }

  const addPoem = async (e) => {
    e.preventDefault()
    if (!user || user.email !== 'aavashkuikel@gmail.com') {
      alert('Only admin can post')
      return
    }

    setSaving(true)
    const { data, error } = await supabase
      .from('poems')
      .insert([{
        title: formData.title,
        content: formData.content,
        date: formData.date,
        location: formData.location,
        user_id: user.id
      }])
      .select()

    if (!error && data.length) {
      setPoems([data[0], ...poems])
      setFormData({ title: '', content: '', date: new Date().toISOString().split('T')[0], location: '' })
      setShowForm(false)
    }
    setSaving(false)
  }

  const updatePoem = async (e) => {
    e.preventDefault()
    if (!user || user.email !== 'aavashkuikel@gmail.com') {
      alert('Only admin can edit')
      return
    }

    setSaving(true)
    const { data, error } = await supabase
      .from('poems')
      .update({
        title: editData.title,
        content: editData.content,
        date: editData.date,
        location: editData.location
      })
      .eq('id', editingPoem.id)
      .select()

    if (!error && data.length) {
      setPoems(poems.map(poem => 
        poem.id === editingPoem.id ? data[0] : poem
      ))
      setEditingPoem(null)
      setSelectedPoem(data[0])
    }
    setSaving(false)
  }

  const deletePoem = async () => {
    if (!user || user.email !== 'aavashkuikel@gmail.com') {
      alert('Only admin can delete')
      return
    }
    
    if (!confirm('Are you sure you want to delete this poem?')) return

    const { error } = await supabase
      .from('poems')
      .delete()
      .eq('id', selectedPoem.id)

    if (!error) {
      setPoems(poems.filter(poem => poem.id !== selectedPoem.id))
      setSelectedPoem(null)
    }
  }

  const handlePoemClick = (poem) => {
    setSelectedPoem(poem)
    setShowForm(false)
    setEditingPoem(null)
  }

  const handleEditClick = (poem) => {
    setEditingPoem(poem)
    setEditData({
      title: poem.title,
      content: poem.content,
      date: poem.date,
      location: poem.location || ''
    })
  }

  const isAdmin = user?.email === 'aavashkuikel@gmail.com'

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-600"></div>
        </div>
      </div>
    )
  }

  // Single Poem View
  if (selectedPoem && !editingPoem) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Back Button */}
        <button 
          onClick={() => setSelectedPoem(null)}
          className="text-gray-600 hover:text-gray-900 transition-colors"
        >
          ← Back to Poems
        </button>

        {/* Poem Content */}
        <div className="bg-white rounded border p-8">
          <div className="flex items-start justify-between mb-6">
            <div>
              <h1 className="text-3xl font-light text-gray-900 mb-2">{selectedPoem.title}</h1>
              <div className="flex items-center space-x-3 text-sm text-gray-500">
                <span>{new Date(selectedPoem.date).toLocaleDateString()}</span>
                {selectedPoem.location && (
                  <>
                    <span>•</span>
                    <span>{selectedPoem.location}</span>
                  </>
                )}
              </div>
            </div>
            <div className="text-xs text-gray-400">
              {new Date(selectedPoem.created_at).toLocaleDateString()}
            </div>
          </div>

          <div className="text-gray-700 whitespace-pre-wrap text-lg leading-relaxed">
            {selectedPoem.content}
          </div>

          {/* Admin Actions */}
          {isAdmin && (
            <div className="flex space-x-3 mt-8 pt-6 border-t border-gray-200">
              <button
                onClick={() => handleEditClick(selectedPoem)}
                className="px-4 py-2 bg-gray-900 text-white rounded hover:bg-gray-800 transition-colors"
              >
                Edit Poem
              </button>
              <button
                onClick={deletePoem}
                className="px-4 py-2 border border-red-300 text-red-700 rounded hover:bg-red-50 transition-colors"
              >
                Delete Poem
              </button>
            </div>
          )}
        </div>
      </div>
    )
  }

  // Edit Poem Form
  if (editingPoem) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Back Button */}
        <button 
          onClick={() => setEditingPoem(null)}
          className="text-gray-600 hover:text-gray-900 transition-colors"
        >
          ← Cancel Edit
        </button>

        {/* Edit Form */}
        <div className="bg-white rounded border p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Edit Poem</h3>
          
          <form onSubmit={updatePoem} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
              <input
                type="text"
                value={editData.title}
                onChange={(e) => setEditData({...editData, title: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-gray-500"
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                <input
                  type="date"
                  value={editData.date}
                  onChange={(e) => setEditData({...editData, date: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-gray-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Location (optional)</label>
                <input
                  type="text"
                  value={editData.location}
                  onChange={(e) => setEditData({...editData, location: e.target.value})}
                  placeholder="Where you're writing from"
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-gray-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Content</label>
              <textarea
                value={editData.content}
                onChange={(e) => setEditData({...editData, content: e.target.value})}
                rows={15}
                className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-gray-500"
                required
              />
            </div>

            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={() => setEditingPoem(null)}
                className="px-6 py-2 border border-gray-300 text-gray-700 rounded hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2 bg-gray-900 text-white rounded hover:bg-gray-800 disabled:opacity-50 transition-colors"
              >
                {saving ? 'Saving...' : 'Update Poem'}
              </button>
            </div>
          </form>
        </div>
      </div>
    )
  }

  // Main Poems List
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-light text-gray-900">Poems</h1>
          <p className="text-gray-600">Poetic expressions and verses</p>
        </div>

        {isAdmin && (
          <button
            onClick={() => setShowForm(!showForm)}
            className="px-4 py-2 bg-gray-900 text-white rounded hover:bg-gray-800 transition-colors"
          >
            {showForm ? 'Cancel' : 'Write Poem'}
          </button>
        )}

        {!user && (
          <button
            onClick={() => router.push('/login')}
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded hover:bg-gray-50 transition-colors"
          >
            Login to Write
          </button>
        )}
      </div>

      {/* Form */}
      {showForm && isAdmin && (
        <div className="bg-white rounded border p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">New Poem</h3>
          
          <form onSubmit={addPoem} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-gray-500"
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({...formData, date: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-gray-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Location (optional)</label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => setFormData({...formData, location: e.target.value})}
                  placeholder="Where you're writing from"
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-gray-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Content</label>
              <textarea
                value={formData.content}
                onChange={(e) => setFormData({...formData, content: e.target.value})}
                rows={10}
                className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-gray-500"
                required
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2 bg-gray-900 text-white rounded hover:bg-gray-800 disabled:opacity-50 transition-colors"
              >
                {saving ? 'Saving...' : 'Save Poem'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Poems List */}
      <div className="space-y-3">
        {poems.length === 0 ? (
          <div className="bg-white rounded border p-8 text-center">
            <p className="text-gray-500">No poems yet</p>
          </div>
        ) : (
          poems.map((poem) => (
            <div 
              key={poem.id} 
              onClick={() => handlePoemClick(poem)}
              className="bg-white rounded border p-6 hover:shadow-sm transition-shadow cursor-pointer"
            >
              <div className="flex items-start justify-between mb-3">
                <h3 className="text-lg font-medium text-gray-900">{poem.title}</h3>
                <div className="text-xs text-gray-400">
                  {new Date(poem.created_at).toLocaleDateString()}
                </div>
              </div>
              
              <div className="flex items-center space-x-3 text-sm text-gray-500 mb-4">
                <span>{new Date(poem.date).toLocaleDateString()}</span>
                {poem.location && (
                  <>
                    <span>•</span>
                    <span>{poem.location}</span>
                  </>
                )}
              </div>

              {/* Two-line preview */}
              <div className="text-gray-700 whitespace-pre-wrap overflow-hidden" style={{
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical'
              }}>
                {poem.content}
              </div>
              
              <div className="text-sm text-gray-500 mt-3">
                Click to read full poem
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
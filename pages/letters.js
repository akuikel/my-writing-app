import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useRouter } from 'next/router'

export default function Letters() {
  const [letters, setLetters] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [selectedLetter, setSelectedLetter] = useState(null)
  const [editingLetter, setEditingLetter] = useState(null)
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
    fetchLetters()
    fetchUser()
  }, [])

  const fetchUser = async () => {
    const { data } = await supabase.auth.getSession()
    setUser(data.session?.user ?? null)
  }

  const fetchLetters = async () => {
    const { data, error } = await supabase
      .from('letters')
      .select('*')
      .order('created_at', { ascending: false })

    if (!error) {
      setLetters(data)
    }
    setLoading(false)
  }

  const addLetter = async (e) => {
    e.preventDefault()
    if (!user || user.email !== 'aavashkuikel@gmail.com') {
      alert('Only admin can post')
      return
    }

    setSaving(true)
    const { data, error } = await supabase
      .from('letters')
      .insert([{
        title: formData.title,
        content: formData.content,
        date: formData.date,
        location: formData.location,
        user_id: user.id
      }])
      .select()

    if (!error && data.length) {
      setLetters([data[0], ...letters])
      setFormData({ title: '', content: '', date: new Date().toISOString().split('T')[0], location: '' })
      setShowForm(false)
    }
    setSaving(false)
  }

  const updateLetter = async (e) => {
    e.preventDefault()
    if (!user || user.email !== 'aavashkuikel@gmail.com') {
      alert('Only admin can edit')
      return
    }

    setSaving(true)
    const { data, error } = await supabase
      .from('letters')
      .update({
        title: editData.title,
        content: editData.content,
        date: editData.date,
        location: editData.location
      })
      .eq('id', editingLetter.id)
      .select()

    if (!error && data.length) {
      setLetters(letters.map(letter => 
        letter.id === editingLetter.id ? data[0] : letter
      ))
      setEditingLetter(null)
      setSelectedLetter(data[0])
    }
    setSaving(false)
  }

  const deleteLetter = async () => {
    if (!user || user.email !== 'aavashkuikel@gmail.com') {
      alert('Only admin can delete')
      return
    }
    
    if (!confirm('Are you sure you want to delete this letter?')) return

    const { error } = await supabase
      .from('letters')
      .delete()
      .eq('id', selectedLetter.id)

    if (!error) {
      setLetters(letters.filter(letter => letter.id !== selectedLetter.id))
      setSelectedLetter(null)
    }
  }

  const handleLetterClick = (letter) => {
    setSelectedLetter(letter)
    setShowForm(false)
    setEditingLetter(null)
  }

  const handleEditClick = (letter) => {
    setEditingLetter(letter)
    setEditData({
      title: letter.title,
      content: letter.content,
      date: letter.date,
      location: letter.location || ''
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

  // Single Letter View
  if (selectedLetter && !editingLetter) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Back Button */}
        <button 
          onClick={() => setSelectedLetter(null)}
          className="text-gray-600 hover:text-gray-900 transition-colors"
        >
          ← Back to Letters
        </button>

        {/* Letter Content */}
        <div className="bg-white rounded border p-8">
          <div className="flex items-start justify-between mb-6">
            <div>
              <h1 className="text-3xl font-light text-gray-900 mb-2">{selectedLetter.title}</h1>
              <div className="flex items-center space-x-3 text-sm text-gray-500">
                <span>{new Date(selectedLetter.date).toLocaleDateString()}</span>
                {selectedLetter.location && (
                  <>
                    <span>•</span>
                    <span>{selectedLetter.location}</span>
                  </>
                )}
              </div>
            </div>
            <div className="text-xs text-gray-400">
              {new Date(selectedLetter.created_at).toLocaleDateString()}
            </div>
          </div>

          <div className="text-gray-700 whitespace-pre-wrap text-lg leading-relaxed">
            {selectedLetter.content}
          </div>

          {/* Admin Actions */}
          {isAdmin && (
            <div className="flex space-x-3 mt-8 pt-6 border-t border-gray-200">
              <button
                onClick={() => handleEditClick(selectedLetter)}
                className="px-4 py-2 bg-gray-900 text-white rounded hover:bg-gray-800 transition-colors"
              >
                Edit Letter
              </button>
              <button
                onClick={deleteLetter}
                className="px-4 py-2 border border-red-300 text-red-700 rounded hover:bg-red-50 transition-colors"
              >
                Delete Letter
              </button>
            </div>
          )}
        </div>
      </div>
    )
  }

  // Edit Letter Form
  if (editingLetter) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Back Button */}
        <button 
          onClick={() => setEditingLetter(null)}
          className="text-gray-600 hover:text-gray-900 transition-colors"
        >
          ← Cancel Edit
        </button>

        {/* Edit Form */}
        <div className="bg-white rounded border p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Edit Letter</h3>
          
          <form onSubmit={updateLetter} className="space-y-4">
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
                onClick={() => setEditingLetter(null)}
                className="px-6 py-2 border border-gray-300 text-gray-700 rounded hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2 bg-gray-900 text-white rounded hover:bg-gray-800 disabled:opacity-50 transition-colors"
              >
                {saving ? 'Saving...' : 'Update Letter'}
              </button>
            </div>
          </form>
        </div>
      </div>
    )
  }

  // Main Letters List
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-light text-gray-900">Letters</h1>
          <p className="text-gray-600">Personal letters and messages</p>
        </div>

        {isAdmin && (
          <button
            onClick={() => setShowForm(!showForm)}
            className="px-4 py-2 bg-gray-900 text-white rounded hover:bg-gray-800 transition-colors"
          >
            {showForm ? 'Cancel' : 'Write Letter'}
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
          <h3 className="text-lg font-medium text-gray-900 mb-4">New Letter</h3>
          
          <form onSubmit={addLetter} className="space-y-4">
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
                {saving ? 'Saving...' : 'Save Letter'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Letters List */}
      <div className="space-y-3">
        {letters.length === 0 ? (
          <div className="bg-white rounded border p-8 text-center">
            <p className="text-gray-500">No letters yet</p>
          </div>
        ) : (
          letters.map((letter) => (
            <div 
              key={letter.id} 
              onClick={() => handleLetterClick(letter)}
              className="bg-white rounded border p-6 hover:shadow-sm transition-shadow cursor-pointer"
            >
              <div className="flex items-start justify-between mb-3">
                <h3 className="text-lg font-medium text-gray-900">{letter.title}</h3>
                <div className="text-xs text-gray-400">
                  {new Date(letter.created_at).toLocaleDateString()}
                </div>
              </div>
              
              <div className="flex items-center space-x-3 text-sm text-gray-500 mb-4">
                <span>{new Date(letter.date).toLocaleDateString()}</span>
                {letter.location && (
                  <>
                    <span>•</span>
                    <span>{letter.location}</span>
                  </>
                )}
              </div>

              {/* Two-line preview */}
              <div className="text-gray-700 whitespace-pre-wrap overflow-hidden" style={{
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical'
              }}>
                {letter.content}
              </div>
              
              <div className="text-sm text-gray-500 mt-3">
                Click to read full letter
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
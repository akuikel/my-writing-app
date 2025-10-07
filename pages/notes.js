import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useRouter } from 'next/router'

export default function Notes() {
  const [notes, setNotes] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [selectedNote, setSelectedNote] = useState(null)
  const [editingNote, setEditingNote] = useState(null)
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
    fetchNotes()
    fetchUser()
  }, [])

  const fetchUser = async () => {
    const { data } = await supabase.auth.getSession()
    setUser(data.session?.user ?? null)
  }

  const fetchNotes = async () => {
    const { data, error } = await supabase
      .from('notes')
      .select('*')
      .order('created_at', { ascending: false })

    if (!error) {
      setNotes(data)
    }
    setLoading(false)
  }

  const addNote = async (e) => {
    e.preventDefault()
    if (!user || user.email !== 'aavashkuikel@gmail.com') {
      alert('Only admin can post')
      return
    }

    setSaving(true)
    const { data, error } = await supabase
      .from('notes')
      .insert([{
        title: formData.title,
        content: formData.content,
        date: formData.date,
        location: formData.location,
        user_id: user.id
      }])
      .select()

    if (!error && data.length) {
      setNotes([data[0], ...notes])
      setFormData({ title: '', content: '', date: new Date().toISOString().split('T')[0], location: '' })
      setShowForm(false)
    }
    setSaving(false)
  }

  const updateNote = async (e) => {
    e.preventDefault()
    if (!user || user.email !== 'aavashkuikel@gmail.com') {
      alert('Only admin can edit')
      return
    }

    setSaving(true)
    const { data, error } = await supabase
      .from('notes')
      .update({
        title: editData.title,
        content: editData.content,
        date: editData.date,
        location: editData.location
      })
      .eq('id', editingNote.id)
      .select()

    if (!error && data.length) {
      setNotes(notes.map(note => 
        note.id === editingNote.id ? data[0] : note
      ))
      setEditingNote(null)
      setSelectedNote(data[0])
    }
    setSaving(false)
  }

  const deleteNote = async () => {
    if (!user || user.email !== 'aavashkuikel@gmail.com') {
      alert('Only admin can delete')
      return
    }
    
    if (!confirm('Are you sure you want to delete this note?')) return

    const { error } = await supabase
      .from('notes')
      .delete()
      .eq('id', selectedNote.id)

    if (!error) {
      setNotes(notes.filter(note => note.id !== selectedNote.id))
      setSelectedNote(null)
    }
  }

  const handleNoteClick = (note) => {
    setSelectedNote(note)
    setShowForm(false)
    setEditingNote(null)
  }

  const handleEditClick = (note) => {
    setEditingNote(note)
    setEditData({
      title: note.title,
      content: note.content,
      date: note.date,
      location: note.location || ''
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

  // Single Note View
  if (selectedNote && !editingNote) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Back Button */}
        <button 
          onClick={() => setSelectedNote(null)}
          className="text-gray-600 hover:text-gray-900 transition-colors"
        >
          ← Back to Notes
        </button>

        {/* Note Content */}
        <div className="bg-white rounded border p-8">
          <div className="flex items-start justify-between mb-6">
            <div>
              <h1 className="text-3xl font-light text-gray-900 mb-2">{selectedNote.title}</h1>
              <div className="flex items-center space-x-3 text-sm text-gray-500">
                <span>{new Date(selectedNote.date).toLocaleDateString()}</span>
                {selectedNote.location && (
                  <>
                    <span>•</span>
                    <span>{selectedNote.location}</span>
                  </>
                )}
              </div>
            </div>
            <div className="text-xs text-gray-400">
              {new Date(selectedNote.created_at).toLocaleDateString()}
            </div>
          </div>

          <div className="text-gray-700 whitespace-pre-wrap text-lg leading-relaxed">
            {selectedNote.content}
          </div>

          {/* Admin Actions */}
          {isAdmin && (
            <div className="flex space-x-3 mt-8 pt-6 border-t border-gray-200">
              <button
                onClick={() => handleEditClick(selectedNote)}
                className="px-4 py-2 bg-gray-900 text-white rounded hover:bg-gray-800 transition-colors"
              >
                Edit Note
              </button>
              <button
                onClick={deleteNote}
                className="px-4 py-2 border border-red-300 text-red-700 rounded hover:bg-red-50 transition-colors"
              >
                Delete Note
              </button>
            </div>
          )}
        </div>
      </div>
    )
  }

  // Edit Note Form
  if (editingNote) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Back Button */}
        <button 
          onClick={() => setEditingNote(null)}
          className="text-gray-600 hover:text-gray-900 transition-colors"
        >
          ← Cancel Edit
        </button>

        {/* Edit Form */}
        <div className="bg-white rounded border p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Edit Note</h3>
          
          <form onSubmit={updateNote} className="space-y-4">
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
                rows={12}
                className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-gray-500"
                required
              />
            </div>

            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={() => setEditingNote(null)}
                className="px-6 py-2 border border-gray-300 text-gray-700 rounded hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2 bg-gray-900 text-white rounded hover:bg-gray-800 disabled:opacity-50 transition-colors"
              >
                {saving ? 'Saving...' : 'Update Note'}
              </button>
            </div>
          </form>
        </div>
      </div>
    )
  }

  // Main Notes List
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-light text-gray-900">Notes</h1>
          <p className="text-gray-600">Quick thoughts and observations</p>
        </div>

        {isAdmin && (
          <button
            onClick={() => setShowForm(!showForm)}
            className="px-4 py-2 bg-gray-900 text-white rounded hover:bg-gray-800 transition-colors"
          >
            {showForm ? 'Cancel' : 'Write Note'}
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
          <h3 className="text-lg font-medium text-gray-900 mb-4">New Note</h3>
          
          <form onSubmit={addNote} className="space-y-4">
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
                rows={8}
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
                {saving ? 'Saving...' : 'Save Note'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Notes List */}
      <div className="space-y-3">
        {notes.length === 0 ? (
          <div className="bg-white rounded border p-8 text-center">
            <p className="text-gray-500">No notes yet</p>
          </div>
        ) : (
          notes.map((note) => (
            <div 
              key={note.id} 
              onClick={() => handleNoteClick(note)}
              className="bg-white rounded border p-6 hover:shadow-sm transition-shadow cursor-pointer"
            >
              <div className="flex items-start justify-between mb-3">
                <h3 className="text-lg font-medium text-gray-900">{note.title}</h3>
                <div className="text-xs text-gray-400">
                  {new Date(note.created_at).toLocaleDateString()}
                </div>
              </div>
              
              <div className="flex items-center space-x-3 text-sm text-gray-500 mb-4">
                <span>{new Date(note.date).toLocaleDateString()}</span>
                {note.location && (
                  <>
                    <span>•</span>
                    <span>{note.location}</span>
                  </>
                )}
              </div>

              {/* Two-line preview */}
              <div className="text-gray-700 whitespace-pre-wrap overflow-hidden" style={{
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical'
              }}>
                {note.content}
              </div>
              
              <div className="text-sm text-gray-500 mt-3">
                Click to read full note
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
import { useState } from 'react'
import { Calendar, MapPin, FileText } from 'lucide-react'

export default function AddForm({ onSubmit, placeholder, type = 'entry' }) {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [location, setLocation] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!title.trim() || !content.trim()) return

    setLoading(true)
    try {
      await onSubmit({ title: title.trim(), content: content.trim(), date, location })
      setTitle('')
      setContent('')
      setLocation('')
      setDate(new Date().toISOString().split('T')[0])
    } catch (error) {
      console.error('Error submitting:', error)
    } finally {
      setLoading(false)
    }
  }

  const getTypeLabel = () => {
    switch(type) {
      case 'letter': return 'Letter'
      case 'poem': return 'Poem'
      case 'note': return 'Note'
      default: return 'Entry'
    }
  }

  return (
    <div className="p-6">
      {/* Form Header */}
      <div className="flex items-center space-x-3 mb-6">
        <FileText className="w-5 h-5" style={{ color: '#2d3b45' }} />
        <h3 className="text-lg font-normal" style={{ color: '#2d3b45' }}>
          New {getTypeLabel()}
        </h3>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Title Field */}
        <div>
          <label className="block text-sm font-normal mb-2" style={{ color: '#2d3b45' }}>
            Title *
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={`Enter ${type} title...`}
            className="canvas-input w-full"
            required
          />
        </div>

        {/* Date and Location Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="flex items-center space-x-2 text-sm font-normal mb-2" style={{ color: '#2d3b45' }}>
              <Calendar className="w-4 h-4" />
              <span>Date</span>
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="canvas-input w-full"
              required
            />
          </div>

          <div>
            <label className="flex items-center space-x-2 text-sm font-normal mb-2" style={{ color: '#2d3b45' }}>
              <MapPin className="w-4 h-4" />
              <span>Location <span style={{ color: '#8892a0' }}>(optional)</span></span>
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Where are you writing from?"
              className="canvas-input w-full"
            />
          </div>
        </div>

        {/* Content Field */}
        <div>
          <label className="block text-sm font-normal mb-2" style={{ color: '#2d3b45' }}>
            Content *
          </label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={placeholder}
            rows={12}
            className="canvas-input w-full resize-y"
            style={{ lineHeight: '1.5' }}
            required
          />
        </div>

        {/* Form Actions */}
        <div className="flex justify-end space-x-3 pt-4" style={{ borderTop: '1px solid #c7cdd1' }}>
          <button
            type="submit"
            disabled={loading || !title.trim() || !content.trim()}
            className="canvas-btn-primary"
            style={{ opacity: (loading || !title.trim() || !content.trim()) ? 0.5 : 1 }}
          >
            {loading ? 'Saving...' : `Save ${getTypeLabel()}`}
          </button>
        </div>
      </form>
    </div>
  )
}
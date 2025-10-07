import { Calendar, MapPin, FileText } from 'lucide-react'

export default function ContentList({ items, type = 'entries' }) {
  if (!items || items.length === 0) {
    return (
      <div style={{ border: '1px solid #e0e0e0', borderRadius: '4px', backgroundColor: 'white' }}>
        <div className="text-center py-12">
          <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4" style={{ backgroundColor: '#f8f9fa' }}>
            <FileText className="w-8 h-8" style={{ color: '#9e9e9e' }} />
          </div>
          <h3 className="text-lg font-normal mb-2" style={{ color: '#2d3b45' }}>No {type} yet</h3>
          <p style={{ color: '#6b7780' }}>Start writing your first {type.slice(0, -1)} above!</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {items.map((item) => (
        <div 
          key={item.id} 
          className="hover:bg-gray-50 transition-colors duration-200 cursor-pointer"
          style={{ 
            border: '1px solid #e0e0e0',
            borderRadius: '4px',
            backgroundColor: 'white'
          }}
        >
          <div className="p-4">
            {/* Header with date and location */}
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-2 text-sm" style={{ color: '#6b7780' }}>
                  <Calendar className="w-4 h-4" />
                  <span>
                    {new Date(item.date || item.created_at).toLocaleDateString('en-US', {
                      weekday: 'short',
                      month: 'short', 
                      day: 'numeric',
                      year: 'numeric'
                    })}
                  </span>
                </div>
                {item.location && (
                  <>
                    <span style={{ color: '#e0e0e0' }}>•</span>
                    <div className="flex items-center space-x-1 text-sm" style={{ color: '#6b7780' }}>
                      <MapPin className="w-4 h-4" />
                      <span>{item.location}</span>
                    </div>
                  </>
                )}
              </div>
              <div className="text-xs" style={{ color: '#bdbdbd' }}>
                {new Date(item.created_at).toLocaleDateString()}
              </div>
            </div>

            {/* Title */}
            <h3 
              className="text-base font-medium leading-tight" 
              style={{ color: '#2d3b45' }}
            >
              {item.title}
            </h3>
          </div>
        </div>
      ))}
    </div>
  )
}
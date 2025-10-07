// components/StatsCard.js - Canvas Style Stats Card Component

export default function StatsCard({ title, count, icon, color = 'primary' }) {
  const getColorClasses = (color) => {
    switch(color) {
      case 'primary':
        return { backgroundColor: '#e3f2fd', color: '#0374b5' }
      case 'success':
        return { backgroundColor: '#e8f5e8', color: '#00ac18' }  
      case 'warning':
        return { backgroundColor: '#fff3e0', color: '#fc5e13' }
      default:
        return { backgroundColor: '#f5f5f5', color: '#6b7780' }
    }
  }

  const colorStyle = getColorClasses(color)

  return (
    <div 
      className="p-6 rounded"
      style={{ 
        border: '1px solid #e0e0e0',
        backgroundColor: 'white'
      }}
    >
      <div className="flex items-center justify-between">
        <div>
          <p 
            className="text-sm font-normal mb-1" 
            style={{ color: '#6b7780' }}
          >
            {title}
          </p>
          <p 
            className="text-2xl font-light" 
            style={{ color: '#2d3b45' }}
          >
            {count}
          </p>
        </div>
        <div 
          className="w-12 h-12 rounded flex items-center justify-center"
          style={colorStyle}
        >
          {icon}
        </div>
      </div>
    </div>
  )
}
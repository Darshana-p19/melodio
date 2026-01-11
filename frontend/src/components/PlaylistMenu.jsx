import React, { useState } from 'react'
import { 
  MoreVertical, 
  Edit, 
  Trash2, 
  Share2, 
  Copy,
  Download,
  ListMusic
} from 'lucide-react'

const PlaylistMenu = ({ playlist, onEdit, onDelete, onShare }) => {
  const [isOpen, setIsOpen] = useState(false)

  const menuItems = [
    {
      label: 'Edit Details',
      icon: <Edit className="w-4 h-4" />,
      onClick: () => {
        onEdit?.(playlist)
        setIsOpen(false)
      }
    },
    {
      label: 'Share Playlist',
      icon: <Share2 className="w-4 h-4" />,
      onClick: () => {
        onShare?.(playlist)
        setIsOpen(false)
      }
    },
    {
      label: 'Duplicate Playlist',
      icon: <Copy className="w-4 h-4" />,
      onClick: () => {
        console.log('Duplicate playlist:', playlist.id)
        setIsOpen(false)
      }
    },
    {
      label: 'Export Playlist',
      icon: <Download className="w-4 h-4" />,
      onClick: () => {
        console.log('Export playlist:', playlist.id)
        setIsOpen(false)
      }
    },
    {
      label: 'View Tracks',
      icon: <ListMusic className="w-4 h-4" />,
      onClick: () => {
        console.log('View tracks:', playlist.id)
        setIsOpen(false)
      }
    },
    {
      label: 'Delete Playlist',
      icon: <Trash2 className="w-4 h-4" />,
      onClick: () => {
        if (window.confirm('Are you sure you want to delete this playlist?')) {
          onDelete?.(playlist.id)
        }
        setIsOpen(false)
      },
      className: 'text-red-400 hover:text-red-300'
    }
  ]

  return (
    <div className="relative">
      <button
        onClick={(e) => {
          e.stopPropagation()
          setIsOpen(!isOpen)
        }}
        className="p-2 hover:bg-gray-700 rounded-full transition"
      >
        <MoreVertical className="w-5 h-5 text-gray-400" />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
          
          {/* Menu */}
          <div className="absolute right-0 mt-2 w-48 bg-gray-800 rounded-lg shadow-lg py-2 z-50 border border-gray-700">
            {menuItems.map((item, index) => (
              <button
                key={index}
                onClick={(e) => {
                  e.stopPropagation()
                  item.onClick()
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-300 hover:bg-gray-700 transition ${item.className || ''}`}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

export default PlaylistMenu
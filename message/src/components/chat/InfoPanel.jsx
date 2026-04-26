import React, { useState, useRef } from 'react';
import { X, Users, Image, Trash2 } from 'lucide-react';
import axios from 'axios';

export default function InfoPanel({ conversation, members = [], onClose }) {
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef(null);
  const isGroup = conversation.type === 'group';

  const displayName = isGroup ? conversation.chatName : 'Chat Info';
  const displayCount = isGroup ? members?.length || 0 : 'Direct Message';
  const wallpaper = conversation.wallpaper?.url;

  const handleWallpaperUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.append('wallpaper', file);

      const response = await axios.post(
        `http://localhost:5000/api/chats/${conversation._id}/wallpaper`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        }
      );

      console.log('✅ Wallpaper uploaded:', response.data);
      // Emit socket event to update other users
      window.socket?.emit('wallpaper updated', {
        chatId: conversation._id,
        wallpaper: response.data.wallpaper
      });

    } catch (error) {
      console.error('❌ Error uploading wallpaper:', error);
      alert('Failed to upload wallpaper');
    } finally {
      setIsLoading(false);
      e.target.value = '';
    }
  };

  const handleRemoveWallpaper = async () => {
    if (!window.confirm('Remove wallpaper?')) return;

    setIsLoading(true);
    try {
      await axios.delete(
        `http://localhost:5000/api/chats/${conversation._id}/wallpaper`,
        {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        }
      );

      console.log('✅ Wallpaper removed');
      window.socket?.emit('wallpaper updated', {
        chatId: conversation._id,
        wallpaper: { url: null, uploadedAt: null, uploadedBy: null }
      });

    } catch (error) {
      console.error('❌ Error removing wallpaper:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-80 bg-white border-l border-slate-100 flex flex-col overflow-hidden">
      <div className="px-4 py-4 border-b border-slate-100 flex items-center justify-between">
        <h2 className="font-semibold text-slate-800">Details</h2>
        <button
          onClick={onClose}
          className="p-1 hover:bg-slate-100 rounded-lg text-slate-500 hover:text-slate-700"
        >
          <X size={18} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4">
        <div className="mb-6">
          <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0 mb-4">
            {isGroup ? (
              <Users className="text-blue-500" size={32} />
            ) : (
              <span className="text-2xl text-blue-500 font-bold">{displayName.charAt(0)}</span>
            )}
          </div>
          <h3 className="text-lg font-semibold text-slate-800">{displayName}</h3>
          <p className="text-sm text-slate-500">{displayCount}</p>
        </div>

        {/* Wallpaper Section */}
        <div className="mb-6">
          <h4 className="font-semibold text-slate-700 mb-3 text-sm">Chat Wallpaper</h4>
          {wallpaper ? (
            <div className="relative">
              <img 
                src={wallpaper} 
                alt="Chat wallpaper" 
                className="w-full h-32 object-cover rounded-lg border border-slate-200"
              />
              <button
                onClick={handleRemoveWallpaper}
                disabled={isLoading}
                className="absolute top-1 right-1 p-1.5 bg-red-500 hover:bg-red-600 text-white rounded-lg transition disabled:opacity-50"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ) : (
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-slate-300 rounded-lg p-4 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition"
            >
              <Image className="mx-auto mb-2 text-slate-400" size={24} />
              <p className="text-sm text-slate-600">Click to upload wallpaper</p>
              <p className="text-xs text-slate-400 mt-1">or drag and drop</p>
            </div>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleWallpaperUpload}
            className="hidden"
            disabled={isLoading}
          />
        </div>

        {isGroup && members.length > 0 && (
          <div>
            <h4 className="font-semibold text-slate-700 mb-3 text-sm">Members ({members.length})</h4>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {members.map((member) => (
                <div key={member._id} className="flex items-center gap-2 p-2 hover:bg-slate-50 rounded-lg">
                  <div className="w-8 h-8 rounded-full bg-slate-300 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                    {member.username?.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-800 truncate">{member.username}</p>
                    <p className="text-xs text-slate-500 capitalize">{member.status || 'offline'}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

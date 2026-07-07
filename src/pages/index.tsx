import { useEffect, useState } from 'react';
import Link from 'next/link';

interface Notice {
  id: string;
  title: string;
  body: string;
  category: string;
  priority: string;
  publishDate: string;
}

export default function Home() {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Fetch all notices from our API on component load
  const fetchNotices = async () => {
    try {
      const res = await fetch('/api/notices');
      const data = await res.json();
      if (res.ok) {
        setNotices(data);
      }
    } catch (error) {
      console.error('Error fetching notices:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let isMounted = true;

    const loadData = async () => {
      try {
        const res = await fetch('/api/notices');
        const data = await res.json();
        if (res.ok && isMounted) {
          setNotices(data);
        }
      } catch (error) {
        console.error('Error fetching notices:', error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadData();

    return () => {
      isMounted = false;
    };
  }, []);

  // Handle deleting a notice with user confirmation
  const handleDelete = async (id: string) => {
    const confirmed = window.confirm('Are you sure you want to delete this notice?');
    if (!confirmed) return;

    try {
      const res = await fetch(`/api/notices/${id}`, { method: 'DELETE' });
      if (res.ok) {
        // Refresh the notice list locally after successful deletion
        setNotices(notices.filter((notice) => notice.id !== id));
      } else {
        alert('Failed to delete the notice.');
      }
    } catch (error) {
      console.error('Error deleting notice:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row justify-between items-center border-b border-gray-200 pb-5 mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Campus Notice Board</h1>
            <p className="text-sm text-gray-500 mt-1">Stay updated with the latest events and exam schedules</p>
          </div>
          <Link href="/add-notice">
            <span className="cursor-pointer inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 transition">
              + Add New Notice
            </span>
          </Link>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="text-center py-12 text-gray-500">Loading notices...</div>
        ) : notices.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow border border-gray-100 text-gray-500">
           No notices available right now. Click &quot;Add New Notice&quot; to create one!
          </div>
        ) : (
          /* Responsive Responsive Card Grid */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {notices.map((notice) => (
              <div 
                key={notice.id} 
                className={`relative flex flex-col justify-between bg-white rounded-xl shadow-sm border p-6 hover:shadow-md transition ${
                  notice.priority === 'Urgent' ? 'border-red-300 ring-1 ring-red-100' : 'border-gray-200'
                }`}
              >
                <div>
                  {/* Badges Layout */}
                  <div className="flex items-center gap-2 mb-3">
                    {notice.priority === 'Urgent' && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-800 border border-red-200">
                        🚨 Urgent
                      </span>
                    )}
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-100">
                      {notice.category}
                    </span>
                  </div>

                  {/* Title & Body */}
                  <h2 className="text-xl font-bold text-gray-900 mb-2 line-clamp-1">{notice.title}</h2>
                  <p className="text-gray-600 text-sm mb-4 whitespace-pre-line line-clamp-4">{notice.body}</p>
                </div>

                {/* Footer Section of Card */}
                <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between items-center">
                  <span className="text-xs text-gray-400">
                    Publish Date: {new Date(notice.publishDate).toLocaleDateString()}
                  </span>
                  
                  {/* Action Buttons */}
                  <div className="flex gap-2">
                    <Link href={`/edit-notice/${notice.id}`}>
                      <span className="cursor-pointer text-xs font-medium text-blue-600 hover:text-blue-800 px-2 py-1 hover:bg-blue-50 rounded transition">
                        Edit
                      </span>
                    </Link>
                    <button 
                      onClick={() => handleDelete(notice.id)}
                      className="text-xs font-medium text-red-600 hover:text-red-800 px-2 py-1 hover:bg-red-50 rounded transition"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
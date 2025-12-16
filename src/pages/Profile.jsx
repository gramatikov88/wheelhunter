import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';

const Profile = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [status, setStatus] = useState('');
    const [isEditing, setIsEditing] = useState(false);
    const [message, setMessage] = useState('');
    const [stats, setStats] = useState({ carCount: 0, recentCars: [], followers: 0, following: 0 });



    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (!storedUser) {
            navigate('/login');
            return;
        }
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        setStatus(parsedUser.status_text || '');
        fetchStats(parsedUser.id);
    }, [navigate]);

    const fetchStats = async (userId) => {
        try {
            const res = await fetch(`http://localhost/wheelhunter/api/get_cars.php?user_id=${userId}`);
            const data = await res.json();
            if (Array.isArray(data)) {
                setStats(prev => ({
                    ...prev,
                    carCount: data.length,
                    recentCars: data.slice(0, 4) // Show last 4
                }));
            }

            // Fetch social stats
            const statsRes = await fetch(`http://localhost/wheelhunter/api/get_user_stats.php?user_id=${userId}`);
            const statsData = await statsRes.json();

            setStats(prev => ({
                ...prev,
                followers: statsData.followers || 0,
                following: statsData.following || 0,
                unread: statsData.unread_notifications || 0
            }));

        } catch (err) {
            console.error("Failed to fetch stats");
        }
    };

    const handleAvatarChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('user_id', user.id);
        formData.append('avatar', file);

        try {
            const res = await fetch('http://localhost/wheelhunter/api/upload_avatar.php', {
                method: 'POST',
                body: formData
            });
            const data = await res.json();
            if (res.ok) {
                const updatedUser = { ...user, avatar_url: data.avatar_url };
                localStorage.setItem('user', JSON.stringify(updatedUser)); // Update local storage
                setUser(updatedUser);
            } else {
                alert("Upload failed");
            }
        } catch (err) {
            alert("Error uploading avatar");
        }
    };



    const handleUpdateProfile = async (e) => {
        e.preventDefault();

        try {
            const response = await fetch('http://localhost/wheelhunter/api/update_profile.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    id: user.id,
                    status_text: status
                })
            });

            const data = await response.json();
            if (response.ok) {
                const updatedUser = { ...user, status_text: status };
                localStorage.setItem('user', JSON.stringify(updatedUser));
                setUser(updatedUser);
                setIsEditing(false);
                setMessage('Profile updated successfully!');
            } else {
                setMessage(data.error || 'Update failed');
            }
        } catch (err) {
            setMessage('Network error');
        }
    };

    if (!user) return <div className="text-white text-center mt-20">Loading...</div>;

    return (
        <div className="min-h-screen bg-dark-bg text-white">
            <div className="bg-card-bg pb-6 pt-20 border-b border-gray-900">
                <div className="max-w-xl mx-auto px-4 pb-6">
                    <div className="flex flex-col items-center -mt-12">
                        <div className="relative group mb-3">
                            <div className="w-24 h-24 rounded-full bg-gray-900 flex items-center justify-center overflow-hidden border-4 border-card-bg shadow-xl">
                                {user.avatar_url ? (
                                    <img src={user.avatar_url} alt="Profile" className="w-full h-full object-cover" />
                                ) : (
                                    <span className="text-3xl text-gray-500 font-bold">{user.username[0].toUpperCase()}</span>
                                )}
                            </div>
                            <label className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition cursor-pointer text-white text-xs z-10">
                                📷
                                <input type="file" className="hidden" accept="image/*" onChange={handleAvatarChange} />
                            </label>
                        </div>

                        <h1 className="text-2xl font-bold tracking-tight text-white mb-0.5">{user.username}</h1>
                        <p className="text-gray-500 text-sm mb-6 font-medium">@{user.username.toLowerCase()} • Joined 2024</p>

                        <div className="flex w-full justify-center gap-10 text-sm mb-8 border-y border-gray-800 py-4">
                            <div className="text-center">
                                <div className="font-bold text-xl text-white block">{stats.carCount}</div>
                                <div className="text-gray-500 text-xs font-medium uppercase tracking-wider mt-1">Garage</div>
                            </div>
                            <div className="text-center">
                                <div className="font-bold text-xl text-white block">{stats.followers}</div>
                                <div className="text-gray-500 text-xs font-medium uppercase tracking-wider mt-1">Followers</div>
                            </div>
                            <div className="text-center">
                                <div className="font-bold text-xl text-white block">{stats.following}</div>
                                <div className="text-gray-500 text-xs font-medium uppercase tracking-wider mt-1">Following</div>
                            </div>
                        </div>

                        <div className="flex gap-2 w-full">
                            <button
                                onClick={() => setIsEditing(!isEditing)}
                                className="flex-1 py-2 rounded-lg bg-gray-800 text-sm font-medium hover:bg-gray-700 transition"
                            >
                                {isEditing ? 'Cancel' : 'Edit Profile'}
                            </button>
                            <button
                                onClick={() => {
                                    localStorage.removeItem('user');
                                    navigate('/login');
                                }}
                                className="px-4 py-2 rounded-lg bg-red-500/10 text-red-500 text-sm font-medium hover:bg-red-500/20 transition border border-red-500/20"
                            >
                                Logout
                            </button>
                        </div>
                    </div>

                    {message && <p className="text-green-500 text-sm text-center mt-4">{message}</p>}

                    {isEditing && (
                        <form onSubmit={handleUpdateProfile} className="mt-4">
                            <textarea
                                value={status}
                                onChange={(e) => setStatus(e.target.value)}
                                className="w-full bg-gray-900 border border-gray-800 rounded-lg p-3 text-sm focus:border-gray-600 outline-none"
                                placeholder="Write a bio..."
                                rows="3"
                            />
                            <button type="submit" className="mt-2 w-full py-2 bg-white text-black text-sm font-bold rounded-lg">
                                Save Bio
                            </button>
                        </form>
                    )}

                    {!isEditing && user.status_text && (
                        <p className="mt-4 text-center text-gray-400 text-sm italic">
                            {user.status_text}
                        </p>
                    )}
                </div>
            </div>

            <div className="max-w-md mx-auto px-4 mt-6">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-lg font-bold">Garage Preview</h2>
                    <button onClick={() => navigate('/collection')} className="text-wheel-orange text-xs font-bold uppercase">View All</button>
                </div>
                <div className="grid grid-cols-3 md:grid-cols-4 gap-3">
                    {stats.recentCars.map(car => (
                        <div key={car.id} className="aspect-square bg-gray-800 rounded-xl overflow-hidden shadow-md hover:scale-105 transition duration-300">
                            {car.photo_url ? (
                                <img src={car.photo_url} className="w-full h-full object-cover" />
                            ) : null}
                        </div>
                    ))}
                    {[...Array(Math.max(0, 4 - stats.recentCars.length))].map((_, i) => (
                        <div key={i} className="aspect-square bg-gray-900/50 rounded-xl border-2 border-dashed border-gray-800 flex items-center justify-center text-gray-700 text-xs font-bold hover:border-gray-700 transition">
                            <div className="text-center">
                                <span className="block text-2xl mb-1 opacity-50">+</span>
                                Slot
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};


export default Profile;

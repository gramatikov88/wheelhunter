import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { User, MapPin, Calendar, Link as LinkIcon, ArrowLeft } from 'lucide-react';

const UserProfile = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [profile, setProfile] = useState(null);
    const [stats, setStats] = useState(null);
    const [isFollowing, setIsFollowing] = useState(false);
    const [currentUser, setCurrentUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            setCurrentUser(JSON.parse(storedUser));
        }
        fetchProfile();
    }, [id]);

    const fetchProfile = async () => {
        const storedUser = localStorage.getItem('user');
        const currentId = storedUser ? JSON.parse(storedUser).id : 0;

        try {
            const res = await fetch(`http://localhost/wheelhunter/api/get_user_profile.php?id=${id}&current_user_id=${currentId}`);
            if (!res.ok) throw new Error("User not found");
            const data = await res.json();

            setProfile(data.user);
            setStats(data.stats);
            setIsFollowing(data.is_following);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleFollow = async () => {
        if (!currentUser) {
            navigate('/login');
            return;
        }

        const willFollow = !isFollowing;

        // Optimistic UI Update
        setIsFollowing(willFollow);
        setStats(prev => ({
            ...prev,
            followers: willFollow ? prev.followers + 1 : prev.followers - 1
        }));

        try {
            const res = await fetch('http://localhost/wheelhunter/api/toggle_follow.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ follower_id: currentUser.id, followed_id: profile.id })
            });

            if (!res.ok) throw new Error("API Failed");

            const data = await res.json();
            if (data.error) throw new Error(data.error);

        } catch (err) {
            // Revert on failure
            console.error("Follow action failed:", err);
            setIsFollowing(!willFollow);
            setStats(prev => ({
                ...prev,
                followers: !willFollow ? prev.followers + 1 : prev.followers - 1
            }));
            alert("Action failed. Please try again.");
        }
    };

    if (loading) return <div className="min-h-screen bg-dark-bg flex items-center justify-center text-white">Loading...</div>;
    if (!profile) return <div className="min-h-screen bg-dark-bg flex items-center justify-center text-white">User not found</div>;

    const isMe = currentUser && currentUser.id === profile.id;

    return (
        <div className="min-h-screen bg-dark-bg text-white pb-20">
            {/* Header / Cover Placeholder */}
            {/* Header / Cover Placeholder */}
            <div className="h-40 bg-gradient-to-r from-gray-900 to-black relative">
                <button onClick={() => navigate(-1)} className="absolute top-safe-top left-4 mt-4 p-2 bg-black/50 backdrop-blur rounded-full text-white hover:bg-black/70 transition z-20">
                    <ArrowLeft size={20} />
                </button>
            </div>

            <div className="max-w-xl mx-auto px-4 -mt-16 relative z-10 pb-6">
                <div className="flex flex-col items-center">
                    <div className="w-32 h-32 rounded-full bg-dark-bg p-1 shadow-2xl">
                        <div className="w-full h-full rounded-full bg-gray-900 overflow-hidden border-4 border-card-bg">
                            {profile.avatar_url ? (
                                <img src={profile.avatar_url} alt="Profile" className="w-full h-full object-cover" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-4xl font-bold text-gray-500">
                                    {profile.username[0].toUpperCase()}
                                </div>
                            )}
                        </div>
                    </div>

                    <h1 className="text-2xl font-bold leading-tight mt-2">{profile.username}</h1>
                    <p className="text-gray-500 text-sm font-medium">@{profile.username.toLowerCase()}</p>

                    <div className="flex gap-3 mt-4 mb-6">
                        {!isMe && (
                            <button
                                onClick={handleFollow}
                                className={`px-8 py-2 rounded-full font-bold text-sm transition shadow-lg ${isFollowing
                                    ? 'bg-gray-800 text-white hover:bg-red-500/10 hover:text-red-500 border border-gray-700'
                                    : 'bg-white text-black hover:bg-gray-200 shadow-white/10'}`}
                            >
                                {isFollowing ? 'Following' : 'Follow'}
                            </button>
                        )}
                        {isMe && (
                            <button onClick={() => navigate('/profile')} className="px-6 py-2 rounded-full bg-gray-800 font-bold text-sm hover:bg-gray-700 transition border border-gray-700">
                                Edit Profile
                            </button>
                        )}
                    </div>

                    {profile.status_text && (
                        <p className="text-gray-300 text-center text-sm leading-relaxed max-w-sm mx-auto mb-4">
                            {profile.status_text}
                        </p>
                    )}

                    <div className="flex w-full justify-center gap-10 text-sm border-y border-gray-800 py-4 mb-6 bg-card-bg/50 backdrop-blur rounded-xl">
                        <div className="text-center">
                            <span className="block font-bold text-xl text-white">{stats.carCount}</span>
                            <span className="text-gray-500 text-[10px] uppercase font-bold tracking-wider">Garage</span>
                        </div>
                        <div className="text-center">
                            <span className="block font-bold text-xl text-white">{stats.followers}</span>
                            <span className="text-gray-500 text-[10px] uppercase font-bold tracking-wider">Followers</span>
                        </div>
                        <div className="text-center">
                            <span className="block font-bold text-xl text-white">{stats.following}</span>
                            <span className="text-gray-500 text-[10px] uppercase font-bold tracking-wider">Following</span>
                        </div>
                    </div>
                </div>

                {/* Collection Preview */}
                {/* Collection Preview */}
                <div>
                    <h2 className="font-bold text-lg mb-3 px-2">Garage</h2>
                    <div className="grid grid-cols-3 md:grid-cols-4 gap-3">
                        {stats.recentCars.map(car => (
                            <div key={car.id} className="aspect-square bg-gray-800 rounded-xl overflow-hidden shadow-md hover:scale-105 transition duration-300">
                                {car.photo_url ? (
                                    <img src={car.photo_url} className="w-full h-full object-cover" />
                                ) : null}
                            </div>
                        ))}
                        {stats.recentCars.length === 0 && (
                            <div className="col-span-3 text-center py-10 text-gray-600 text-sm">
                                No cars in garage yet.
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UserProfile;

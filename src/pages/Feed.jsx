import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { useNavigate, Link } from 'react-router-dom';
import { Heart, MessageCircle, Send } from 'lucide-react';

const Feed = () => {
    const navigate = useNavigate();
    const [posts, setPosts] = useState([]);
    const [user, setUser] = useState(null);
    const [newPost, setNewPost] = useState('');
    const [imagePreview, setImagePreview] = useState(null);
    const [selectedFile, setSelectedFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [activePostId, setActivePostId] = useState(null);
    const [comments, setComments] = useState([]);
    const [loadingComments, setLoadingComments] = useState(false);

    // ... (rest of existing code)

    const handleFileSelect = (e) => {
        const file = e.target.files[0];
        if (file) {
            setSelectedFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const removeImage = () => {
        setImagePreview(null);
        setSelectedFile(null);
    };

    const handleCreatePost = async (e) => {
        e.preventDefault();
        if (!newPost.trim() && !selectedFile) return;
        setLoading(true);

        const formData = new FormData();
        formData.append('user_id', user.id);
        formData.append('content', newPost);

        if (selectedFile) {
            formData.append('image', selectedFile);
        }

        try {
            const res = await fetch('http://localhost/wheelhunter/api/create_post.php', {
                method: 'POST',
                body: formData
            });

            if (res.ok) {
                setNewPost('');
                removeImage();
                fetchFeed(user.id);
            } else {
                alert("Failed to create post");
            }
        } catch (err) {
            alert("Error creating post");
        } finally {
            setLoading(false);
        }
    };

    // ... (rest of rendering code)

    const toggleComments = async (postId) => {
        if (activePostId === postId) {
            setActivePostId(null);
            return;
        }
        setActivePostId(postId);
        fetchComments(postId);
    };

    const fetchComments = async (postId) => {
        setLoadingComments(true);
        try {
            const res = await fetch(`http://localhost/wheelhunter/api/get_comments.php?post_id=${postId}`);
            const data = await res.json();
            setComments(data);
        } catch (err) {
            console.error("Failed to fetch comments");
        } finally {
            setLoadingComments(false);
        }
    };

    const handlePostComment = async (e, postId) => {
        e.preventDefault();
        const input = e.target.comment;
        const content = input.value.trim();
        if (!content) return;

        try {
            const res = await fetch('http://localhost/wheelhunter/api/add_comment.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ user_id: user.id, post_id: postId, content })
            });
            if (res.ok) {
                input.value = '';
                fetchComments(postId);
            }
        } catch (err) {
            alert("Failed to post comment");
        }
    };

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (!storedUser) {
            navigate('/login');
            return;
        }
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        fetchFeed(parsedUser.id);
    }, [navigate]);

    const fetchFeed = async (userId) => {
        try {
            const res = await fetch(`http://localhost/wheelhunter/api/get_feed.php?user_id=${userId}`);
            const data = await res.json();
            if (Array.isArray(data)) {
                setPosts(data);
            }
        } catch (err) {
            console.error("Failed to fetch feed");
        }
    };


    const handleLike = async (postId) => {
        // Optimistic update
        setPosts(posts.map(post => {
            if (post.id === postId) {
                return {
                    ...post,
                    is_liked: !post.is_liked,
                    like_count: post.is_liked ? post.like_count - 1 : post.like_count + 1
                };
            }
            return post;
        }));

        try {
            await fetch('http://localhost/wheelhunter/api/toggle_like.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ user_id: user.id, post_id: postId })
            });
        } catch (err) {
            console.error("Like failed");
        }
    };

    return (
        <div className="min-h-screen bg-dark-bg pb-20 md:pl-0">
            {/* Mobile Header */}
            <div className="md:hidden sticky top-0 z-10 bg-black/80 backdrop-blur-md border-b border-gray-900 px-4 py-3 flex justify-between items-center pt-safe-top">
                <h1 className="font-bold text-xl tracking-tight">WheelHunter</h1>
                <Link to="/profile" className="w-8 h-8 rounded-full bg-gray-800 overflow-hidden">
                    {user?.avatar_url && <img src={user.avatar_url} className="w-full h-full object-cover" />}
                </Link>
            </div>

            <div className="max-w-xl mx-auto pt-20 px-4 md:px-0">
                {/* Post Creator */}
                <div className="mb-8 p-4 bg-card-bg rounded-2xl border border-gray-800 shadow-lg">
                    <form onSubmit={handleCreatePost}>
                        <div className="flex gap-3">
                            <div className="w-10 h-10 rounded-full bg-gray-800 flex-shrink-0 overflow-hidden">
                                {user?.avatar_url ? (
                                    <img src={user.avatar_url} className="w-full h-full object-cover" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center font-bold text-gray-500">{user?.username?.[0]}</div>
                                )}
                            </div>
                            <div className="flex-1">
                                <textarea
                                    value={newPost}
                                    onChange={(e) => setNewPost(e.target.value)}
                                    placeholder="What's parked in your mind?"
                                    className="w-full bg-transparent text-white placeholder-gray-500 text-lg border-none focus:ring-0 resize-none h-20 p-0"
                                />

                                {imagePreview && (
                                    <div className="relative mb-3 inline-block">
                                        <img src={imagePreview} className="h-20 w-auto rounded-lg border border-gray-700" alt="Preview" />
                                        <button
                                            type="button"
                                            onClick={removeImage}
                                            className="absolute -top-2 -right-2 bg-gray-900 text-white rounded-full p-1 border border-gray-700 hover:bg-gray-800"
                                        >
                                            ✕
                                        </button>
                                    </div>
                                )}

                                <div className="flex justify-between items-center mt-2 pt-2 border-t border-gray-800">
                                    <label className="text-wheel-orange text-sm font-bold cursor-pointer hover:text-orange-400 transition flex items-center gap-2">
                                        📷 Photo
                                        <input
                                            type="file"
                                            name="image"
                                            className="hidden"
                                            accept="image/*"
                                            onChange={handleFileSelect}
                                        />
                                    </label>
                                    <button
                                        type="submit"
                                        disabled={loading || (!newPost.trim() && !selectedFile)}
                                        className="bg-wheel-orange text-white px-4 py-1.5 rounded-full font-bold text-sm hover:bg-orange-600 disabled:opacity-50 transition shadow-lg shadow-orange-900/20"
                                    >
                                        {loading ? 'Posting...' : 'Post'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </form>
                </div>

                {/* Feed */}
                <div className="space-y-6">
                    {posts.map(post => (
                        <div key={post.id} className="bg-card-bg rounded-2xl border border-gray-800 overflow-hidden shadow-sm hover:shadow-md transition duration-300">
                            <div className="p-4">
                                <div className="flex items-center gap-3 mb-3">
                                    <Link to={`/user/${post.user_id}`} className="w-10 h-10 rounded-full bg-gray-800 flex-shrink-0 overflow-hidden border border-gray-700">
                                        {post.avatar_url ? (
                                            <img src={post.avatar_url} className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center font-bold text-gray-500">{post.username[0]}</div>
                                        )}
                                    </Link>
                                    <div>
                                        <Link to={`/user/${post.user_id}`} className="font-bold text-white hover:underline block leading-tight">
                                            {post.username}
                                        </Link>
                                        <span className="text-gray-500 text-xs">
                                            {new Date(post.created_at).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                        </span>
                                    </div>
                                </div>

                                <p className="text-gray-200 mb-3 whitespace-pre-wrap leading-relaxed decoration-slice">
                                    {post.content}
                                </p>

                                {post.image_url && (
                                    <div className="rounded-xl overflow-hidden mb-3 border border-gray-800">
                                        <img src={post.image_url} alt="Post content" className="w-full h-auto object-cover max-h-[500px]" loading="lazy" />
                                    </div>
                                )}

                                <div className="flex items-center gap-6 text-gray-400 pt-2">
                                    <button
                                        onClick={() => handleLike(post.id)}
                                        className={`flex items-center gap-2 group transition ${post.is_liked ? 'text-red-500' : 'hover:text-red-500'}`}
                                    >
                                        <div className="p-2 rounded-full group-hover:bg-red-500/10 transition">
                                            <Heart size={20} fill={post.is_liked ? "currentColor" : "none"} />
                                        </div>
                                        <span className="text-sm font-medium">{post.like_count || 0}</span>
                                    </button>

                                    <button
                                        onClick={() => toggleComments(post.id)}
                                        className={`flex items-center gap-2 group transition ${activePostId === post.id ? 'text-wheel-blue' : 'hover:text-wheel-blue'}`}
                                    >
                                        <div className="p-2 rounded-full group-hover:bg-blue-500/10 transition">
                                            <MessageCircle size={20} />
                                        </div>
                                        <span className="text-sm font-medium">
                                            {activePostId === post.id ? 'Hide' : 'Comment'}
                                        </span>
                                    </button>
                                </div>

                                {activePostId === post.id && (
                                    <div className="mt-3 pt-3 border-t border-gray-800 animate-in fade-in slide-in-from-top-2">
                                        <div className="space-y-4 mb-4 max-h-60 overflow-y-auto px-1 custom-scrollbar">
                                            {loadingComments ? (
                                                <div className="text-center py-4 text-gray-500 text-xs">Loading comments...</div>
                                            ) : comments.length > 0 ? (
                                                comments.map(comment => (
                                                    <div key={comment.id} className="flex gap-3 text-sm group">
                                                        <Link to={`/user/${comment.user_id}`} className="w-6 h-6 rounded-full bg-gray-800 flex-shrink-0 overflow-hidden mt-0.5">
                                                            {comment.avatar_url ? (
                                                                <img src={comment.avatar_url} className="w-full h-full object-cover" />
                                                            ) : (
                                                                <div className="w-full h-full flex items-center justify-center font-bold text-[10px] text-gray-500">{comment.username[0]}</div>
                                                            )}
                                                        </Link>
                                                        <div className="bg-gray-900/50 rounded-xl px-3 py-2 flex-1">
                                                            <Link to={`/user/${comment.user_id}`} className="font-bold text-white text-xs hover:underline mr-2">{comment.username}</Link>
                                                            <span className="text-gray-300">{comment.content}</span>
                                                        </div>
                                                    </div>
                                                ))
                                            ) : (
                                                <div className="text-center py-2 text-gray-600 text-xs italic">Be the first to comment.</div>
                                            )}
                                        </div>
                                        <form onSubmit={(e) => handlePostComment(e, post.id)} className="flex gap-2 items-center">
                                            <input
                                                type="text"
                                                name="comment"
                                                placeholder="Write a comment..."
                                                className="flex-1 bg-gray-900 border border-gray-800 rounded-full px-4 py-2 text-sm text-white focus:border-wheel-orange outline-none transition"
                                                autoComplete="off"
                                            />
                                            <button type="submit" className="p-2 bg-wheel-blue text-white rounded-full hover:bg-blue-600 transition shadow-lg shadow-blue-900/20">
                                                <Send size={16} />
                                            </button>
                                        </form>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}

                    {posts.length === 0 && !loading && (
                        <div className="text-center py-20">
                            <div className="text-gray-600 text-lg mb-2">It's quiet here.</div>
                            <div className="text-gray-700 text-sm">Follow more people to fill your feed!</div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Feed;

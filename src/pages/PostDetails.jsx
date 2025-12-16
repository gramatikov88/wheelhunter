import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Heart, MessageCircle, ArrowLeft, Send } from 'lucide-react';
import Navbar from '../components/Navbar';

const PostDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [post, setPost] = useState(null);
    const [comments, setComments] = useState([]);
    const [currentUser, setCurrentUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            const u = JSON.parse(storedUser);
            setCurrentUser(u);
            fetchPost(u.id);
            fetchComments();
        } else {
            navigate('/login');
        }
    }, [id]);

    const fetchPost = async (userId) => {
        try {
            const res = await fetch(`http://localhost/wheelhunter/api/get_post.php?id=${id}&user_id=${userId}`);
            if (!res.ok) throw new Error("Post not found");
            const data = await res.json();
            setPost(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const fetchComments = async () => {
        try {
            const res = await fetch(`http://localhost/wheelhunter/api/get_comments.php?post_id=${id}`);
            const data = await res.json();
            setComments(data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleLike = async () => {
        // Optimistic
        setPost(prev => ({
            ...prev,
            is_liked: !prev.is_liked,
            like_count: prev.is_liked ? prev.like_count - 1 : prev.like_count + 1
        }));

        try {
            await fetch('http://localhost/wheelhunter/api/toggle_like.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ user_id: currentUser.id, post_id: post.id })
            });
        } catch (err) {
            // Revert on error if strict
        }
    };

    const handleComment = async (e) => {
        e.preventDefault();
        const content = e.target.content.value.trim();
        if (!content) return;

        try {
            const res = await fetch('http://localhost/wheelhunter/api/add_comment.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ user_id: currentUser.id, post_id: post.id, content })
            });
            if (res.ok) {
                e.target.reset();
                fetchComments();
            }
        } catch (err) {
            alert("Comment failed");
        }
    };

    if (loading) return <div className="min-h-screen bg-dark-bg text-white flex items-center justify-center">Loading...</div>;
    if (!post) return <div className="min-h-screen bg-dark-bg text-white flex items-center justify-center">Post not found</div>;

    return (
        <div className="min-h-screen bg-dark-bg pb-20">
            <div className="sticky top-0 z-30 bg-card-bg/80 backdrop-blur-md border-b border-gray-900 px-4 py-3 flex items-center gap-4 pt-safe-top">
                <button onClick={() => navigate(-1)} className="p-2 -ml-2 text-gray-400 hover:text-white">
                    <ArrowLeft size={24} />
                </button>
                <h1 className="font-bold text-white text-lg">Post</h1>
            </div>

            <div className="max-w-xl mx-auto">
                {/* Post Content */}
                <div className="p-4 border-b border-gray-900 bg-card-bg">
                    <div className="flex gap-3 mb-3">
                        <Link to={`/user/${post.user_id}`} className="w-12 h-12 rounded-full bg-gray-800 flex-shrink-0 overflow-hidden">
                            {post.avatar_url ? (
                                <img src={post.avatar_url} className="w-full h-full object-cover" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-gray-500 font-bold">{post.username[0]}</div>
                            )}
                        </Link>
                        <div>
                            <Link to={`/user/${post.user_id}`} className="font-bold text-white block hover:underline">{post.username}</Link>
                            <span className="text-gray-500 text-sm">{new Date(post.created_at).toLocaleString()}</span>
                        </div>
                    </div>

                    <p className="text-gray-200 text-lg mb-4 whitespace-pre-wrap">{post.content}</p>

                    {post.image_url && (
                        <div className="rounded-xl overflow-hidden mb-4 border border-gray-800">
                            <img src={post.image_url} className="w-full object-cover" />
                        </div>
                    )}

                    <div className="flex gap-6 py-2 border-t border-gray-800/50">
                        <button
                            onClick={handleLike}
                            className={`flex items-center gap-2 transition ${post.is_liked ? 'text-red-500' : 'text-gray-500 hover:text-white'}`}
                        >
                            <Heart size={24} fill={post.is_liked ? "currentColor" : "none"} />
                            <span className="font-bold">{post.like_count}</span>
                        </button>
                        <div className="flex items-center gap-2 text-gray-500">
                            <MessageCircle size={24} />
                            <span className="font-bold">{comments.length}</span>
                        </div>
                    </div>
                </div>

                {/* Comments Section */}
                <div className="bg-card-bg">
                    {comments.map(c => (
                        <div key={c.id} className="p-4 border-b border-gray-800 flex gap-3">
                            <Link to={`/user/${c.user_id}`} className="w-8 h-8 rounded-full bg-gray-800 flex-shrink-0 overflow-hidden">
                                {c.avatar_url ? (
                                    <img src={c.avatar_url} className="w-full h-full object-cover" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-xs font-bold text-gray-500">{c.username[0]}</div>
                                )}
                            </Link>
                            <div className="flex-1">
                                <div className="flex justify-between items-baseline mb-1">
                                    <Link to={`/user/${c.user_id}`} className="font-bold text-white text-sm hover:underline">{c.username}</Link>
                                    <span className="text-gray-600 text-xs">{new Date(c.created_at).toLocaleDateString()}</span>
                                </div>
                                <p className="text-gray-300 text-sm">{c.content}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Comment Input Bar */}
            <div className="fixed bottom-0 left-0 w-full bg-card-bg border-t border-gray-800 p-3 pb-safe-bottom z-40 md:pl-20">
                <form onSubmit={handleComment} className="max-w-xl mx-auto flex gap-3">
                    <input
                        name="content"
                        type="text"
                        placeholder="Post your reply..."
                        className="flex-1 bg-gray-900 border border-gray-800 rounded-full px-4 text-white focus:outline-none focus:border-wheel-orange"
                        autoComplete="off"
                    />
                    <button type="submit" className="p-3 bg-wheel-blue text-white rounded-full hover:bg-blue-600 transition">
                        <Send size={18} />
                    </button>
                </form>
            </div>
        </div>
    );
};

export default PostDetails;

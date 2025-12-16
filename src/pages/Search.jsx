import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Search as SearchIcon, User } from 'lucide-react';

const Search = () => {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            if (query.length >= 2) {
                performSearch();
            } else {
                setResults([]);
            }
        }, 300); // Debounce

        return () => clearTimeout(timeoutId);
    }, [query]);

    const performSearch = async () => {
        setLoading(true);
        try {
            const res = await fetch(`http://localhost/wheelhunter/api/search.php?q=${query}`);
            const data = await res.json();
            setResults(data);
        } catch (err) {
            console.error("Search failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-dark-bg text-white pb-20">
            {/* Header */}
            <div className="pt-20 px-4 pb-4 border-b border-gray-900 bg-card-bg/50 backdrop-blur sticky top-0 z-30">
                <div className="max-w-md mx-auto relative">
                    <SearchIcon className="absolute left-3 top-3 text-gray-500" size={20} />
                    <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search users..."
                        className="w-full bg-gray-900 border border-gray-800 rounded-full py-2.5 pl-10 pr-4 text-white placeholder-gray-500 focus:border-wheel-orange outline-none"
                        autoFocus
                    />
                </div>
            </div>

            <div className="max-w-md mx-auto px-4 mt-4">
                {loading && <div className="text-center text-gray-500 py-4">Searching...</div>}

                {!loading && results.length > 0 && (
                    <div className="space-y-2">
                        {results.map(user => (
                            <Link key={user.id} to={`/user/${user.id}`} className="flex items-center gap-3 p-3 bg-card-bg border border-gray-800 rounded-xl hover:border-gray-600 transition">
                                <div className="w-12 h-12 rounded-full bg-gray-800 flex items-center justify-center overflow-hidden border border-gray-700">
                                    {user.avatar_url ? (
                                        <img src={user.avatar_url} alt="Av" className="w-full h-full object-cover" />
                                    ) : (
                                        <span className="font-bold text-gray-500">{user.username[0].toUpperCase()}</span>
                                    )}
                                </div>
                                <div>
                                    <h3 className="font-bold">{user.username}</h3>
                                    {user.status_text && <p className="text-xs text-gray-400 line-clamp-1">{user.status_text}</p>}
                                </div>
                            </Link>
                        ))}
                    </div>
                )}

                {!loading && query.length >= 2 && results.length === 0 && (
                    <div className="text-center text-gray-500 py-8">
                        No users found matching "{query}"
                    </div>
                )}

                {!loading && query.length < 2 && (
                    <div className="text-center text-gray-600 py-12 text-sm">
                        Type at least 2 characters to search
                    </div>
                )}
            </div>
        </div>
    );
};

export default Search;

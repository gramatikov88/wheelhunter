import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { useNavigate } from 'react-router-dom';

const Collection = () => {
    const [cars, setCars] = useState([]);
    const [user, setUser] = useState(null);
    const [isAddingString, setIsAddingString] = useState(false); // Using string to toggle modal/view
    const navigate = useNavigate();

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (!storedUser) {
            navigate('/login');
            return;
        }
        setUser(JSON.parse(storedUser));
        fetchCars(JSON.parse(storedUser).id);
    }, [navigate]);

    const fetchCars = async (userId) => {
        try {
            const res = await fetch(`http://localhost/wheelhunter/api/get_cars.php?user_id=${userId}`);
            const data = await res.json();
            if (Array.isArray(data)) {
                setCars(data);
            }
        } catch (err) {
            console.error("Failed to fetch cars", err);
        }
    };

    return (
        <div className="min-h-screen bg-dark-bg pt-20 px-4 pb-10">
            <Navbar />

            <div className="max-w-6xl mx-auto">
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-wheel-orange to-yellow-500 bg-clip-text text-transparent">
                        My Collection
                    </h1>
                    <button
                        onClick={() => navigate('/add-car')}
                        className="bg-wheel-orange text-white px-4 py-2 rounded-lg font-bold shadow-lg hover:bg-orange-600 transition"
                    >
                        + Add Car
                    </button>
                </div>

                {cars.length === 0 ? (
                    <div className="text-center py-20 bg-card-bg rounded-xl border border-gray-800">
                        <p className="text-gray-400 text-xl">Your garage is empty.</p>
                        <button
                            onClick={() => navigate('/add-car')}
                            className="mt-4 text-wheel-blue hover:text-white underline"
                        >
                            Start collecting now
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {cars.map(car => (
                            <div key={car.id} className="bg-card-bg rounded-xl overflow-hidden border border-gray-800 hover:border-wheel-orange transition-all duration-300 group shadow-xl">
                                <div className="h-48 overflow-hidden relative bg-gray-900">
                                    {car.photo_url ? (
                                        <img src={car.photo_url} alt={car.model_name} className="w-full h-full object-cover group-hover:scale-110 transition duration-500" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-gray-600">No Photo</div>
                                    )}
                                    <div className="absolute top-2 right-2">
                                        {car.type === 'Treasure Hunt' && <span className="bg-green-500 text-black text-xs font-bold px-2 py-1 rounded-full shadow">TH</span>}
                                        {car.type === 'Super Treasure Hunt' && <span className="bg-yellow-400 text-black text-xs font-bold px-2 py-1 rounded-full shadow">STH</span>}
                                    </div>
                                </div>
                                <div className="p-4">
                                    <h3 className="text-xl font-bold text-white mb-1">{car.model_name}</h3>
                                    <p className="text-sm text-gray-400 mb-2">{car.series} • {car.year}</p>
                                    {car.notes && <p className="text-xs text-gray-500 italic truncate">{car.notes}</p>}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Collection;

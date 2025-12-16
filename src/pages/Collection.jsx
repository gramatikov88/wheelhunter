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

    const [editCar, setEditCar] = useState(null);

    const handleUpdate = async (e) => {
        e.preventDefault();

        const formData = new FormData();
        formData.append('car_id', editCar.id);
        formData.append('user_id', user.id);
        formData.append('model_name', editCar.model_name);
        formData.append('series', editCar.series);
        formData.append('year', editCar.year);
        formData.append('type', editCar.type);
        formData.append('notes', editCar.notes || '');

        if (editCar.photoFile) {
            formData.append('photo', editCar.photoFile);
        }

        try {
            const res = await fetch('http://localhost/wheelhunter/api/update_car.php', {
                method: 'POST',
                body: formData
            });

            const data = await res.json();

            if (res.ok && data.success) {
                setEditCar(null);
                fetchCars(user.id);
            } else {
                alert(data.error || "Failed to update car");
            }
        } catch (err) {
            alert("Error updating car");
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
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {cars.map(car => (
                            <div key={car.id} className="relative group perspective-1000">
                                {/* Blister Card Effect */}
                                <div className="bg-gradient-to-br from-blue-900 to-indigo-900 rounded-[20px] p-1 shadow-2xl transform transition-transform duration-300 hover:scale-[1.02] hover:rotate-1">
                                    <div className="bg-card-bg rounded-[18px] h-[400px] flex flex-col relative overflow-hidden border-2 border-white/10">

                                        {/* Card Header (Logo & Series) */}
                                        <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-b from-blue-600 to-blue-800 z-0 flex items-start justify-between p-4 skew-y-[-3deg] origin-top-left transform -translate-y-4 scale-110">
                                        </div>
                                        <div className="relative z-10 px-4 pt-3 flex justify-between items-start">
                                            <span className="font-black italic text-2xl text-white drop-shadow-md tracking-tighter">WHEEL<span className="text-wheel-orange">HUNTER</span></span>
                                            <span className="text-xs font-bold bg-white/20 px-2 py-0.5 rounded text-white backdrop-blur-sm">{car.year}</span>
                                        </div>

                                        {/* Blister Bubble (Image Container) */}
                                        <div className="relative z-10 mt-2 mx-4 h-48 bg-transparent rounded-xl border border-white/20 shadow-inner flex items-center justify-center overflow-hidden">
                                            <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent pointer-events-none z-20"></div>
                                            {car.photo_url ? (
                                                <img
                                                    src={car.photo_url}
                                                    alt={car.model_name}
                                                    className="w-full h-full object-contain p-2 drop-shadow-2xl filter contrast-125"
                                                />
                                            ) : (
                                                <div className="text-gray-600 font-bold text-sm">No Car</div>
                                            )}
                                        </div>

                                        {/* Card Details */}
                                        <div className="flex-1 p-4 flex flex-col justify-end relative z-10">
                                            <div className="flex justify-between items-end">
                                                <div>
                                                    <h3 className="text-2xl font-black text-white italic tracking-tight uppercase leading-none mb-1 shadow-black drop-shadow-lg">{car.model_name}</h3>
                                                    <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">{car.series}</p>
                                                </div>
                                                <div className="flex flex-col gap-1 items-end">
                                                    {car.type === 'Treasure Hunt' && <span className="text-[10px] font-bold bg-green-500 text-black px-1.5 rounded shadow-lg border border-green-400">TH</span>}
                                                    {car.type === 'Super Treasure Hunt' && <span className="text-[10px] font-bold bg-yellow-400 text-black px-1.5 rounded shadow-lg border border-yellow-300">STH</span>}
                                                </div>
                                            </div>

                                            {/* Edit Button (Hidden by default, visible on hover) */}
                                            <button
                                                onClick={(e) => { e.stopPropagation(); setEditCar(car); }}
                                                className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition duration-200 bg-white/20 hover:bg-white/40 text-white rounded-full p-2 backdrop-blur-sm"
                                                title="Edit Car"
                                            >
                                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path></svg>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Edit Modal */}
            {editCar && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-card-bg w-full max-w-md rounded-2xl border border-gray-800 shadow-2xl p-6 animate-in fade-in zoom-in duration-200">
                        <h2 className="text-xl font-bold text-white mb-4">Edit Car</h2>
                        <form onSubmit={handleUpdate} className="space-y-4">
                            {/* Image Preview / Upload */}
                            <div className="flex justify-center mb-4">
                                <label className="relative cursor-pointer group">
                                    <div className="w-32 h-32 bg-gray-900 rounded-xl overflow-hidden border-2 border-dashed border-gray-700 flex items-center justify-center">
                                        {editCar.previewUrl || editCar.photo_url ? (
                                            <img
                                                src={editCar.previewUrl || editCar.photo_url}
                                                className="w-full h-full object-contain"
                                                alt="Preview"
                                            />
                                        ) : (
                                            <span className="text-gray-500 text-xs">No Image</span>
                                        )}
                                    </div>
                                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition rounded-xl">
                                        <span className="text-white text-xs font-bold">Change</span>
                                    </div>
                                    <input
                                        type="file"
                                        className="hidden"
                                        accept="image/*"
                                        onChange={(e) => {
                                            const file = e.target.files[0];
                                            if (file) {
                                                const reader = new FileReader();
                                                reader.onloadend = () => {
                                                    setEditCar({
                                                        ...editCar,
                                                        photoFile: file,
                                                        previewUrl: reader.result
                                                    });
                                                };
                                                reader.readAsDataURL(file);
                                            }
                                        }}
                                    />
                                </label>
                            </div>

                            <div>
                                <label className="block text-gray-400 text-xs font-bold uppercase mb-1">Model Name</label>
                                <input
                                    type="text"
                                    value={editCar.model_name}
                                    onChange={e => setEditCar({ ...editCar, model_name: e.target.value })}
                                    className="w-full bg-gray-900 border border-gray-800 text-white rounded-lg p-2 focus:border-wheel-orange outline-none"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-gray-400 text-xs font-bold uppercase mb-1">Year</label>
                                    <input
                                        type="number"
                                        value={editCar.year}
                                        onChange={e => setEditCar({ ...editCar, year: e.target.value })}
                                        className="w-full bg-gray-900 border border-gray-800 text-white rounded-lg p-2 focus:border-wheel-orange outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-gray-400 text-xs font-bold uppercase mb-1">Series</label>
                                    <input
                                        type="text"
                                        value={editCar.series}
                                        onChange={e => setEditCar({ ...editCar, series: e.target.value })}
                                        className="w-full bg-gray-900 border border-gray-800 text-white rounded-lg p-2 focus:border-wheel-orange outline-none"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-gray-400 text-xs font-bold uppercase mb-1">Type</label>
                                <select
                                    value={editCar.type}
                                    onChange={e => setEditCar({ ...editCar, type: e.target.value })}
                                    className="w-full bg-gray-900 border border-gray-800 text-white rounded-lg p-2 focus:border-wheel-orange outline-none"
                                >
                                    <option value="Mainline">Mainline</option>
                                    <option value="Treasure Hunt">Treasure Hunt</option>
                                    <option value="Super Treasure Hunt">Super Treasure Hunt</option>
                                    <option value="Premium">Premium</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-gray-400 text-xs font-bold uppercase mb-1">Notes</label>
                                <textarea
                                    value={editCar.notes || ''}
                                    onChange={e => setEditCar({ ...editCar, notes: e.target.value })}
                                    className="w-full bg-gray-900 border border-gray-800 text-white rounded-lg p-2 focus:border-wheel-orange outline-none"
                                    rows="3"
                                />
                            </div>
                            <div className="flex gap-3 mt-6">
                                <button
                                    type="button"
                                    onClick={() => setEditCar(null)}
                                    className="flex-1 py-2 bg-gray-800 text-white rounded-lg font-bold hover:bg-gray-700 transition"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 py-2 bg-wheel-orange text-white rounded-lg font-bold hover:bg-orange-600 transition"
                                >
                                    Save Changes
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Collection;

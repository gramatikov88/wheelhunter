import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { useNavigate } from 'react-router-dom';

const AddCar = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        model_name: '',
        series: '',
        year: new Date().getFullYear(),
        type: 'Mainline',
        notes: ''
    });
    const [photo, setPhoto] = useState(null);
    const [preview, setPreview] = useState(null);
    const [showCamera, setShowCamera] = useState(false);
    const [stream, setStream] = useState(null);


    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (!storedUser) {
            navigate('/login');
            return;
        }
        setUser(JSON.parse(storedUser));
    }, [navigate]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setPhoto(file);
            setPreview(URL.createObjectURL(file));
        }
    };

    const startCamera = async () => {
        try {
            const mediaStream = await navigator.mediaDevices.getUserMedia({ video: true });
            setStream(mediaStream);
            setShowCamera(true);
        } catch (err) {
            console.error("Error accessing camera:", err);
            alert("Could not access camera (requires HTTPS or localhost)");
        }
    };

    const stopCamera = () => {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
            setStream(null);
        }
        setShowCamera(false);
    };

    const capturePhoto = () => {
        const video = document.getElementById('camera-stream');
        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        canvas.getContext('2d').drawImage(video, 0, 0);

        canvas.toBlob(blob => {
            const file = new File([blob], "camera-capture.jpg", { type: "image/jpeg" });
            setPhoto(file);
            setPreview(URL.createObjectURL(file));
            stopCamera();
        }, 'image/jpeg');
    };


    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        const data = new FormData();
        data.append('user_id', user.id);
        data.append('model_name', formData.model_name);
        data.append('series', formData.series);
        data.append('year', formData.year);
        data.append('type', formData.type);
        data.append('notes', formData.notes);
        if (photo) {
            data.append('photo', photo);
        }

        try {
            const response = await fetch('http://localhost/wheelhunter/api/add_car.php', {
                method: 'POST',
                body: data
            });

            if (response.ok) {
                navigate('/collection');
            } else {
                alert('Failed to add car');
            }
        } catch (err) {
            console.error(err);
            alert('Error adding car');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-dark-bg pt-20 px-4 pb-10 flex justify-center">
            <Navbar />

            <div className="w-full max-w-2xl bg-card-bg rounded-xl border border-gray-800 p-8 shadow-2xl">
                <h1 className="text-3xl font-bold text-white mb-6">Add to Collection</h1>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Basic Info */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-gray-400 mb-2 text-sm">Model Name</label>
                            <input
                                type="text"
                                name="model_name"
                                value={formData.model_name}
                                onChange={handleChange}
                                placeholder="e.g. '67 Camaro"
                                className="w-full bg-gray-900 border border-gray-700 rounded-lg p-3 text-white focus:border-wheel-orange outline-none"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-gray-400 mb-2 text-sm">Series</label>
                            <input
                                type="text"
                                name="series"
                                value={formData.series}
                                onChange={handleChange}
                                placeholder="e.g. HW Dream Garage"
                                className="w-full bg-gray-900 border border-gray-700 rounded-lg p-3 text-white focus:border-wheel-orange outline-none"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-gray-400 mb-2 text-sm">Year</label>
                            <input
                                type="number"
                                name="year"
                                value={formData.year}
                                onChange={handleChange}
                                className="w-full bg-gray-900 border border-gray-700 rounded-lg p-3 text-white focus:border-wheel-orange outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-gray-400 mb-2 text-sm">Type</label>
                            <select
                                name="type"
                                value={formData.type}
                                onChange={handleChange}
                                className="w-full bg-gray-900 border border-gray-700 rounded-lg p-3 text-white focus:border-wheel-orange outline-none"
                            >
                                <option value="Mainline">Mainline</option>
                                <option value="Treasure Hunt">Treasure Hunt</option>
                                <option value="Super Treasure Hunt">Super Treasure Hunt</option>
                            </select>
                        </div>
                    </div>

                    {/* Photo Upload */}
                    <div>
                        <label className="block text-gray-400 mb-2 text-sm">Photo</label>

                        {showCamera ? (
                            <div className="relative rounded-lg overflow-hidden border border-gray-700 bg-black">
                                <video
                                    id="camera-stream"
                                    autoPlay
                                    playsInline
                                    ref={video => {
                                        if (video && stream) video.srcObject = stream;
                                    }}
                                    className="w-full"
                                />
                                <div className="absolute bottom-4 left-0 w-full flex justify-center gap-4">
                                    <button
                                        type="button"
                                        onClick={capturePhoto}
                                        className="bg-white text-black px-6 py-2 rounded-full font-bold shadow-lg hover:bg-gray-200"
                                    >
                                        Capture
                                    </button>
                                    <button
                                        type="button"
                                        onClick={stopCamera}
                                        className="bg-red-600 text-white px-6 py-2 rounded-full font-bold shadow-lg hover:bg-red-700"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                <div className="border-2 border-dashed border-gray-700 rounded-lg p-6 text-center hover:border-wheel-orange transition-colors relative">
                                    {preview ? (
                                        <div className="relative">
                                            <img src={preview} alt="Preview" className="max-h-64 mx-auto rounded shadow-lg" />
                                            <button
                                                type="button"
                                                onClick={() => { setPhoto(null); setPreview(null); }}
                                                className="absolute top-2 right-2 bg-red-600 text-white p-1 rounded-full text-xs"
                                            >
                                                ✕
                                            </button>
                                        </div>
                                    ) : (
                                        <div
                                            className="cursor-pointer"
                                            onClick={() => document.getElementById('file-upload').click()}
                                        >
                                            <div className="text-gray-500 mb-2">
                                                <p>Click to upload photo</p>
                                                <span className="text-xs">(JPG, PNG)</span>
                                            </div>
                                        </div>
                                    )}
                                    <input
                                        id="file-upload"
                                        type="file"
                                        accept="image/*"
                                        onChange={handleFileChange}
                                        className="hidden"
                                    />
                                </div>

                                <div className="text-center">
                                    <span className="text-gray-500 text-sm">OR</span>
                                </div>

                                <button
                                    type="button"
                                    onClick={startCamera}
                                    className="w-full py-2 bg-gray-800 text-wheel-orange border border-wheel-orange/50 rounded-lg hover:bg-gray-700 transition flex items-center justify-center gap-2"
                                >
                                    📷 Take Photo
                                </button>
                            </div>
                        )}
                    </div>


                    <div>
                        <label className="block text-gray-400 mb-2 text-sm">Notes</label>
                        <textarea
                            name="notes"
                            value={formData.notes}
                            onChange={handleChange}
                            rows="3"
                            className="w-full bg-gray-900 border border-gray-700 rounded-lg p-3 text-white focus:border-wheel-orange outline-none"
                        ></textarea>
                    </div>

                    <div className="flex gap-4">
                        <button
                            type="button"
                            onClick={() => navigate('/collection')}
                            className="flex-1 py-3 bg-gray-800 text-white rounded-lg font-bold hover:bg-gray-700 transition"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex-1 py-3 bg-wheel-orange text-white rounded-lg font-bold hover:bg-orange-600 transition shadow-lg shadow-orange-900/20 disabled:opacity-50"
                        >
                            {loading ? 'Adding...' : 'Add Car'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddCar;

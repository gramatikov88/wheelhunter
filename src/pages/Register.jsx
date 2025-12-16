import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const Register = () => {
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: ''
    });
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        try {
            const response = await fetch('http://localhost/wheelhunter/api/register.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });

            const data = await response.json();

            if (response.ok) {
                navigate('/login');
            } else {
                setError(data.error || 'Registration failed');
            }
        } catch (err) {
            setError('Network error. Please try again.');
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-dark-bg">
            <div className="w-full max-w-md p-8 space-y-6 bg-card-bg rounded-xl shadow-2xl border border-gray-800">
                <h2 className="text-3xl font-bold text-center text-white">Join the Hunt</h2>
                {error && <p className="text-red-500 text-center">{error}</p>}
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-400">Username</label>
                        <input
                            type="text"
                            name="username"
                            value={formData.username}
                            onChange={handleChange}
                            className="w-full px-4 py-2 mt-1 bg-gray-900 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-wheel-orange transition"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-400">Email</label>
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            className="w-full px-4 py-2 mt-1 bg-gray-900 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-wheel-orange transition"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-400">Password</label>
                        <input
                            type="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            className="w-full px-4 py-2 mt-1 bg-gray-900 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-wheel-orange transition"
                            required
                        />
                    </div>
                    <button
                        type="submit"
                        className="w-full py-3 font-semibold text-white bg-wheel-orange rounded-lg hover:bg-orange-600 transition shadow-lg shadow-orange-900/20"
                    >
                        Create Account
                    </button>
                </form>
                <div className="text-center text-gray-500">
                    Already have an account? <Link to="/login" className="text-wheel-orange hover:underline">Log in</Link>
                </div>
            </div>
        </div>
    );
};

export default Register;

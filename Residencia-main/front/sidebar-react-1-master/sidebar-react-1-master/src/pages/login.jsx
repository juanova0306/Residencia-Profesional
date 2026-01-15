import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaUser, FaLock, FaEye, FaEyeSlash, FaSignInAlt, FaWifi } from 'react-icons/fa';
import { IoMdAlert } from 'react-icons/io';
import { MdCheckCircle, MdClose } from 'react-icons/md';
import CoordinacionLogo from '../assets/coordinacionLogo.jpg';

const LoginPage = () => {
    const [formData, setFormData] = useState({
        numero_de_control: '',
        password: ''
    });
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [showSuccessAlert, setShowSuccessAlert] = useState(false);
    const [networkError, setNetworkError] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        document.body.style.background = 'linear-gradient(to bottom, #002e6d 0%, #06539f 100%)';
        document.body.style.backgroundAttachment = 'fixed';
        document.body.style.backgroundSize = 'cover';
        return () => {
            document.body.style.background = '';
            document.body.style.backgroundAttachment = '';
            document.body.style.backgroundSize = '';
        };
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value,
        });
    };

    const togglePasswordVisibility = () => {
        setShowPassword(!showPassword);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setNetworkError(false);

        try {
            const response = await fetch('https://prueba22.pythonanywhere.com/api/login/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData),
            });

            if (!response.ok) {
                throw new Error('Credenciales incorrectas. Inténtalo de nuevo.');
            }

            const data = await response.json();
            setShowSuccessAlert(true);

            setTimeout(() => {
                localStorage.setItem('token', data.token);
                navigate('/home');
            }, 1500);

        } catch (err) {
            if (err.message.includes('Failed to fetch')) {
                setNetworkError(true);
                setError('Error de conexión. Verifica tu conexión a internet.');
            } else {
                setError(err.message);
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center px-4 py-12 sm:px-6 lg:px-8 relative overflow-hidden">
            {/* Onda blanca decorativa en la parte inferior */}
            <svg
                className="absolute bottom-0 left-0 w-full z-0"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 1440 320"
                preserveAspectRatio="none"
            >
                <path
                    fill="#fff"
                    fillOpacity="1"
                    d="M0,192L48,197.3C96,203,192,213,288,229.3C384,245,480,267,576,250.7C672,235,768,181,864,181.3C960,181,1056,235,1152,234.7C1248,235,1344,181,1392,154.7L1440,128L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"
                ></path>
            </svg>

            <div className="w-full max-w-md z-10">
                {/* Alertas */}
                {error && (
                    <div className={`mb-6 p-4 rounded-xl flex items-start shadow-lg ${networkError ? 'bg-amber-50 border border-amber-200' : 'bg-red-50 border border-red-200'}`}>
                        <div className="flex-shrink-0 pt-0.5">
                            {networkError ? (
                                <FaWifi className={`h-5 w-5 ${networkError ? 'text-amber-500' : 'text-red-500'}`} />
                            ) : (
                                <IoMdAlert className="h-5 w-5 text-red-500" />
                            )}
                        </div>
                        <div className="ml-3 flex-1">
                            <p className={`text-sm ${networkError ? 'text-amber-800' : 'text-red-800'}`}>
                                {error}
                            </p>
                        </div>
                        <button
                            onClick={() => {
                                setError('');
                                setNetworkError(false);
                            }}
                            className="text-gray-400 hover:text-gray-500 ml-2"
                        >
                            <MdClose className="h-5 w-5" />
                        </button>
                    </div>
                )}

                {showSuccessAlert && (
                    <div className="mb-6 p-4 rounded-xl flex items-start shadow-lg bg-emerald-50 border border-emerald-200">
                        <MdCheckCircle className="h-5 w-5 text-emerald-500 flex-shrink-0" />
                        <div className="ml-3 flex-1">
                            <p className="text-sm text-emerald-800">
                                ¡Inicio de sesión exitoso! Redirigiendo...
                            </p>
                        </div>
                        <button
                            onClick={() => setShowSuccessAlert(false)}
                            className="text-gray-400 hover:text-gray-500 ml-2"
                        >
                            <MdClose className="h-5 w-5" />
                        </button>
                    </div>
                )}

                {/* Tarjeta de Login */}
                <div className="bg-white p-8 rounded-2xl shadow-2xl border border-gray-200">
                    <div className="flex flex-col items-center">
                        <img
                            src={CoordinacionLogo}
                            alt="Coordinación de Lenguas Extranjeras"
                            className="h-20 w-auto mb-6"
                        />
                        <h2 className="text-2xl font-bold text-gray-800 text-center">
                            Iniciar sesión
                        </h2>
                        <p className="mt-2 text-sm text-gray-500 text-center">
                            Accede a tu cuenta para continuar
                        </p>
                    </div>

                    <form className="mt-6 space-y-6" onSubmit={handleSubmit}>
                        <div>
                            <label htmlFor="numero_de_control" className="block text-sm font-medium text-gray-700 mb-1.5">
                                Usuario
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <FaUser className="h-5 w-5 text-gray-400" />
                                </div>
                                <input
                                    id="numero_de_control"
                                    name="numero_de_control"
                                    type="text"
                                    required
                                    className="block w-full pl-10 pr-3 py-3 bg-gray-100 border border-gray-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                    placeholder="Ingresa tu usuario"
                                    value={formData.numero_de_control}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        <div>
                            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1.5">
                                Contraseña
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <FaLock className="h-5 w-5 text-gray-400" />
                                </div>
                                <input
                                    id="password"
                                    name="password"
                                    type={showPassword ? "text" : "password"}
                                    required
                                    className="block w-full pl-10 pr-10 py-3 bg-gray-100 border border-gray-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                    placeholder="Ingresa tu contraseña"
                                    value={formData.password}
                                    onChange={handleChange}
                                />
                                <button
                                    type="button"
                                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                                    onClick={togglePasswordVisibility}
                                >
                                    {showPassword ? (
                                        <FaEyeSlash className="h-5 w-5 text-gray-500 hover:text-gray-700" />
                                    ) : (
                                        <FaEye className="h-5 w-5 text-gray-500 hover:text-gray-700" />
                                    )}
                                </button>
                            </div>
                        </div>

                        <div>
                            <button
                                type="submit"
                                disabled={loading}
                                className={`w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all ${loading ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'}`}
                            >
                                {loading ? (
                                    <>
                                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        Procesando...
                                    </>
                                ) : (
                                    <>
                                        <FaSignInAlt className="-ml-1 mr-2 h-5 w-5" />
                                        Iniciar sesión
                                    </>
                                )}
                            </button>
                        </div>
                    </form>

                    <div className="mt-6 text-center text-xs text-gray-500">
                        <span>
                            © {new Date().getFullYear()} Coordinación de Lenguas Extranjeras
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;
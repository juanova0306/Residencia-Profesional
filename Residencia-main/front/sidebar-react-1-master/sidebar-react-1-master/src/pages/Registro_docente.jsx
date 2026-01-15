import React, {useEffect, useState} from 'react';
import { useNavigate } from 'react-router-dom';
import coordinacionLogo from '../assets/coordinacionLogo.jpg';
import { FaUser, FaSave, FaUndo, FaCheckCircle, FaTimesCircle, FaTimes } from 'react-icons/fa';

function Docente() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        nombre_docente: '',
        apellido_docente: '',
    });
    const [error, setError] = useState('');
    const [showSuccessAlert, setShowSuccessAlert] = useState(false);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        document.body.classList.add('bg-gray-50');
        return () => {
            document.body.classList.remove('bg-gray-50');
        };
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setShowSuccessAlert(false);

        if (!formData.nombre_docente.trim() || !formData.apellido_docente.trim()) {
            setError('Por favor, completa todos los campos');
            setLoading(false);
            return;
        }

        try {
            const response = await fetch('https://prueba22.pythonanywhere.com/api/docentes/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData)
            });

            if (response.ok) {
                setShowSuccessAlert(true);
                setFormData({ nombre_docente: '', apellido_docente: '' });
                setTimeout(() => setShowSuccessAlert(false), 3000);
            } else {
                const errorData = await response.json();
                setError(`Error al registrar: ${errorData.detail || 'Error desconocido'}`);
            }
        } catch (error) {
            setError('Error de red. Inténtalo de nuevo más tarde.');
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleBack = () => {
        navigate('/home');
    };

    return (
        <>
            <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
                <div className="bg-white p-10 rounded-2xl shadow-lg w-full max-w-md border border-gray-200" style={{ minHeight: '550px' }}>
                    <div className="flex flex-col items-center mb-10">
                        <img
                            src={coordinacionLogo}
                            alt="Logo de Coordinación"
                            className="h-28 w-auto object-contain mb-6 rounded-lg"
                        />
                        <h1 className="text-3xl font-bold" style={{ color: '#002e6d' }}>Registrar Docente</h1>
                    </div>

                    {error && (
                        <div className="mb-8 bg-red-50 border-l-4 border-red-500 p-4 rounded-lg flex items-start">
                            <FaTimesCircle className="text-red-500 mt-0.5 mr-3 flex-shrink-0" />
                            <div className="flex-1">
                                <p className="text-sm font-medium text-red-800">{error}</p>
                            </div>
                            <button
                                onClick={() => setError('')}
                                className="text-red-500 hover:text-red-700 ml-2"
                                aria-label="Cerrar alerta"
                            >
                                <FaTimes />
                            </button>
                        </div>
                    )}

                    {showSuccessAlert && (
                        <div className="mb-8 bg-green-50 border-l-4 border-green-500 p-4 rounded-lg flex items-start">
                            <FaCheckCircle className="text-green-500 mt-0.5 mr-3 flex-shrink-0" />
                            <div className="flex-1">
                                <p className="text-sm font-medium text-green-800">¡Docente registrado con éxito!</p>
                            </div>
                            <button
                                onClick={() => setShowSuccessAlert(false)}
                                className="text-green-500 hover:text-green-700 ml-2"
                                aria-label="Cerrar alerta"
                            >
                                <FaTimes />
                            </button>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-8">
                        <div className="space-y-3">
                            <label className="block text-sm font-medium text-gray-700 flex items-center">
                                <FaUser className="mr-2" />
                                Nombre:
                            </label>
                            <input
                                type="text"
                                name="nombre_docente"
                                value={formData.nombre_docente}
                                onChange={handleChange}
                                placeholder="Ingresa el nombre del docente"
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                                required
                            />
                        </div>

                        <div className="space-y-3">
                            <label className="block text-sm font-medium text-gray-700 flex items-center">
                                <FaUser className="mr-2" />
                                Apellido:
                            </label>
                            <input
                                type="text"
                                name="apellido_docente"
                                value={formData.apellido_docente}
                                onChange={handleChange}
                                placeholder="Ingresa el apellido del docente"
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                                required
                            />
                        </div>

                        <div className="flex space-x-4 pt-4">
                            <button
                                type="button"
                                onClick={handleBack}
                                className="flex-1 flex items-center justify-center py-3 px-4 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200"
                            >
                                <FaUndo className="mr-2" />
                                Volver
                            </button>
                            <button
                                type="submit"
                                disabled={loading}
                                className={`flex-1 flex items-center justify-center py-3 px-4 border border-transparent rounded-lg text-sm font-medium text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-700 transition-all duration-200 ${loading ? 'opacity-80' : ''}`}
                                style={{ background: 'linear-gradient(135deg, #002e6d, #06539f)' }}
                            >
                                {loading ? (
                                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                ) : (
                                    <FaSave className="mr-2" />
                                )}
                                {loading ? 'Procesando...' : 'Registrar Docente'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </>
    );
}

export default Docente;
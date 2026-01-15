import React, { useState, useEffect } from 'react';
import coordinacionLogo from '../assets/coordinacionLogo.jpg';
import { FaUser, FaIdCard, FaSave, FaTimes, FaUndo, FaCheckCircle, FaTimesCircle, FaChalkboardTeacher } from 'react-icons/fa';

function RegistroAlumno() {
    const [formData, setFormData] = useState({
        curso: '',
        no_control: '',
        nombre: '',
        apellido: '',
    });
    const [cursos, setCursos] = useState([]);
    const [error, setError] = useState('');
    const [showSuccessAlert, setShowSuccessAlert] = useState(false);
    const [loading, setLoading] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        document.body.classList.add('bg-gray-50');
        return () => {
            document.body.classList.remove('bg-gray-50');
        };
    }, []);

    useEffect(() => {
        const fetchCursos = async () => {
            try {
                const response = await fetch('https://prueba22.pythonanywhere.com/api/cursos/');
                if (response.ok) {
                    const data = await response.json();
                    setCursos(data);
                } else {
                    setError('Error al cargar los cursos');
                }
            } catch (error) {
                setError('Error de red al cargar cursos');
            } finally {
                setIsLoading(false);
            }
        };
        fetchCursos();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setShowSuccessAlert(false);

        if (!formData.curso || !formData.no_control || !formData.nombre || !formData.apellido) {
            setError('Por favor, completa todos los campos');
            setLoading(false);
            return;
        }

        try {
            const response = await fetch('https://prueba22.pythonanywhere.com/api/alumnos/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            if (response.ok) {
                setShowSuccessAlert(true);
                setFormData({ curso: '', no_control: '', nombre: '', apellido: '' });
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

    const handleCancel = () => {
        setFormData({ curso: '', no_control: '', nombre: '', apellido: '' });
    };

    return (
        <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
            <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-md border border-gray-200">
                <div className="flex flex-col items-center mb-8">
                    <img
                        src={coordinacionLogo}
                        alt="Logo de Coordinación"
                        className="h-24 w-auto object-contain mb-4 rounded-lg"
                    />
                    <h1 className="text-3xl font-bold" style={{ color: '#002e6d' }}>Registrar Estudiante</h1>
                </div>

                {error && (
                    <div className="mb-6 bg-red-50 border-l-4 border-red-500 p-4 rounded-lg flex items-start">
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
                    <div className="mb-6 bg-green-50 border-l-4 border-green-500 p-4 rounded-lg flex items-start">
                        <FaCheckCircle className="text-green-500 mt-0.5 mr-3 flex-shrink-0" />
                        <div className="flex-1">
                            <p className="text-sm font-medium text-green-800">¡Alumno registrado con éxito!</p>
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

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-3">
                        <label className="block text-sm font-medium text-gray-700 flex items-center">
                            <FaChalkboardTeacher className="mr-2" style={{ color: '#002e6d' }} />
                            Curso:
                        </label>
                        {isLoading ? (
                            <div className="w-full h-10 bg-gray-200 rounded-lg animate-pulse"></div>
                        ) : (
                            <select
                                name="curso"
                                value={formData.curso}
                                onChange={handleChange}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                                required
                            >
                                <option value="">Seleccione un curso</option>
                                {cursos.map((curso) => (
                                    <option key={curso.id} value={curso.id}>
                                        {curso.nivel}-{curso.grupo} ({curso.turno})
                                    </option>
                                ))}
                            </select>
                        )}
                    </div>

                    <div className="space-y-3">
                        <label className="block text-sm font-medium text-gray-700 flex items-center">
                            <FaIdCard className="mr-2" style={{ color: '#002e6d' }} />
                            Número de Control:
                        </label>
                        <input
                            type="text"
                            name="no_control"
                            value={formData.no_control}
                            onChange={handleChange}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                            placeholder="Ingrese el número de control"
                            required
                        />
                    </div>

                    <div className="space-y-3">
                        <label className="block text-sm font-medium text-gray-700 flex items-center">
                            <FaUser className="mr-2" style={{ color: '#002e6d' }} />
                            Nombre:
                        </label>
                        <input
                            type="text"
                            name="nombre"
                            value={formData.nombre}
                            onChange={handleChange}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                            placeholder="Ingrese el nombre del alumno"
                            required
                        />
                    </div>

                    <div className="space-y-3">
                        <label className="block text-sm font-medium text-gray-700 flex items-center">
                            <FaUser className="mr-2" style={{ color: '#002e6d' }} />
                            Apellido:
                        </label>
                        <input
                            type="text"
                            name="apellido"
                            value={formData.apellido}
                            onChange={handleChange}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                            placeholder="Ingrese el apellido del alumno"
                            required
                        />
                    </div>

                    <div className="flex space-x-4 pt-4">
                        <button
                            type="button"
                            onClick={handleCancel}
                            className="flex-1 flex items-center justify-center py-2 px-4 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200"
                        >
                            <FaUndo className="mr-2" style={{ color: '#002e6d' }} />
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className={`flex-1 flex items-center justify-center py-2 px-4 border border-transparent rounded-lg text-sm font-medium text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-700 transition-all duration-200 ${loading ? 'opacity-80' : ''}`}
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
                            {loading ? 'Procesando...' : 'Registrar Alumno'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default RegistroAlumno;
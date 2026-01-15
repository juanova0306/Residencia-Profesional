import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import coordinacionLogo from '../assets/coordinacionLogo.jpg';
import { FaUser, FaSave, FaUndo, FaCheckCircle, FaTimesCircle, FaTimes, FaCalendarAlt, FaChalkboardTeacher, FaClock, FaCalendarDay, FaUsers } from 'react-icons/fa';

function Curso() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        periodo_id: '',
        nivel: '',
        grupo: '',
        turno: '',
        hora_inicio: '',
        hora_fin: '',
        docente_id: '',
    });

    const [periodos, setPeriodos] = useState([]);
    const [docentes, setDocentes] = useState([]);
    const [error, setError] = useState('');
    const [showSuccessAlert, setShowSuccessAlert] = useState(false);
    const [loading, setLoading] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    // Generate time options (00:00 to 23:00)
    const horas = Array.from({length: 24}, (_, i) => {
        const hour = i.toString().padStart(2, '0');
        return `${hour}:00`;
    });

    useEffect(() => {
        document.body.classList.add('bg-gray-50');
        return () => {
            document.body.classList.remove('bg-gray-50');
        };
    }, []);

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch periodos
                const periodosResponse = await fetch('https://prueba22.pythonanywhere.com/api/periodo/');
                if (periodosResponse.ok) {
                    const periodosData = await periodosResponse.json();
                    setPeriodos(periodosData);
                } else {
                    setError('Error al cargar los periodos');
                }

                // Fetch docentes
                const docentesResponse = await fetch('https://prueba22.pythonanywhere.com/api/docentes/');
                if (docentesResponse.ok) {
                    const docentesData = await docentesResponse.json();
                    setDocentes(docentesData);
                } else {
                    setError('Error al cargar los docentes');
                }
            } catch (error) {
                setError('Error de red. Inténtalo de nuevo más tarde.');
                console.error('Error:', error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchData();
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

        // Basic validation
        if (!formData.periodo_id || !formData.nivel || !formData.grupo ||
            !formData.turno || !formData.hora_inicio || !formData.hora_fin || !formData.docente_id) {
            setError('Por favor, completa todos los campos');
            setLoading(false);
            return;
        }

        try {
            const dataToSend = {
                ...formData,
                periodo_id: parseInt(formData.periodo_id),
                docente_id: parseInt(formData.docente_id),
                grupo: parseInt(formData.grupo)
            };

            const response = await fetch('https://prueba22.pythonanywhere.com/api/cursos/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(dataToSend),
            });

            if (response.ok) {
                setShowSuccessAlert(true);
                setFormData({
                    periodo_id: '',
                    nivel: '',
                    grupo: '',
                    turno: '',
                    hora_inicio: '',
                    hora_fin: '',
                    docente_id: '',
                });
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
        <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
            <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-4xl border border-gray-200">
                <div className="flex flex-col items-center mb-8">
                    <img
                        src={coordinacionLogo}
                        alt="Logo de Coordinación"
                        className="h-24 w-auto object-contain mb-4 rounded-lg"
                    />
                    <h1 className="text-3xl font-bold" style={{ color: '#002e6d' }}>Registrar Curso</h1>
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
                            <p className="text-sm font-medium text-green-800">¡Curso registrado con éxito!</p>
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

                <form onSubmit={handleSubmit}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Columna Izquierda */}
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <label className="block text-sm font-medium text-gray-700 flex items-center">
                                    <FaCalendarAlt className="mr-2" style={{ color: '#002e6d' }} />
                                    Período:
                                </label>
                                {isLoading ? (
                                    <div className="w-full h-10 bg-gray-200 rounded-lg animate-pulse"></div>
                                ) : (
                                    <select
                                        name="periodo_id"
                                        value={formData.periodo_id}
                                        onChange={handleChange}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                                        required
                                    >
                                        <option value="">Seleccione un periodo</option>
                                        {periodos.map((periodo) => (
                                            <option key={periodo.id} value={periodo.id}>
                                                {periodo.año} - {periodo.periodo}
                                            </option>
                                        ))}
                                    </select>
                                )}
                            </div>

                            <div className="space-y-2">
                                <label className="block text-sm font-medium text-gray-700 flex items-center">
                                    <FaChalkboardTeacher className="mr-2" style={{ color: '#002e6d' }} />
                                    Nivel:
                                </label>
                                <select
                                    name="nivel"
                                    value={formData.nivel}
                                    onChange={handleChange}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                                    required
                                >
                                    <option value="">Seleccione un nivel</option>
                                    <option value="Basico 1">Basico 1</option>
                                    <option value="Basico 2">Basico 2</option>
                                    <option value="Basico 3">Basico 3</option>
                                    <option value="Basico 4">Basico 4</option>
                                    <option value="Basico 5">Basico 5</option>
                                    <option value="Intermedio 1">Intermedio 1</option>
                                    <option value="Intermedio 2">Intermedio 2</option>
                                    <option value="Intermedio 3">Intermedio 3</option>
                                    <option value="Intermedio 4">Intermedio 4</option>
                                    <option value="Intermedio 5">Intermedio 5</option>
                                    <option value="Super Intensivo A1">Super Intensivo A1</option>
                                    <option value="Super Intensivo B1">Super Intensivo B1</option>
                                    <option value="Super Intensivo B1.1">Super Intensivo B1.1</option>
                                </select>
                            </div>

                            <div className="space-y-2">
                                <label className="block text-sm font-medium text-gray-700 flex items-center">
                                    <FaUsers className="mr-2" style={{ color: '#002e6d' }} />
                                    Grupo:
                                </label>
                                <select
                                    name="grupo"
                                    value={formData.grupo}
                                    onChange={handleChange}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                                    required
                                >
                                    <option value="">Seleccione un grupo</option>
                                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(num => (
                                        <option key={num} value={num}>{num}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* Columna Derecha */}
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <label className="block text-sm font-medium text-gray-700 flex items-center">
                                    <FaCalendarDay className="mr-2" style={{ color: '#002e6d' }} />
                                    Turno:
                                </label>
                                <select
                                    name="turno"
                                    value={formData.turno}
                                    onChange={handleChange}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                                    required
                                >
                                    <option value="">Seleccione un turno</option>
                                    <option value="Lunes a Viernes">Lunes a Viernes</option>
                                    <option value="Sabado y Domingo">Sabado y Domingo</option>
                                </select>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-gray-700 flex items-center">
                                        <FaClock className="mr-2" style={{ color: '#002e6d' }} />
                                        Hora de inicio:
                                    </label>
                                    <select
                                        name="hora_inicio"
                                        value={formData.hora_inicio}
                                        onChange={handleChange}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                                        required
                                    >
                                        <option value="">Seleccione hora</option>
                                        {horas.map((hora) => (
                                            <option key={hora} value={hora}>
                                                {hora}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-gray-700 flex items-center">
                                        <FaClock className="mr-2" style={{ color: '#002e6d' }} />
                                        Hora de finalización:
                                    </label>
                                    <select
                                        name="hora_fin"
                                        value={formData.hora_fin}
                                        onChange={handleChange}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                                        required
                                    >
                                        <option value="">Seleccione hora</option>
                                        {horas.map((hora) => (
                                            <option key={hora} value={hora}>
                                                {hora}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="block text-sm font-medium text-gray-700 flex items-center">
                                    <FaUser className="mr-2" style={{ color: '#002e6d' }} />
                                    Docente:
                                </label>
                                {isLoading ? (
                                    <div className="w-full h-10 bg-gray-200 rounded-lg animate-pulse"></div>
                                ) : (
                                    <select
                                        name="docente_id"
                                        value={formData.docente_id}
                                        onChange={handleChange}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                                        required
                                    >
                                        <option value="">Seleccione un docente</option>
                                        {docentes.map((docente) => (
                                            <option key={docente.id} value={docente.id}>
                                                {docente.nombre_docente} {docente.apellido_docente}
                                            </option>
                                        ))}
                                    </select>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="flex space-x-4 pt-8">
                        <button
                            type="button"
                            onClick={handleBack}
                            className="flex-1 flex items-center justify-center py-2 px-4 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200"
                        >
                            <FaUndo className="mr-2" style={{ color: '#002e6d' }} />
                            Volver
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
                            {loading ? 'Procesando...' : 'Registrar Curso'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default Curso;
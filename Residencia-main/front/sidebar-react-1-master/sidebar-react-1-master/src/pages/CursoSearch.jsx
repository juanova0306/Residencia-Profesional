import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from 'axios';
import coordinacionLogo from '../assets/coordinacionLogo.jpg';
import { FaSearch, FaTimes, FaBook } from 'react-icons/fa';
import { FaExclamationCircle } from 'react-icons/fa';

const Search = () => {
    const [cursos, setCursos] = useState([]);
    const [selectedCurso, setSelectedCurso] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [alert, setAlert] = useState({
        show: false,
        type: '', // 'error', 'network'
        message: '',
        title: ''
    });
    const navigate = useNavigate();

    useEffect(() => {
        const fetchCursos = async () => {
            setIsLoading(true);
            try {
                const response = await axios.get("https://prueba22.pythonanywhere.com/api/cursos/");
                setCursos(response.data);
            } catch (error) {
                console.error("Error al obtener los cursos:", error);
                showAlert('error', 'Error de conexión', 'No se pudo cargar la lista de cursos');
            } finally {
                setIsLoading(false);
            }
        };

        fetchCursos();
    }, []);

    const showAlert = (type, title, message) => {
        setAlert({
            show: true,
            type,
            message,
            title
        });

        setTimeout(() => {
            setAlert(prev => ({ ...prev, show: false }));
        }, 3000);
    };

    const hideAlert = () => {
        setAlert(prev => ({ ...prev, show: false }));
    };

    const handleBuscarCurso = () => {
        if (selectedCurso) {
            navigate(`/registro-calificaciones/${selectedCurso.id}`);
        } else {
            showAlert('error', 'Error', 'Por favor seleccione un curso antes de continuar');
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
            <div className="bg-white p-10 rounded-2xl shadow-lg w-full max-w-md border border-gray-200 relative">
                {/* Overlay de carga moderno */}
                {isLoading && (
                    <div className="absolute inset-0 bg-white bg-opacity-90 rounded-2xl flex flex-col items-center justify-center z-10">
                        <div className="relative w-24 h-24 mb-6">
                            {/* Spinner animado moderno */}
                            <div className="absolute inset-0 border-4 border-t-blue-600 border-r-blue-400 border-b-blue-200 border-l-transparent rounded-full animate-spin"></div>
                            <div className="absolute inset-2 border-4 border-t-transparent border-r-blue-300 border-b-blue-100 border-l-blue-500 rounded-full animate-spin animation-delay-200"></div>
                            <div className="absolute inset-4 border-4 border-t-blue-500 border-r-transparent border-b-blue-300 border-l-blue-100 rounded-full animate-spin animation-delay-400"></div>

                            {/* Logo en el centro del spinner */}
                            <div className="absolute inset-4 flex items-center justify-center">
                                <img
                                    src={coordinacionLogo}
                                    alt="Cargando"
                                    className="h-12 w-auto object-contain animate-pulse"
                                />
                            </div>
                        </div>

                        <h3 className="text-xl font-semibold text-gray-700 mb-2">Cargando cursos</h3>
                        <p className="text-gray-500 text-sm">Por favor espere un momento...</p>

                        {/* Barra de progreso sutil */}
                        <div className="w-3/4 h-1.5 bg-gray-200 rounded-full mt-4 overflow-hidden">
                            <div className="h-full bg-gradient-to-r from-blue-500 to-blue-300 rounded-full animate-progress"></div>
                        </div>
                    </div>
                )}

                {/* Alertas (solo para errores ahora) */}
                {alert.show && (
                    <div className={`mb-6 p-4 rounded-lg border-l-4 flex items-start bg-red-50 border-red-500 text-red-800`}>
                        <div className="mr-3 mt-0.5">
                            <FaExclamationCircle className="text-red-500" />
                        </div>
                        <div className="flex-1">
                            {alert.title && <h4 className="font-medium">{alert.title}</h4>}
                            <p className="text-sm">{alert.message}</p>
                        </div>
                        <button
                            onClick={hideAlert}
                            className="ml-2 text-gray-500 hover:text-gray-700"
                            aria-label="Cerrar alerta"
                        >
                            <FaTimes />
                        </button>
                    </div>
                )}

                {/* Contenido principal */}
                <div className="flex flex-col items-center">
                    {/* Logo */}
                    <div className="mb-6">
                        <img
                            src={coordinacionLogo}
                            alt="Coordinación de Lenguas"
                            className="h-28 w-auto object-contain rounded-lg"
                        />
                    </div>

                    {/* Título */}
                    <h2 className="text-3xl font-bold mb-8" style={{color: '#002e6d'}}>Buscar Curso</h2>

                    {/* Selector de cursos con icono en el label */}
                    <div className="w-full mb-6">
                        <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                            <FaBook className="mr-2 text-gray-500" />
                            Seleccione un curso:
                        </label>
                        <select
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 appearance-none"
                            onChange={(e) => {
                                const cursoSeleccionado = cursos.find(
                                    (curso) => curso.id === parseInt(e.target.value)
                                );
                                setSelectedCurso(cursoSeleccionado);
                            }}
                            disabled={isLoading}
                        >
                            <option value="">Seleccione un curso</option>
                            {Array.isArray(cursos) &&
                                cursos.map((curso) => (
                                    <option key={curso.id} value={curso.id}>
                                        {curso.nivel} - Grupo {curso.grupo} ({curso.turno})
                                    </option>
                                ))}
                        </select>
                    </div>

                    {/* Botón de búsqueda */}
                    <div className="w-full">
                        <button
                            className={`w-full flex items-center justify-center py-3 px-4 rounded-lg text-white font-medium focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-700 transition-all duration-200 hover:opacity-90`}
                            style={{ background: 'linear-gradient(135deg, #002e6d, #06539f)' }}
                            onClick={handleBuscarCurso}
                            disabled={isLoading}
                        >
                            <FaSearch className="mr-2" />
                            Buscar Curso
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Search;
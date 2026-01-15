import { useParams, useNavigate } from "react-router-dom";
import React, { useEffect, useState } from "react";
import axios from "axios";
import coordinacionLogo from '../assets/coordinacionLogo.jpg';
import { FaIdCard, FaUser, FaSignature, FaStar, FaStickyNote, FaUndo, FaSave, FaChevronLeft, FaChevronRight, FaStepBackward, FaStepForward } from "react-icons/fa";

const Calificaciones = () => {
    const { cursoId } = useParams();
    const navigate = useNavigate();
    const [alumnos, setAlumnos] = useState([]);
    const [curso, setCurso] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isSaving, setIsSaving] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(10);

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                setError(null);

                const [cursoResponse, alumnosResponse] = await Promise.all([
                    axios.get(`https://prueba22.pythonanywhere.com/api/cursos/${cursoId}`),
                    axios.get("https://prueba22.pythonanywhere.com/api/alumnos/")
                ]);

                setCurso(cursoResponse.data);

                const alumnosDelCurso = alumnosResponse.data.filter(
                    alumno => alumno.curso === parseInt(cursoId)
                );

                setAlumnos(
                    alumnosDelCurso.map(alumno => ({
                        ...alumno,
                        calificacion: "",
                        observacion: ""
                    }))
                );
            } catch (err) {
                console.error("Error al cargar datos:", err);
                setError("Error al cargar los datos. Por favor, inténtalo nuevamente.");
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [cursoId]);

    // Lógica de paginación mejorada
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentAlumnos = alumnos.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(alumnos.length / itemsPerPage);

    const paginate = (pageNumber) => {
        if (pageNumber < 1) pageNumber = 1;
        if (pageNumber > totalPages) pageNumber = totalPages;
        setCurrentPage(pageNumber);
    };

    const handleInputChange = (index, field, value) => {
        const updatedAlumnos = [...alumnos];
        const globalIndex = indexOfFirstItem + index;
        updatedAlumnos[globalIndex][field] = value;
        setAlumnos(updatedAlumnos);
    };

    const handleGuardarCalificaciones = async () => {
        try {
            setIsSaving(true);

            const invalidAlumno = alumnos.find(alumno => {
                const calificacionNum = Number(alumno.calificacion);
                return (
                    alumno.calificacion === "" ||
                    isNaN(calificacionNum) ||
                    calificacionNum < 70 ||
                    calificacionNum > 100
                );
            });

            if (invalidAlumno) {
                alert(`Por favor ingresa una calificación válida (70-100) para ${invalidAlumno.nombre} ${invalidAlumno.apellido}`);
                return;
            }

            const promises = alumnos.map(alumno => {
                const datosCalificacion = {
                    alumno_id: alumno.id,
                    curso_id: parseInt(cursoId),
                    nota: Number(alumno.calificacion),
                    observacion: alumno.observacion
                };
                return axios.post(
                    "https://prueba22.pythonanywhere.com/api/calificaciones/",
                    datosCalificacion
                );
            });

            await Promise.all(promises);

            alert("¡Calificaciones guardadas exitosamente!");
            navigate(-1);
        } catch (error) {
            console.error("Error del servidor:", error.response?.data);
            alert("Error al guardar: " +
                (error.response?.data?.message || "Por favor verifica la consola para más detalles"));
        } finally {
            setIsSaving(false);
        }
    };

    // Función para generar el rango de páginas a mostrar
    const getPageRange = () => {
        const totalVisiblePages = 5; // Número máximo de páginas visibles
        let start = Math.max(1, currentPage - Math.floor(totalVisiblePages / 2));
        let end = Math.min(totalPages, start + totalVisiblePages - 1);

        if (end - start < totalVisiblePages - 1) {
            start = Math.max(1, end - totalVisiblePages + 1);
        }

        return Array.from({ length: end - start + 1 }, (_, i) => start + i);
    };

    return (
        <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
                <div className="bg-white shadow rounded-lg overflow-hidden">
                    <main className="p-6">
                        {loading ? (
                            <div className="flex flex-col items-center justify-center py-12">
                                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mb-4"></div>
                                <p className="text-gray-600">Cargando datos del curso...</p>
                            </div>
                        ) : error ? (
                            <div className="text-center py-12">
                                <p className="text-red-500 mb-4">{error}</p>
                                <button
                                    onClick={() => window.location.reload()}
                                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                                >
                                    Reintentar
                                </button>
                            </div>
                        ) : (
                            <>
                                {curso && (
                                    <header className="mb-8 text-center">
                                        <div className="flex justify-center mb-4">
                                            <img
                                                src={coordinacionLogo}
                                                alt="Logo de Coordinación"
                                                className="h-28 w-auto object-contain mb-6 rounded-lg"
                                            />
                                        </div>
                                        <h2 className="text-2xl font-bold text-[#002e6d]">Registro de Calificaciones</h2>
                                        <h3 className="text-lg text-gray-600">
                                            {curso.nivel} - Grupo {curso.grupo} ({curso.turno})
                                        </h3>
                                    </header>
                                )}

                                {alumnos.length > 0 ? (
                                    <div className="space-y-6">
                                        <div className="overflow-x-auto">
                                            <table className="min-w-full divide-y divide-gray-200">
                                                <thead className="bg-[#002e6d]">
                                                <tr>
                                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                                                        <div className="flex items-center">
                                                            <FaIdCard className="mr-2" />
                                                            No. Control
                                                        </div>
                                                    </th>
                                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                                                        <div className="flex items-center">
                                                            <FaSignature className="mr-2" />
                                                            Apellidos
                                                        </div>
                                                    </th>
                                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                                                        <div className="flex items-center">
                                                            <FaUser className="mr-2" />
                                                            Nombres
                                                        </div>
                                                    </th>
                                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                                                        <div className="flex items-center">
                                                            <FaStar className="mr-2" />
                                                            Calificación (70-100)
                                                        </div>
                                                    </th>
                                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                                                        <div className="flex items-center">
                                                            <FaStickyNote className="mr-2" />
                                                            Observaciones
                                                        </div>
                                                    </th>
                                                </tr>
                                                </thead>
                                                <tbody className="bg-white divide-y divide-gray-200">
                                                {currentAlumnos.map((alumno, index) => (
                                                    <tr key={alumno.id || index} className="hover:bg-gray-50">
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{alumno.no_control}</td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{alumno.apellido}</td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{alumno.nombre}</td>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <input
                                                                type="number"
                                                                min="70"
                                                                max="100"
                                                                value={alumno.calificacion}
                                                                onChange={(e) =>
                                                                    handleInputChange(index, "calificacion", e.target.value)
                                                                }
                                                                className="w-32 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                                                placeholder="70-100"
                                                            />
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <input
                                                                type="text"
                                                                value={alumno.observacion}
                                                                onChange={(e) =>
                                                                    handleInputChange(index, "observacion", e.target.value)
                                                                }
                                                                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                                                placeholder="Opcional"
                                                            />
                                                        </td>
                                                    </tr>
                                                ))}
                                                </tbody>
                                            </table>
                                        </div>

                                        {/* Controles de paginación mejorados */}
                                        {alumnos.length > itemsPerPage && (
                                            <div className="flex items-center justify-between mt-4">
                                                <div className="text-sm text-gray-700">
                                                    Mostrando <span className="font-medium">{indexOfFirstItem + 1}</span> a{' '}
                                                    <span className="font-medium">
                                                        {Math.min(indexOfLastItem, alumnos.length)}
                                                    </span>{' '}
                                                    de <span className="font-medium">{alumnos.length}</span> alumnos
                                                </div>

                                                <nav className="flex items-center space-x-2">
                                                    <button
                                                        onClick={() => paginate(1)}
                                                        disabled={currentPage === 1}
                                                        className="p-2 rounded-md border border-gray-300 bg-white text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                                        title="Primera página"
                                                    >
                                                        <FaStepBackward className="h-4 w-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => paginate(currentPage - 1)}
                                                        disabled={currentPage === 1}
                                                        className="p-2 rounded-md border border-gray-300 bg-white text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                                        title="Página anterior"
                                                    >
                                                        <FaChevronLeft className="h-4 w-4" />
                                                    </button>

                                                    {getPageRange().map(number => (
                                                        <button
                                                            key={number}
                                                            onClick={() => paginate(number)}
                                                            className={`px-3 py-1 rounded-md text-sm font-medium ${currentPage === number
                                                                ? 'bg-[#002e6d] text-white'
                                                                : 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50'}`}
                                                        >
                                                            {number}
                                                        </button>
                                                    ))}

                                                    <button
                                                        onClick={() => paginate(currentPage + 1)}
                                                        disabled={currentPage === totalPages}
                                                        className="p-2 rounded-md border border-gray-300 bg-white text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                                        title="Página siguiente"
                                                    >
                                                        <FaChevronRight className="h-4 w-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => paginate(totalPages)}
                                                        disabled={currentPage === totalPages}
                                                        className="p-2 rounded-md border border-gray-300 bg-white text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                                        title="Última página"
                                                    >
                                                        <FaStepForward className="h-4 w-4" />
                                                    </button>
                                                </nav>
                                            </div>
                                        )}

                                        <div className="flex justify-end space-x-4 pt-4 border-t border-gray-200">
                                            <button
                                                onClick={() => navigate(-1)}
                                                className="flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                                                disabled={isSaving}
                                            >
                                                <FaUndo className="mr-2" />
                                                Volver
                                            </button>
                                            <button
                                                onClick={handleGuardarCalificaciones}
                                                className="flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-blue-800 hover:from-blue-700 hover:to-blue-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                                                disabled={isSaving}
                                            >
                                                {isSaving ? (
                                                    <span className="flex items-center">
                                                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                        </svg>
                                                        Guardando...
                                                    </span>
                                                ) : (
                                                    <>
                                                        <FaSave className="mr-2" />
                                                        Guardar Calificaciones
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="text-center py-12">
                                        <p className="text-gray-600 mb-4">No hay alumnos registrados en este curso.</p>
                                        <button
                                            onClick={() => navigate(-1)}
                                            className="flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                                        >
                                            <FaUndo className="mr-2" />
                                            Volver
                                        </button>
                                    </div>
                                )}
                            </>
                        )}
                    </main>
                </div>
            </div>
        </div>
    );
};

export default Calificaciones;
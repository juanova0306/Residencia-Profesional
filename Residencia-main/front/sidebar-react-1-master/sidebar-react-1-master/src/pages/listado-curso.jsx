import React, { useEffect, useState } from "react";
import {
    FaFilter,
    FaChalkboardTeacher,
    FaClock,
    FaUsers,
    FaCalendarAlt,
    FaSpinner,
    FaExclamationCircle,
    FaInfoCircle,
    FaChevronLeft,
    FaChevronRight,
    FaCheckCircle
} from "react-icons/fa";
import coordinacionLogo from '../assets/coordinacionLogo.jpg';

const ListadoCurso = () => {
    const [cursos, setCursos] = useState([]);
    const [periodos, setPeriodos] = useState([]);
    const [selectedPeriodo, setSelectedPeriodo] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [notification, setNotification] = useState(null);

    // Estados para la paginación
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(6); // Número de items por página

    const showNotification = (type, message) => {
        setNotification({ type, message });
        setTimeout(() => setNotification(null), 5000);
    };

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                // Obtener cursos
                const cursosResponse = await fetch("https://prueba22.pythonanywhere.com/api/cursos/");
                if (!cursosResponse.ok) throw new Error("Error al cargar los cursos");
                const cursosData = await cursosResponse.json();
                setCursos(cursosData);

                // Obtener períodos
                const periodosResponse = await fetch("https://prueba22.pythonanywhere.com/api/periodo/");
                if (!periodosResponse.ok) throw new Error("Error al cargar los períodos");
                const periodosData = await periodosResponse.json();
                setPeriodos(periodosData);

            } catch (error) {
                setError(error.message);
                showNotification('error', error.message);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    const filteredCursos = selectedPeriodo
        ? cursos.filter((curso) => curso.periodo === parseInt(selectedPeriodo))
        : cursos;

    // Lógica de paginación
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = filteredCursos.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(filteredCursos.length / itemsPerPage);

    // Cambiar página
    const paginate = (pageNumber) => setCurrentPage(pageNumber);
    const nextPage = () => {
        if (currentPage < totalPages) {
            setCurrentPage(currentPage + 1);
        }
    };
    const prevPage = () => {
        if (currentPage > 1) {
            setCurrentPage(currentPage - 1);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
                <div className="bg-white shadow rounded-lg overflow-hidden">
                    <main className="p-6">
                        <header className="mb-8 text-center">
                            <div className="flex justify-center mb-4">
                                <img
                                    src={coordinacionLogo}
                                    alt="Logo de Coordinación"
                                    className="h-28 w-auto object-contain mb-6 rounded-lg"
                                />
                            </div>
                            <h1 className="text-2xl font-bold text-[#002e6d]">Listado de Cursos</h1>
                        </header>

                        {/* Filtro por período */}
                        <div className="mb-6 bg-gray-50 p-4 rounded-lg">
                            <label htmlFor="periodo-select" className="block text-sm font-medium text-gray-700 mb-2">
                                <div className="flex items-center text-[#002e6d]">
                                    <FaFilter className="mr-2" />
                                    <span className="font-semibold">Filtrar por período:</span>
                                </div>
                            </label>
                            <select
                                id="periodo-select"
                                value={selectedPeriodo}
                                onChange={(e) => {
                                    setSelectedPeriodo(e.target.value);
                                    setCurrentPage(1); // Resetear a la primera página al cambiar filtro
                                }}
                                className="mt-1 block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#002e6d] focus:border-[#002e6d] sm:text-sm rounded-md"
                                disabled={loading}
                            >
                                <option value="">Todos los períodos</option>
                                {periodos.map((periodo) => (
                                    <option key={periodo.id} value={periodo.id}>
                                        {periodo.periodo} ({periodo.año})
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Contenido principal */}
                        {loading ? (
                            <div className="flex flex-col items-center justify-center py-12">
                                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#002e6d] mb-4"></div>
                                <p className="text-gray-600">Cargando cursos...</p>
                            </div>
                        ) : error ? (
                            <div className="text-center py-12">
                                <p className="text-red-500 mb-4 flex items-center justify-center">
                                    <FaExclamationCircle className="mr-2" />
                                    {error}
                                </p>
                                <button
                                    onClick={() => window.location.reload()}
                                    className="flex items-center px-4 py-2 bg-[#002e6d] text-white rounded-md hover:bg-[#001a3d] focus:outline-none focus:ring-2 focus:ring-[#002e6d] focus:ring-offset-2"
                                >
                                    Reintentar
                                </button>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-gray-200">
                                        <thead className="bg-[#002e6d]">
                                        <tr>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                                                <div className="flex items-center">
                                                    <FaUsers className="mr-2" />
                                                    Nivel/Grupo
                                                </div>
                                            </th>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                                                <div className="flex items-center">
                                                    <FaClock className="mr-2" />
                                                    Turno
                                                </div>
                                            </th>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                                                <div className="flex items-center">
                                                    <FaCalendarAlt className="mr-2" />
                                                    Período
                                                </div>
                                            </th>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                                                <div className="flex items-center">
                                                    <FaChalkboardTeacher className="mr-2" />
                                                    Docente
                                                </div>
                                            </th>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                                                <div className="flex items-center">
                                                    <FaClock className="mr-2" />
                                                    Horario de inicio
                                                </div>
                                            </th>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                                                <div className="flex items-center">
                                                    <FaClock className="mr-2" />
                                                    Horario de finalización
                                                </div>
                                            </th>
                                        </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-gray-200">
                                        {currentItems.length > 0 ? (
                                            currentItems.map((curso) => (
                                                <tr key={curso.id} className="hover:bg-gray-50">
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="text-sm font-medium text-gray-900">
                                                            {curso.nivel} - Grupo {curso.grupo}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                        {curso.turno}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                        {periodos.find(p => p.id === curso.periodo)?.periodo || curso.periodo}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                        {curso.docente
                                                            ? `${curso.docente.nombre_docente} ${curso.docente.apellido_docente}`
                                                            : (
                                                                <span className="text-yellow-600 flex items-center">
                                                                    <FaInfoCircle className="mr-1" />
                                                                    Docente no asignado
                                                                </span>
                                                            )}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                        {curso.hora_inicio}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                        {curso.hora_fin}
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="6" className="px-6 py-4 text-center text-sm text-gray-500">
                                                    <div className="flex items-center justify-center">
                                                        <FaExclamationCircle className="mr-2" />
                                                        No se encontraron cursos
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                        </tbody>
                                    </table>
                                </div>

                                {/* Paginación */}
                                {filteredCursos.length > itemsPerPage && (
                                    <div className="flex items-center justify-between px-4 py-3 bg-white border-t border-gray-200 sm:px-6">
                                        <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                                            <div>
                                                <p className="text-sm text-gray-700">
                                                    Mostrando <span className="font-medium">{indexOfFirstItem + 1}</span> a{' '}
                                                    <span className="font-medium">
                                                        {Math.min(indexOfLastItem, filteredCursos.length)}
                                                    </span>{' '}
                                                    de <span className="font-medium">{filteredCursos.length}</span> resultados
                                                </p>
                                            </div>
                                            <div>
                                                <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                                                    <button
                                                        onClick={prevPage}
                                                        disabled={currentPage === 1}
                                                        className={`relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium ${currentPage === 1 ? 'text-gray-300 cursor-not-allowed' : 'text-gray-500 hover:bg-gray-50'}`}
                                                    >
                                                        <span className="sr-only">Anterior</span>
                                                        <FaChevronLeft className="h-5 w-5" aria-hidden="true" />
                                                    </button>

                                                    {/* Números de página */}
                                                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((number) => (
                                                        <button
                                                            key={number}
                                                            onClick={() => paginate(number)}
                                                            className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${currentPage === number
                                                                ? 'z-10 bg-[#002e6d] border-[#002e6d] text-white'
                                                                : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'}`}
                                                        >
                                                            {number}
                                                        </button>
                                                    ))}

                                                    <button
                                                        onClick={nextPage}
                                                        disabled={currentPage === totalPages}
                                                        className={`relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium ${currentPage === totalPages ? 'text-gray-300 cursor-not-allowed' : 'text-gray-500 hover:bg-gray-50'}`}
                                                    >
                                                        <span className="sr-only">Siguiente</span>
                                                        <FaChevronRight className="h-5 w-5" aria-hidden="true" />
                                                    </button>
                                                </nav>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </main>
                </div>
            </div>

            {/* Notificación */}
            {notification && (
                <div className={`fixed bottom-4 right-4 px-6 py-4 rounded-md shadow-lg ${notification.type === 'error' ? 'bg-red-100 border-l-4 border-red-500 text-red-700' : 'bg-green-100 border-l-4 border-green-500 text-green-700'}`}>
                    <div className="flex items-center">
                        {notification.type === 'error' ? (
                            <FaExclamationCircle className="mr-2" />
                        ) : (
                            <FaCheckCircle className="mr-2" />
                        )}
                        <p>{notification.message}</p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ListadoCurso;
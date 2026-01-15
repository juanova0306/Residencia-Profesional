import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
    FaArrowLeft,
    FaSearch,
    FaUser,
    FaUsers,
    FaList,
    FaCog,
    FaEdit,
    FaTrash,
    FaChalkboardTeacher,
    FaExclamationCircle,
    FaSpinner,
    FaChevronLeft,
    FaChevronRight, FaInfoCircle, FaCheckCircle
} from "react-icons/fa";
import coordinacionLogo from '../assets/coordinacionLogo.jpg';

const ListadoDocentes = () => {
    const navigate = useNavigate();
    const [cursos, setCursos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchDocente, setSearchDocente] = useState("");
    const [notification, setNotification] = useState(null);

    // Estados para la paginación
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(6);

    const showNotification = (type, message) => {
        setNotification({ type, message });
        setTimeout(() => setNotification(null), 5000);
    };

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const response = await fetch("https://prueba22.pythonanywhere.com/api/cursos/");
                if (!response.ok) throw new Error("Error al cargar los datos");

                const cursosData = await response.json();
                setCursos(cursosData);
            } catch (error) {
                console.error("Error al cargar los datos:", error);
                setError(error.message);
                showNotification('error', error.message);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    const filteredCursos = cursos.filter(curso => {
        if (!searchDocente.trim()) return true;

        return curso.docente && (
            curso.docente.nombre_docente.toLowerCase().includes(searchDocente.toLowerCase()) ||
            curso.docente.apellido_docente.toLowerCase().includes(searchDocente.toLowerCase())
        );
    });

    // Lógica de paginación
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = filteredCursos.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(filteredCursos.length / itemsPerPage);

    const paginate = (pageNumber) => setCurrentPage(pageNumber);
    const nextPage = () => setCurrentPage(prev => Math.min(prev + 1, totalPages));
    const prevPage = () => setCurrentPage(prev => Math.max(prev - 1, 1));

    const handleEditDocente = (docente) => {
        console.log("Editar docente:", docente);
        showNotification('info', `Editar docente: ${docente.nombre_docente} ${docente.apellido_docente}`);
        // Implementar lógica de edición aquí
    };

    const handleDeleteDocente = (docente) => {
        console.log("Eliminar docente:", docente);
        showNotification('info', `Eliminar docente: ${docente.nombre_docente} ${docente.apellido_docente}`);
        // Implementar lógica de eliminación aquí
    };

    const handleBack = () => {
        navigate(-1);
    };

    return (
        <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
                <div className="bg-white shadow rounded-lg overflow-hidden">
                    <main className="p-6">
                        {/* Botón de regreso */}


                        <header className="mb-8 text-center">
                            <div className="flex justify-center mb-4">
                                <img
                                    src={coordinacionLogo}
                                    alt="Logo de Coordinación"
                                    className="h-28 w-auto object-contain mb-6 rounded-lg"
                                />
                            </div>
                            <h1 className="text-2xl font-bold text-[#002e6d]">Listado de Docentes</h1>

                        </header>

                        {/* Filtro de búsqueda */}
                        <div className="mb-6 bg-gray-50 p-4 rounded-lg">
                            <label htmlFor="search-docente" className="block text-sm font-medium text-gray-700 mb-2">
                                <div className="flex items-center text-[#002e6d]">
                                    <FaSearch className="mr-2" />
                                    <span className="font-semibold">Buscar docente:</span>
                                </div>
                            </label>
                            <div className="relative">
                                <input
                                    id="search-docente"
                                    type="text"
                                    className="mt-1 block w-full pl-10 pr-3 py-2 text-base border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#002e6d] focus:border-[#002e6d] sm:text-sm rounded-md"
                                    value={searchDocente}
                                    onChange={(e) => {
                                        setSearchDocente(e.target.value);
                                        setCurrentPage(1);
                                    }}
                                    placeholder="Nombre o apellido del docente"
                                    disabled={loading}
                                />
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <FaUser className="text-gray-400" />
                                </div>
                            </div>
                        </div>

                        {loading ? (
                            <div className="flex flex-col items-center justify-center py-12">
                                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#002e6d] mb-4"></div>
                                <p className="text-gray-600">Cargando docentes...</p>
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
                                                    <FaChalkboardTeacher className="mr-2" />
                                                    Docente
                                                </div>
                                            </th>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                                                <div className="flex items-center">
                                                    <FaList className="mr-2" />
                                                    Nivel del Curso
                                                </div>
                                            </th>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                                                <div className="flex items-center">
                                                    <FaUsers className="mr-2" />
                                                    Grupo y Turno
                                                </div>
                                            </th>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                                                <div className="flex items-center">
                                                    <FaCog className="mr-2" />
                                                    Acciones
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
                                                            {curso.docente
                                                                ? `${curso.docente.nombre_docente} ${curso.docente.apellido_docente}`
                                                                : (
                                                                    <span className="text-yellow-600 flex items-center">
                                                                        <FaExclamationCircle className="mr-1" />
                                                                        Sin docente asignado
                                                                    </span>
                                                                )}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                        {curso.nivel}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                        Grupo {curso.grupo} ({curso.turno})
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                        {curso.docente && (
                                                            <div className="flex space-x-3">
                                                                <button
                                                                    onClick={() => handleEditDocente(curso.docente)}
                                                                    className="text-blue-600 hover:text-blue-800 flex items-center"
                                                                >
                                                                    <FaEdit className="mr-1" /> Editar
                                                                </button>
                                                                <button
                                                                    onClick={() => handleDeleteDocente(curso.docente)}
                                                                    className="text-red-600 hover:text-red-800 flex items-center"
                                                                >
                                                                    <FaTrash className="mr-1" /> Eliminar
                                                                </button>
                                                            </div>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="4" className="px-6 py-4 text-center text-sm text-gray-500">
                                                    <div className="flex items-center justify-center">
                                                        <FaExclamationCircle className="mr-2" />
                                                        {searchDocente.trim() !== ""
                                                            ? "No se encontraron docentes que coincidan con la búsqueda"
                                                            : "No hay cursos registrados"}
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

                {/* Notificación */}
                {notification && (
                    <div className={`fixed bottom-4 right-4 px-6 py-4 rounded-md shadow-lg ${notification.type === 'error' ? 'bg-red-100 border-l-4 border-red-500 text-red-700' : notification.type === 'info' ? 'bg-blue-100 border-l-4 border-blue-500 text-blue-700' : 'bg-green-100 border-l-4 border-green-500 text-green-700'}`}>
                        <div className="flex items-center">
                            {notification.type === 'error' ? (
                                <FaExclamationCircle className="mr-2" />
                            ) : notification.type === 'info' ? (
                                <FaInfoCircle className="mr-2" />
                            ) : (
                                <FaCheckCircle className="mr-2" />
                            )}
                            <p>{notification.message}</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ListadoDocentes;
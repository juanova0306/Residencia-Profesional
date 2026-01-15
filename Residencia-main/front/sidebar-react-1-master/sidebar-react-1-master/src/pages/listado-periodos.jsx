import React, { useEffect, useState, useMemo } from "react";
import {
    FaTrashAlt,
    FaEdit,
    FaCalendarAlt,
    FaFilter,
    FaPowerOff,
    FaCheckCircle,
    FaTimesCircle,
    FaChevronLeft,
    FaChevronRight,
    FaStepBackward,
    FaStepForward,
    FaExclamationCircle,
    FaCheck
} from "react-icons/fa";
import coordinacionLogo from '../assets/coordinacionLogo.jpg';

const ListadoPeriodo = () => {
    const [periodos, setPeriodos] = useState([]);
    const [selectedPeriodo, setSelectedPeriodo] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showAlert, setShowAlert] = useState(false);
    const [alertMessage, setAlertMessage] = useState("");
    const [alertType, setAlertType] = useState("");
    const [showConfirm, setShowConfirm] = useState(false);
    const [confirmCallback, setConfirmCallback] = useState(null);
    const [periodoToDeactivate, setPeriodoToDeactivate] = useState(null);

    // Estados para paginación
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(10);

    // Filtrar períodos con useMemo para optimización
    const filteredPeriodos = useMemo(() => {
        if (!Array.isArray(periodos)) return [];
        return selectedPeriodo
            ? periodos.filter((periodo) => periodo.id === parseInt(selectedPeriodo))
            : periodos;
    }, [selectedPeriodo, periodos]);

    // Lógica de paginación
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = filteredPeriodos.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(filteredPeriodos.length / itemsPerPage);

    const paginate = (pageNumber) => {
        if (pageNumber < 1) pageNumber = 1;
        if (pageNumber > totalPages) pageNumber = totalPages;
        setCurrentPage(pageNumber);
    };

    useEffect(() => {
        const fetchPeriodos = async () => {
            try {
                const response = await fetch("https://prueba22.pythonanywhere.com/api/periodo/");
                if (response.ok) {
                    const data = await response.json();
                    setPeriodos(data);
                } else {
                    setError("Error al cargar los períodos");
                }
            } catch (error) {
                setError("Error de red. Inténtalo de nuevo más tarde.");
            } finally {
                setLoading(false);
            }
        };

        fetchPeriodos();
    }, []);

    const showCustomAlert = (message, type) => {
        setAlertMessage(message);
        setAlertType(type);
        setShowAlert(true);
        setTimeout(() => setShowAlert(false), 5000);
    };

    const handleConfirm = (id, callback) => {
        setPeriodoToDeactivate(id);
        setConfirmCallback(() => callback);
        setShowConfirm(true);
    };

    const handleDesactivarPeriodo = async (id) => {
        handleConfirm(id, async () => {
            try {
                const periodoActual = periodos.find(p => p.id === id);

                const response = await fetch(`https://prueba22.pythonanywhere.com/api/periodo/${id}/`, {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        ...periodoActual,
                        activo: false
                    }),
                });

                if (response.ok) {
                    showCustomAlert("¡Período desactivado con éxito!", "success");
                    const updatedPeriodos = periodos.map((periodo) =>
                        periodo.id === id ? { ...periodo, activo: false } : periodo
                    );
                    setPeriodos(updatedPeriodos);
                } else {
                    const errorData = await response.json();
                    showCustomAlert(`Error al desactivar el período: ${errorData.message || response.statusText}`, "error");
                }
            } catch (error) {
                console.error("Error:", error);
                showCustomAlert("Error de red. Inténtalo de nuevo más tarde.", "error");
            }
        });
    };

    // Generar rango de páginas para mostrar
    const getPageRange = () => {
        const totalVisiblePages = 5;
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
                        <header className="mb-8 text-center">
                            <div className="flex justify-center mb-4">
                                <img
                                    src={coordinacionLogo}
                                    alt="Logo de Coordinación"
                                    className="h-28 w-auto object-contain mb-6 rounded-lg"
                                />
                            </div>
                            <h1 className="text-2xl font-bold text-[#002e6d]">Gestión de Períodos Académicos</h1>
                        </header>

                        {showAlert && (
                            <div className={`mb-6 rounded-md p-4 ${alertType === "success" ? 'bg-green-100 border-l-4 border-green-500 text-green-700' : 'bg-red-100 border-l-4 border-red-500 text-red-700'}`}>
                                <div className="flex justify-between items-center">
                                    <div className="flex items-center">
                                        {alertType === "success" ? (
                                            <FaCheckCircle className="h-5 w-5 text-green-500 mr-2" />
                                        ) : (
                                            <FaExclamationCircle className="h-5 w-5 text-red-500 mr-2" />
                                        )}
                                        <p className="font-medium">{alertMessage}</p>
                                    </div>
                                    <button
                                        onClick={() => setShowAlert(false)}
                                        className="text-gray-500 hover:text-gray-700"
                                    >
                                        <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                                            <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                        </svg>
                                    </button>
                                </div>
                            </div>
                        )}

                        {showConfirm && (
                            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50">
                                <div className="bg-white rounded-lg p-6 max-w-md w-full shadow-xl">
                                    <h3 className="text-lg font-bold text-[#002e6d] mb-4 flex items-center">
                                        <FaExclamationCircle className="mr-2 text-yellow-500" />
                                        Confirmar acción
                                    </h3>
                                    <p className="text-gray-600 mb-6">¿Estás seguro que deseas desactivar este período académico?</p>
                                    <div className="flex justify-end space-x-4">
                                        <button
                                            onClick={() => setShowConfirm(false)}
                                            className="flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                                        >
                                            Cancelar
                                        </button>
                                        <button
                                            onClick={() => {
                                                confirmCallback();
                                                setShowConfirm(false);
                                            }}
                                            className="flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-gradient-to-r from-red-600 to-red-800 hover:from-red-700 hover:to-red-900"
                                        >
                                            <FaPowerOff className="mr-2" />
                                            Desactivar
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="mb-6 bg-gray-50 p-4 rounded-lg">
                            <label htmlFor="periodoFilter" className="block text-sm font-medium text-gray-700 mb-2">
                                <div className="flex items-center text-[#002e6d]">
                                    <FaFilter className="mr-2" />
                                    <span className="font-semibold">Filtrar períodos:</span>
                                </div>
                            </label>
                            <select
                                id="periodoFilter"
                                className="mt-1 block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#002e6d] focus:border-[#002e6d] sm:text-sm rounded-md"
                                value={selectedPeriodo}
                                onChange={(e) => {
                                    setSelectedPeriodo(e.target.value);
                                    setCurrentPage(1);
                                }}
                            >
                                <option value="">Todos los períodos</option>
                                {periodos.map((periodo) => (
                                    <option key={periodo.id} value={periodo.id}>
                                        {periodo.periodo} ({periodo.año}) - {periodo.activo ? "Activo" : "Inactivo"}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {loading ? (
                            <div className="flex flex-col items-center justify-center py-12">
                                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#002e6d] mb-4"></div>
                                <p className="text-gray-600">Cargando períodos académicos...</p>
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
                                    <FaUndo className="mr-2" />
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
                                                    <FaCalendarAlt className="mr-2" />
                                                    Período Académico
                                                </div>
                                            </th>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                                                <div className="flex items-center">
                                                    <FaEdit className="mr-2" />
                                                    Año
                                                </div>
                                            </th>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                                                <div className="flex items-center">
                                                    <FaPowerOff className="mr-2" />
                                                    Estado
                                                </div>
                                            </th>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                                                <div className="flex items-center">
                                                    <FaTrashAlt className="mr-2" />
                                                    Acciones
                                                </div>
                                            </th>
                                        </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-gray-200">
                                        {currentItems.length > 0 ? (
                                            currentItems.map((periodo) => (
                                                <tr key={periodo.id} className="hover:bg-gray-50">
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="text-sm font-medium text-gray-900">{periodo.periodo}</div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                        {periodo.año}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <span className={`px-3 py-1 inline-flex items-center text-xs leading-5 font-semibold rounded-full ${periodo.activo ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                                                            {periodo.activo ? (
                                                                <>
                                                                    <FaCheckCircle className="mr-1" />
                                                                    Activo
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <FaTimesCircle className="mr-1" />
                                                                    Inactivo
                                                                </>
                                                            )}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                        <button
                                                            onClick={() => handleDesactivarPeriodo(periodo.id)}
                                                            disabled={!periodo.activo}
                                                            className={`flex items-center px-3 py-1 rounded-md text-sm ${periodo.activo
                                                                ? 'bg-red-600 text-white hover:bg-red-700'
                                                                : 'bg-gray-300 text-gray-500 cursor-not-allowed'}`}
                                                        >
                                                            <FaPowerOff className="mr-1" />
                                                            Desactivar
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="4" className="px-6 py-4 text-center text-sm text-gray-500">
                                                    <div className="flex items-center justify-center">
                                                        <FaExclamationCircle className="mr-2" />
                                                        No se encontraron períodos académicos
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                        </tbody>
                                    </table>
                                </div>

                                {filteredPeriodos.length > itemsPerPage && (
                                    <div className="flex items-center justify-between mt-4">
                                        <div className="text-sm text-gray-700">
                                            Mostrando <span className="font-medium">{indexOfFirstItem + 1}</span> a{' '}
                                            <span className="font-medium">
                                                {Math.min(indexOfLastItem, filteredPeriodos.length)}
                                            </span>{' '}
                                            de <span className="font-medium">{filteredPeriodos.length}</span> períodos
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
                            </div>
                        )}
                    </main>
                </div>
            </div>
        </div>
    );
};

export default ListadoPeriodo;
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    FaSearch,
    FaEdit,
    FaTrash,
    FaSave,
    FaTimes,
    FaArrowLeft,
    FaList,
    FaIdCard,
    FaUser,
    FaUsers,
    FaCog,
    FaExclamationTriangle,
    FaChevronLeft,
    FaChevronRight,
    FaCheckCircle,
    FaExclamationCircle,
    FaInfoCircle,
    FaFilter
} from "react-icons/fa";
import coordinacionLogo from '../assets/coordinacionLogo.jpg';

const ListadoAlumnos = () => {
    const navigate = useNavigate();
    const [alumnos, setAlumnos] = useState([]);
    const [cursos, setCursos] = useState([]);
    const [selectedCurso, setSelectedCurso] = useState("");
    const [no_control, setNumeroControl] = useState("");
    const [loading, setLoading] = useState(true);
    const [editingAlumno, setEditingAlumno] = useState(null);
    const [editFormData, setEditFormData] = useState({
        no_control: '',
        nombre: '',
        apellido: '',
        curso: ''
    });
    const [notification, setNotification] = useState(null);
    const [confirmDelete, setConfirmDelete] = useState({
        show: false,
        id: null,
        message: ''
    });

    // Estado para la paginación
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
                const [cursosResponse, alumnosResponse] = await Promise.all([
                    fetch("https://prueba22.pythonanywhere.com/api/cursos/"),
                    fetch("https://prueba22.pythonanywhere.com/api/alumnos/")
                ]);

                if (cursosResponse.ok) {
                    setCursos(await cursosResponse.json());
                }

                if (alumnosResponse.ok) {
                    setAlumnos(await alumnosResponse.json());
                }
            } catch (error) {
                console.error("Error al cargar datos:", error);
                showNotification('error', 'Error al cargar datos');
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    const handleEditFormChange = (e) => {
        const { name, value } = e.target;
        setEditFormData({
            ...editFormData,
            [name]: name === 'curso' ? parseInt(value) : value
        });
    };

    const handleEditClick = (alumno) => {
        setEditingAlumno(alumno.id);
        setEditFormData({
            no_control: alumno.no_control,
            nombre: alumno.nombre,
            apellido: alumno.apellido,
            curso: alumno.curso
        });
    };

    const handleCancelEdit = () => {
        setEditingAlumno(null);
    };

    const handleSaveEdit = async (e) => {
        e.preventDefault();
        try {
            const response = await fetch(`https://prueba22.pythonanywhere.com/api/alumnos/${editingAlumno}/`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(editFormData)
            });

            if (response.ok) {
                const updatedAlumnos = alumnos.map(alumno =>
                    alumno.id === editingAlumno ? { ...alumno, ...editFormData } : alumno
                );
                setAlumnos(updatedAlumnos);
                setEditingAlumno(null);
                showNotification('success', 'Alumno actualizado con éxito');
            } else {
                showNotification('error', 'Error al actualizar el alumno');
            }
        } catch (error) {
            console.error('Error:', error);
            showNotification('error', 'Error de red al actualizar');
        }
    };

    const handleDelete = (id) => {
        const alumno = alumnos.find(a => a.id === id);
        setConfirmDelete({
            show: true,
            id: id,
            message: `¿Estás seguro de que deseas eliminar al alumno ${alumno.nombre} ${alumno.apellido}?`
        });
    };

    const handleConfirmDelete = async () => {
        try {
            const response = await fetch(`https://prueba22.pythonanywhere.com/api/alumnos/${confirmDelete.id}/`, {
                method: 'DELETE'
            });

            if (response.ok) {
                setAlumnos(alumnos.filter(alumno => alumno.id !== confirmDelete.id));
                showNotification('success', 'Alumno eliminado con éxito');
            } else {
                showNotification('error', 'Error al eliminar el alumno');
            }
        } catch (error) {
            console.error('Error:', error);
            showNotification('error', 'Error de red al eliminar');
        } finally {
            setConfirmDelete({ show: false, id: null, message: '' });
        }
    };

    const handleCancelDelete = () => {
        setConfirmDelete({ show: false, id: null, message: '' });
    };

    const handleBack = () => {
        navigate('/home');
    };

    const filteredAlumnos = alumnos.filter((alumno) => {
        const matchCurso = selectedCurso ? alumno.curso === parseInt(selectedCurso) : true;
        const matchNumeroControl = no_control
            ? alumno.no_control.toLowerCase().includes(no_control.toLowerCase())
            : true;
        return matchCurso && matchNumeroControl;
    });

    // Lógica de paginación
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = filteredAlumnos.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(filteredAlumnos.length / itemsPerPage);

    const paginate = (pageNumber) => setCurrentPage(pageNumber);
    const nextPage = () => setCurrentPage(prev => Math.min(prev + 1, totalPages));
    const prevPage = () => setCurrentPage(prev => Math.max(prev - 1, 1));

    const getNivelYGrupo = (cursoId) => {
        const curso = cursos.find((curso) => curso.id === cursoId);
        return curso ? `${curso.nivel} - Grupo ${curso.grupo}` : "No asignado";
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
                            <h1 className="text-2xl font-bold text-[#002e6d]">Listado de Estudiantes</h1>
                        </header>

                        {/* Filtros */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6 bg-gray-50 p-4 rounded-lg">
                            <div>
                                <label htmlFor="search-control" className="block text-sm font-medium text-gray-700 mb-2">
                                    <div className="flex items-center text-[#002e6d]">
                                        <FaSearch className="mr-2" />
                                        <span className="font-semibold">Buscar por número de control:</span>
                                    </div>
                                </label>
                                <input
                                    id="search-control"
                                    type="text"
                                    className="mt-1 block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#002e6d] focus:border-[#002e6d] sm:text-sm rounded-md"
                                    value={no_control}
                                    onChange={(e) => setNumeroControl(e.target.value)}
                                    placeholder="Ingrese número de control"
                                />
                            </div>

                            <div>
                                <label htmlFor="curso-filter" className="block text-sm font-medium text-gray-700 mb-2">
                                    <div className="flex items-center text-[#002e6d]">
                                        <FaFilter className="mr-2" />
                                        <span className="font-semibold">Filtrar por curso:</span>
                                    </div>
                                </label>
                                <select
                                    id="curso-filter"
                                    className="mt-1 block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#002e6d] focus:border-[#002e6d] sm:text-sm rounded-md"
                                    value={selectedCurso}
                                    onChange={(e) => {
                                        setSelectedCurso(e.target.value);
                                        setCurrentPage(1);
                                    }}
                                >
                                    <option value="">Todos los cursos</option>
                                    {cursos.map((curso) => (
                                        <option key={curso.id} value={curso.id}>
                                            {curso.nivel} - Grupo {curso.grupo} ({curso.turno})
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {loading ? (
                            <div className="flex flex-col items-center justify-center py-12">
                                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#002e6d] mb-4"></div>
                                <p className="text-gray-600">Cargando datos...</p>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                <div className="overflow-x-auto rounded-lg border border-gray-200">
                                    <table className="min-w-full divide-y divide-gray-200">
                                        <thead className="bg-[#002e6d]">
                                        <tr>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                                                <div className="flex items-center">
                                                    <FaIdCard className="mr-2" />
                                                    Número de Control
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
                                                    <FaUsers className="mr-2" />
                                                    Apellidos
                                                </div>
                                            </th>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                                                <div className="flex items-center">
                                                    <FaList className="mr-2" />
                                                    Curso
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
                                            currentItems.map((alumno) => (
                                                <React.Fragment key={alumno.id}>
                                                    {editingAlumno === alumno.id ? (
                                                        <tr className="bg-blue-50">
                                                            <td colSpan="5" className="px-6 py-4">
                                                                <form onSubmit={handleSaveEdit} className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                                                    <div>
                                                                        <label className="block text-sm font-medium text-gray-700 mb-1">Número de Control</label>
                                                                        <input
                                                                            type="text"
                                                                            name="no_control"
                                                                            value={editFormData.no_control}
                                                                            onChange={handleEditFormChange}
                                                                            className="block w-full rounded-md border-gray-300 shadow-sm focus:border-[#002e6d] focus:ring-[#002e6d] sm:text-sm py-2 px-3 border"
                                                                            required
                                                                        />
                                                                    </div>
                                                                    <div>
                                                                        <label className="block text-sm font-medium text-gray-700 mb-1">Nombres</label>
                                                                        <input
                                                                            type="text"
                                                                            name="nombre"
                                                                            value={editFormData.nombre}
                                                                            onChange={handleEditFormChange}
                                                                            className="block w-full rounded-md border-gray-300 shadow-sm focus:border-[#002e6d] focus:ring-[#002e6d] sm:text-sm py-2 px-3 border"
                                                                            required
                                                                        />
                                                                    </div>
                                                                    <div>
                                                                        <label className="block text-sm font-medium text-gray-700 mb-1">Apellidos</label>
                                                                        <input
                                                                            type="text"
                                                                            name="apellido"
                                                                            value={editFormData.apellido}
                                                                            onChange={handleEditFormChange}
                                                                            className="block w-full rounded-md border-gray-300 shadow-sm focus:border-[#002e6d] focus:ring-[#002e6d] sm:text-sm py-2 px-3 border"
                                                                            required
                                                                        />
                                                                    </div>
                                                                    <div>
                                                                        <label className="block text-sm font-medium text-gray-700 mb-1">Curso</label>
                                                                        <select
                                                                            name="curso"
                                                                            value={editFormData.curso}
                                                                            onChange={handleEditFormChange}
                                                                            className="block w-full rounded-md border-gray-300 shadow-sm focus:border-[#002e6d] focus:ring-[#002e6d] sm:text-sm py-2 px-3 border"
                                                                            required
                                                                        >
                                                                            <option value="">Seleccione un curso</option>
                                                                            {cursos.map((curso) => (
                                                                                <option key={curso.id} value={curso.id}>
                                                                                    {curso.nivel} - Grupo {curso.grupo}
                                                                                </option>
                                                                            ))}
                                                                        </select>
                                                                    </div>
                                                                    <div className="md:col-span-4 flex justify-end space-x-2 pt-2">
                                                                        <button
                                                                            type="submit"
                                                                            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                                                                        >
                                                                            <FaSave className="mr-2" />
                                                                            Guardar
                                                                        </button>
                                                                        <button
                                                                            type="button"
                                                                            onClick={handleCancelEdit}
                                                                            className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md shadow-sm text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#002e6d]"
                                                                        >
                                                                            <FaTimes className="mr-2" />
                                                                            Cancelar
                                                                        </button>
                                                                    </div>
                                                                </form>
                                                            </td>
                                                        </tr>
                                                    ) : (
                                                        <tr className="hover:bg-gray-50">
                                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                                {alumno.no_control}
                                                            </td>
                                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                                                {alumno.nombre}
                                                            </td>
                                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                                                {alumno.apellido}
                                                            </td>
                                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                                                {getNivelYGrupo(alumno.curso)}
                                                            </td>
                                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                                <div className="flex space-x-3">
                                                                    <button
                                                                        onClick={() => handleEditClick(alumno)}
                                                                        className="text-blue-600 hover:text-blue-800 flex items-center"
                                                                    >
                                                                        <FaEdit className="mr-1" /> Editar
                                                                    </button>
                                                                    <button
                                                                        onClick={() => handleDelete(alumno.id)}
                                                                        className="text-red-600 hover:text-red-800 flex items-center"
                                                                    >
                                                                        <FaTrash className="mr-1" /> Eliminar
                                                                    </button>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    )}
                                                </React.Fragment>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="5" className="px-6 py-4 text-center text-sm text-gray-500">
                                                    <div className="flex items-center justify-center">
                                                        <FaExclamationCircle className="mr-2" />
                                                        No se encontraron alumnos
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                        </tbody>
                                    </table>
                                </div>

                                {/* Paginación */}
                                {filteredAlumnos.length > itemsPerPage && (
                                    <div className="flex items-center justify-between px-4 py-3 bg-white border-t border-gray-200 sm:px-6">
                                        <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                                            <div>
                                                <p className="text-sm text-gray-700">
                                                    Mostrando <span className="font-medium">{indexOfFirstItem + 1}</span> a{' '}
                                                    <span className="font-medium">
                                                        {Math.min(indexOfLastItem, filteredAlumnos.length)}
                                                    </span>{' '}
                                                    de <span className="font-medium">{filteredAlumnos.length}</span> resultados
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

                {/* Confirmación de eliminación */}
                {confirmDelete.show && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                        <div className="bg-white rounded-lg p-6 max-w-md w-full shadow-xl">
                            <div className="flex items-start">
                                <div className="flex-shrink-0 text-yellow-500">
                                    <FaExclamationTriangle className="h-6 w-6" />
                                </div>
                                <div className="ml-4">
                                    <h3 className="text-lg font-bold text-[#002e6d] mb-2">Confirmar eliminación</h3>
                                    <p className="text-gray-600">{confirmDelete.message}</p>
                                    <div className="flex justify-end space-x-3 mt-6">
                                        <button
                                            onClick={handleCancelDelete}
                                            className="px-4 py-2 rounded-md border border-gray-300 text-gray-700 bg-white hover:bg-gray-50"
                                        >
                                            Cancelar
                                        </button>
                                        <button
                                            onClick={handleConfirmDelete}
                                            className="px-4 py-2 rounded-md text-white bg-red-600 hover:bg-red-700"
                                        >
                                            <div className="flex items-center">
                                                <FaTrash className="mr-2" />
                                                Eliminar
                                            </div>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ListadoAlumnos;
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { jsPDF } from 'jspdf';
import {
    FaSearch,
    FaFilePdf,
    FaUser,
    FaIdCard,
    FaBook,
    FaInfoCircle,
    FaExclamationCircle,
    FaCheckCircle,
    FaCalendarAlt,
    FaFileAlt,
    FaPrint,
    FaChalkboardTeacher,
    FaUsers,
    FaListOl,
    FaClock,
    FaAngleLeft,
    FaAngleRight,
    FaAngleDoubleLeft,
    FaAngleDoubleRight
} from "react-icons/fa";
import coordinacionLogo from "../assets/coordinacionLogo.jpg";
import logoIzquierdo from "../assets/sep.png";
import logoDerecho from "../assets/tecnm.png";

const ActaCalificaciones = () => {
    const [cursos, setCursos] = useState([]);
    const [alumnos, setAlumnos] = useState([]);
    const [califByNombre, setCalifByNombre] = useState({});
    const [periodos, setPeriodos] = useState([]);
    const [selectedCurso, setSelectedCurso] = useState('');
    const [selectedPeriodo, setSelectedPeriodo] = useState('');
    const [folio, setFolio] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const [folioCounter, setFolioCounter] = useState(1);
    const [notification, setNotification] = useState(null);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);

    const API = {
        cursos: 'https://prueba22.pythonanywhere.com/api/cursos/',
        alumnos: 'https://prueba22.pythonanywhere.com/api/alumnos/',
        periodo: 'https://prueba22.pythonanywhere.com/api/periodo/',
        califs: 'https://prueba22.pythonanywhere.com/api/calificaciones/',
    };

    const periodoCodeMap = {
        'Enero-junio A': '1A',
        'Enero-junio B': '2B',
        'Agosto-Diciembre A': '3A',
        'Agosto-Diciembre B': '4B',
        'Invierno': '5I',
        'Verano': '6V'
    };

    const showNotification = (type, message) => {
        setNotification({ type, message });
        setTimeout(() => setNotification(null), 5000);
    };

    const generateFolio = (periodoObj) => {
        const codigo = periodoCodeMap[periodoObj.periodo] || '0X';
        const anio = periodoObj.año;
        const counterFormatted = folioCounter.toString().padStart(3, '0');
        const nuevoFolio = `${codigo}${anio}${counterFormatted}`;
        setFolioCounter(prev => (prev < 999 ? prev + 1 : 1));
        return nuevoFolio;
    };

    useEffect(() => {
        setIsLoading(true);
        Promise.all([
            fetchData(API.cursos),
            fetchData(API.periodo)
        ])
            .then(([c, p]) => {
                setCursos(c);
                setPeriodos(p);
                showNotification('success', 'Datos iniciales cargados');
            })
            .catch(err => {
                console.error('Error fetching initial data:', err);
                setError('Error cargando datos iniciales');
                showNotification('error', 'Error al cargar datos iniciales');
            })
            .finally(() => setIsLoading(false));
    }, []);

    useEffect(() => {
        if (selectedPeriodo) {
            const per = periodos.find(p => p.id === Number(selectedPeriodo));
            if (per) setFolio(generateFolio(per));
        } else {
            setFolio('');
        }
    }, [selectedPeriodo, periodos]);

    const fetchData = async url => {
        try {
            const { data } = await axios.get(url);
            return data;
        } catch (e) {
            console.error(`Error fetching ${url}:`, e);
            setError('Error cargando datos');
            showNotification('error', 'Error al cargar datos');
            return [];
        }
    };

    useEffect(() => {
        if (!selectedCurso || !selectedPeriodo) return;
        setIsLoading(true);

        Promise.all([
            fetchData(API.alumnos),
            fetchData(`${API.califs}?curso=${selectedCurso}&periodo=${selectedPeriodo}`)
        ])
            .then(([al, cal]) => {
                const alumnosFiltrados = al.filter(a =>
                    Number(a.curso) === Number(selectedCurso)
                );
                setAlumnos(alumnosFiltrados);

                const mapCal = {};
                cal.forEach(c => {
                    const nombre = c.alumno.replace(/^[^)]*\)\s/, '');
                    mapCal[nombre] = c.nota;
                });
                setCalifByNombre(mapCal);
                showNotification('success', 'Alumnos y calificaciones cargados');
            })
            .catch(err => {
                console.error(err);
                setError('Error cargando alumnos/calificaciones');
                showNotification('error', 'Error al cargar alumnos y calificaciones');
            })
            .finally(() => setIsLoading(false));
    }, [selectedCurso, selectedPeriodo]);

    const getDocente = () => {
        const curso = cursos.find(c => c.id === Number(selectedCurso));
        return curso?.docente
            ? `${curso.docente.nombre_docente} ${curso.docente.apellido_docente}`
            : 'No asignado';
    };

    const getCursoProp = prop => {
        const curso = cursos.find(c => c.id === Number(selectedCurso));
        return curso ? curso[prop] : '';
    };

    const getNombrePeriodo = id => {
        const obj = periodos.find(o => o.id === Number(id));
        return obj ? obj.periodo : '';
    };

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    const cargarImagen = (src) =>
        new Promise((resolve, reject) => {
            const img = new Image();
            img.crossOrigin = "Anonymous";
            img.src = src;
            img.onload = () => {
                const canvas = document.createElement("canvas");
                canvas.width = img.width;
                canvas.height = img.height;
                const ctx = canvas.getContext("2d");
                ctx.drawImage(img, 0, 0);
                const dataURL = canvas.toDataURL("image/png");
                resolve(dataURL);
            };
            img.onerror = (error) => reject(error);
        });

    const generarActaPDF = async () => {
        if (!selectedCurso || !selectedPeriodo || alumnos.length === 0) {
            showNotification('error', 'No hay datos para generar el acta');
            return;
        }

        try {
            const [imgIzq, imgDer, imgMarca] = await Promise.all([
                cargarImagen(logoIzquierdo),
                cargarImagen(logoDerecho),
                cargarImagen(coordinacionLogo)
            ]);

            const doc = new jsPDF('p', 'pt', 'letter');

            // Encabezado con logos
            doc.addImage(imgIzq, "PNG", 40, 20, 60, 60);
            doc.addImage(imgDer, "PNG", 450, 20, 60, 60);

            // Marca de agua
            doc.addImage(imgMarca, "PNG", 150, 150, 300, 300, undefined, 'NONE', 0.1);

            let y = 100;
            const margenIzquierdo = 40;
            const margenDerecho = 550;

            // Título
            doc.setFont("helvetica", "bold");
            doc.setFontSize(16);
            doc.setTextColor(0, 46, 109);
            doc.text("ACTA DE CALIFICACIONES", margenIzquierdo + (margenDerecho - margenIzquierdo) / 2, y, { align: "center" });
            y += 30;

            // Información del curso
            doc.setFont("helvetica", "normal");
            doc.setFontSize(10);
            doc.setTextColor(0, 0, 0);

            doc.text(`Curso: ${getCursoProp('nivel')} - Grupo ${getCursoProp('grupo')}`, margenIzquierdo, y);
            doc.text(`Periodo: ${getNombrePeriodo(selectedPeriodo)}`, margenIzquierdo + 200, y);
            doc.text(`Folio: ${folio}`, margenDerecho - 60, y, { align: "right" });
            y += 20;

            doc.text(`Docente: ${getDocente()}`, margenIzquierdo, y);
            doc.text(`Turno: ${getCursoProp('turno')}`, margenIzquierdo + 200, y);
            doc.text(`Horario: ${getCursoProp('hora_inicio')} - ${getCursoProp('hora_fin')}`, margenDerecho - 60, y, { align: "right" });
            y += 30;

            // Encabezado de tabla
            doc.setFont("helvetica", "bold");
            doc.setFillColor(200, 200, 200);
            doc.rect(margenIzquierdo, y, margenDerecho - margenIzquierdo, 20, 'F');

            doc.text("No.", margenIzquierdo + 10, y + 15);
            doc.text("Nombre del Alumno", margenIzquierdo + 40, y + 15);
            doc.text("Calificación", margenDerecho - 40, y + 15, { align: "right" });
            y += 25;

            // Filas de alumnos
            doc.setFont("helvetica", "normal");
            alumnos.forEach((alumno, index) => {
                const nombreFull = `${alumno.nombre} ${alumno.apellido}`;
                const nota = califByNombre[nombreFull] ?? 'N/A';

                doc.rect(margenIzquierdo, y, margenDerecho - margenIzquierdo, 20);
                doc.text((index + 1).toString(), margenIzquierdo + 10, y + 15);
                doc.text(nombreFull, margenIzquierdo + 40, y + 15);

                doc.setTextColor(nota >= 6 ? [0, 128, 0] : [255, 0, 0]);
                doc.text(nota.toString(), margenDerecho - 40, y + 15, { align: "right" });
                doc.setTextColor(0, 0, 0);

                y += 20;

                // Nueva página si se llega al final
                if (y > 700 && index < alumnos.length - 1) {
                    doc.addPage();
                    y = 40;

                    // Encabezado en nueva página
                    doc.setFont("helvetica", "bold");
                    doc.setFillColor(200, 200, 200);
                    doc.rect(margenIzquierdo, y, margenDerecho - margenIzquierdo, 20, 'F');

                    doc.text("No.", margenIzquierdo + 10, y + 15);
                    doc.text("Nombre del Alumno", margenIzquierdo + 40, y + 15);
                    doc.text("Calificación", margenDerecho - 40, y + 15, { align: "right" });
                    y += 25;
                }
            });

            // Pie de página
            y += 30;
            doc.setFontSize(10);
            doc.text("Firma del docente: _________________________________________", margenIzquierdo, y);
            y += 20;
            doc.text("Este documento es oficial y forma parte de los registros académicos.", margenIzquierdo, y);

            doc.save(`Acta_${folio}.pdf`);
            showNotification('success', 'Acta generada con éxito');
        } catch (err) {
            console.error("Error generando PDF", err);
            showNotification('error', 'Error al generar el acta');
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-blue-50 to-gray-100 py-8 px-4 sm:px-6 lg:px-8">
            <div className="max-w-6xl mx-auto">
                <div className="bg-white shadow-xl rounded-xl overflow-hidden border border-gray-200">
                    <main className="p-6 md:p-8">
                        <header className="mb-8 text-center">
                            <div className="flex justify-center mb-4">
                                <img
                                    src={coordinacionLogo}
                                    alt="Logo de Coordinación"
                                    className="h-28 w-auto object-contain mb-6"
                                    style={{ backgroundColor: 'white', padding: '10px' }}
                                />
                            </div>
                            <h1 className="text-3xl font-bold text-[#002e6d]">
                                Acta de Calificaciones
                            </h1>
                            <p className="mt-2 text-gray-600 flex items-center justify-center">
                                <FaInfoCircle className="mr-2" />
                                Seleccione un curso y periodo para generar el acta
                            </p>
                        </header>

                        {/* Selectores */}
                        <div className="mb-6 bg-gray-50 p-4 rounded-lg">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="relative">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        <div className="flex items-center text-[#002e6d]">
                                            <FaBook className="mr-2 text-lg" />
                                            <span className="font-semibold">Curso:</span>
                                        </div>
                                    </label>
                                    <select
                                        value={selectedCurso}
                                        onChange={e => setSelectedCurso(e.target.value)}
                                        className="mt-1 block w-full pl-10 pr-3 py-3 text-base border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#002e6d] focus:border-[#002e6d] sm:text-sm rounded-lg shadow-sm"
                                    >
                                        <option value="">Seleccione un curso</option>
                                        {cursos.map(c => (
                                            <option key={c.id} value={c.id}>
                                                {c.nivel} - Grupo {c.grupo}
                                            </option>
                                        ))}
                                    </select>
                                    <div className="absolute inset-y-0 left-0 pl-3 pt-7 flex items-center pointer-events-none">
                                        <FaChalkboardTeacher className="text-gray-400 text-lg" />
                                    </div>
                                </div>

                                <div className="relative">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        <div className="flex items-center text-[#002e6d]">
                                            <FaCalendarAlt className="mr-2 text-lg" />
                                            <span className="font-semibold">Periodo:</span>
                                        </div>
                                    </label>
                                    <select
                                        value={selectedPeriodo}
                                        onChange={e => setSelectedPeriodo(e.target.value)}
                                        className="mt-1 block w-full pl-10 pr-3 py-3 text-base border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#002e6d] focus:border-[#002e6d] sm:text-sm rounded-lg shadow-sm"
                                    >
                                        <option value="">Seleccione un periodo</option>
                                        {periodos.map(p => (
                                            <option key={p.id} value={p.id}>{p.periodo}</option>
                                        ))}
                                    </select>
                                    <div className="absolute inset-y-0 left-0 pl-3 pt-7 flex items-center pointer-events-none">
                                        <FaCalendarAlt className="text-gray-400 text-lg" />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {error && (
                            <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 rounded-lg shadow-sm">
                                <div className="flex items-center">
                                    <FaExclamationCircle className="mr-3 text-xl" />
                                    <p className="font-medium">{error}</p>
                                </div>
                            </div>
                        )}

                        {selectedCurso && selectedPeriodo && (
                            <div className="space-y-8">
                                {/* Información del curso */}
                                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-xl border border-blue-200 shadow-sm">
                                    <h3 className="text-xl font-semibold text-[#002e6d] mb-4 flex items-center">
                                        <FaInfoCircle className="mr-3" />
                                        Información del Curso
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                        <div className="flex items-center bg-white p-3 rounded-lg shadow-xs border border-gray-100">
                                            <div className="bg-blue-100 p-2 rounded-full mr-3">
                                                <FaBook className="text-blue-600" />
                                            </div>
                                            <div>
                                                <p className="text-sm text-gray-500">Curso</p>
                                                <p className="font-medium text-gray-900">
                                                    {getCursoProp('nivel')} - Grupo {getCursoProp('grupo')}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center bg-white p-3 rounded-lg shadow-xs border border-gray-100">
                                            <div className="bg-blue-100 p-2 rounded-full mr-3">
                                                <FaCalendarAlt className="text-blue-600" />
                                            </div>
                                            <div>
                                                <p className="text-sm text-gray-500">Periodo</p>
                                                <p className="font-medium text-gray-900">{getNombrePeriodo(selectedPeriodo)}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center bg-white p-3 rounded-lg shadow-xs border border-gray-100">
                                            <div className="bg-blue-100 p-2 rounded-full mr-3">
                                                <FaChalkboardTeacher className="text-blue-600" />
                                            </div>
                                            <div>
                                                <p className="text-sm text-gray-500">Docente</p>
                                                <p className="font-medium text-gray-900">{getDocente()}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center bg-white p-3 rounded-lg shadow-xs border border-gray-100">
                                            <div className="bg-blue-100 p-2 rounded-full mr-3">
                                                <FaClock className="text-blue-600" />
                                            </div>
                                            <div>
                                                <p className="text-sm text-gray-500">Turno</p>
                                                <p className="font-medium text-gray-900">{getCursoProp('turno')}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center bg-white p-3 rounded-lg shadow-xs border border-gray-100">
                                            <div className="bg-blue-100 p-2 rounded-full mr-3">
                                                <FaClock className="text-blue-600" />
                                            </div>
                                            <div>
                                                <p className="text-sm text-gray-500">Horario</p>
                                                <p className="font-medium text-gray-900">
                                                    {getCursoProp('hora_inicio')} - {getCursoProp('hora_fin')}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center bg-white p-3 rounded-lg shadow-xs border border-gray-100">
                                            <div className="bg-blue-100 p-2 rounded-full mr-3">
                                                <FaFileAlt className="text-blue-600" />
                                            </div>
                                            <div>
                                                <p className="text-sm text-gray-500">Folio</p>
                                                <p className="font-medium text-gray-900">{folio}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Tabla de alumnos */}
                                <div className="overflow-hidden rounded-xl border border-gray-200 shadow-sm">
                                    <div className="bg-[#002e6d] px-6 py-4 flex items-center justify-between">
                                        <div className="flex items-center">
                                            <FaUsers className="text-white mr-3 text-xl" />
                                            <h3 className="text-lg font-semibold text-white">Lista de Alumnos</h3>
                                        </div>
                                        <div className="text-white text-sm">
                                            Total: {alumnos.length} alumnos
                                        </div>
                                    </div>

                                    <div className="overflow-x-auto">
                                        <table className="min-w-full divide-y divide-gray-200">
                                            <thead className="bg-blue-50">
                                            <tr>
                                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-[#002e6d] uppercase tracking-wider">
                                                    <div className="flex items-center">
                                                        <FaListOl className="mr-2" />
                                                        No.
                                                    </div>
                                                </th>
                                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-[#002e6d] uppercase tracking-wider">
                                                    <div className="flex items-center">
                                                        <FaUser className="mr-2" />
                                                        Alumno
                                                    </div>
                                                </th>
                                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-[#002e6d] uppercase tracking-wider">
                                                    <div className="flex items-center">
                                                        <FaCheckCircle className="mr-2" />
                                                        Calificación
                                                    </div>
                                                </th>
                                            </tr>
                                            </thead>
                                            <tbody className="bg-white divide-y divide-gray-200">
                                            {isLoading ? (
                                                <tr>
                                                    <td colSpan={3} className="px-6 py-8 text-center">
                                                        <div className="flex justify-center">
                                                            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                            </svg>
                                                            <span>Cargando alumnos...</span>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ) : alumnos.length > 0 ? (
                                                alumnos.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((alumno, index) => {
                                                    const nombreFull = `${alumno.nombre} ${alumno.apellido}`;
                                                    const nota = califByNombre[nombreFull] ?? 'N/A';
                                                    return (
                                                        <tr key={alumno.id} className="hover:bg-blue-50 transition-colors">
                                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                                                {page * rowsPerPage + index + 1}
                                                            </td>
                                                            <td className="px-6 py-4 whitespace-nowrap">
                                                                <div className="flex items-center">
                                                                    <div className="flex-shrink-0 h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                                                                        <FaUser className="text-blue-600" />
                                                                    </div>
                                                                    <div className="text-sm font-medium text-gray-900">
                                                                        {nombreFull}
                                                                    </div>
                                                                </div>
                                                            </td>
                                                            <td className="px-6 py-4 whitespace-nowrap">
                                                                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${nota >= 6 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                                                        {nota}
                                                                    </span>
                                                            </td>
                                                        </tr>
                                                    );
                                                })
                                            ) : (
                                                <tr>
                                                    <td colSpan={3} className="px-6 py-8 text-center text-sm text-gray-500">
                                                        No hay alumnos inscritos en este curso
                                                    </td>
                                                </tr>
                                            )}
                                            </tbody>
                                        </table>
                                    </div>

                                    {/* Paginación */}
                                    {alumnos.length > 0 && (
                                        <div className="bg-gray-50 px-6 py-3 flex items-center justify-between border-t border-gray-200">
                                            <div className="flex-1 flex justify-between sm:hidden">
                                                <button
                                                    onClick={() => setPage(p => Math.max(0, p - 1))}
                                                    disabled={page === 0}
                                                    className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
                                                >
                                                    Anterior
                                                </button>
                                                <button
                                                    onClick={() => setPage(p => p + 1)}
                                                    disabled={page >= Math.ceil(alumnos.length / rowsPerPage) - 1}
                                                    className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
                                                >
                                                    Siguiente
                                                </button>
                                            </div>
                                            <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                                                <div>
                                                    <p className="text-sm text-gray-700">
                                                        Mostrando <span className="font-medium">{page * rowsPerPage + 1}</span> a <span className="font-medium">
                                                            {Math.min((page + 1) * rowsPerPage, alumnos.length)}
                                                        </span> de <span className="font-medium">{alumnos.length}</span> alumnos
                                                    </p>
                                                </div>
                                                <div>
                                                    <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                                                        <select
                                                            value={rowsPerPage}
                                                            onChange={(e) => {
                                                                setRowsPerPage(Number(e.target.value));
                                                                setPage(0);
                                                            }}
                                                            className="mr-4 border-gray-300 rounded text-sm"
                                                        >
                                                            {[5, 10, 25].map(size => (
                                                                <option key={size} value={size}>
                                                                    Mostrar {size}
                                                                </option>
                                                            ))}
                                                        </select>

                                                        <button
                                                            onClick={() => setPage(0)}
                                                            disabled={page === 0}
                                                            className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                                                        >
                                                            <span className="sr-only">Primera</span>
                                                            <FaAngleDoubleLeft className="h-4 w-4" />
                                                        </button>
                                                        <button
                                                            onClick={() => setPage(p => Math.max(0, p - 1))}
                                                            disabled={page === 0}
                                                            className="relative inline-flex items-center px-2 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                                                        >
                                                            <span className="sr-only">Anterior</span>
                                                            <FaAngleLeft className="h-4 w-4" />
                                                        </button>
                                                        <button
                                                            onClick={() => setPage(p => p + 1)}
                                                            disabled={page >= Math.ceil(alumnos.length / rowsPerPage) - 1}
                                                            className="relative inline-flex items-center px-2 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                                                        >
                                                            <span className="sr-only">Siguiente</span>
                                                            <FaAngleRight className="h-4 w-4" />
                                                        </button>
                                                        <button
                                                            onClick={() => setPage(Math.ceil(alumnos.length / rowsPerPage) - 1)}
                                                            disabled={page >= Math.ceil(alumnos.length / rowsPerPage) - 1}
                                                            className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                                                        >
                                                            <span className="sr-only">Última</span>
                                                            <FaAngleDoubleRight className="h-4 w-4" />
                                                        </button>
                                                    </nav>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Botón de descarga */}
                                <div className="flex justify-center">
                                    <button
                                        onClick={generarActaPDF}
                                        disabled={alumnos.length === 0}
                                        className="flex items-center px-8 py-4 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:from-green-700 hover:to-emerald-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        <FaFilePdf className="mr-3 text-xl" />
                                        <span className="font-semibold">Generar Acta en PDF</span>
                                        <FaPrint className="ml-3" />
                                    </button>
                                </div>
                            </div>
                        )}
                    </main>
                </div>

                {/* Notificación */}
                {notification && (
                    <div className={`fixed bottom-6 right-6 px-6 py-4 rounded-xl shadow-xl flex items-center ${notification.type === 'error' ? 'bg-red-100 border-l-4 border-red-500 text-red-700' : 'bg-green-100 border-l-4 border-green-500 text-green-700'} transform transition-all duration-300 ${notification ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'}`}>
                        {notification.type === 'error' ? (
                            <FaExclamationCircle className="mr-3 text-2xl" />
                        ) : (
                            <FaCheckCircle className="mr-3 text-2xl" />
                        )}
                        <div>
                            <p className="font-semibold">{notification.type === 'error' ? 'Error' : 'Éxito'}</p>
                            <p>{notification.message}</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ActaCalificaciones;
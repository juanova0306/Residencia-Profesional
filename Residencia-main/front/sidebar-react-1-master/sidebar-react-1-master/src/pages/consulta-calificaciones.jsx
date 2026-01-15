import React, { useState } from "react";
import axios from "axios";
import { jsPDF } from "jspdf";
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
    FaChalkboardTeacher
} from "react-icons/fa";
import { MdAssignment, MdGrade } from "react-icons/md";
import coordinacionLogo from "../assets/coordinacionLogo.jpg";
import logoIzquierdo from "../assets/sep.png";
import logoDerecho from "../assets/tecnm.png";

const CalificacionesBuscador = () => {
    const [numeroControl, setNumeroControl] = useState("");
    const [alumno, setAlumno] = useState(null);
    const [calificaciones, setCalificaciones] = useState([]);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [notification, setNotification] = useState(null);

    const showNotification = (type, message) => {
        setNotification({ type, message });
        setTimeout(() => setNotification(null), 5000);
    };

    const buscarCalificaciones = async () => {
        setError("");
        setAlumno(null);
        setCalificaciones([]);

        if (!numeroControl.trim()) {
            setError("Por favor ingresa un número de control.");
            showNotification('error', 'Debes ingresar un número de control');
            return;
        }

        try {
            setLoading(true);
            const alumnosRes = await axios.get("https://prueba22.pythonanywhere.com/api/alumnos/");
            const alumnoEncontrado = alumnosRes.data.find(
                (a) => a.no_control.trim().toLowerCase() === numeroControl.trim().toLowerCase()
            );

            if (!alumnoEncontrado) {
                setError("Alumno no encontrado.");
                showNotification('error', 'Alumno no encontrado');
                return;
            }

            setAlumno(alumnoEncontrado);

            const calificacionesRes = await axios.get("https://prueba22.pythonanywhere.com/api/calificaciones/");
            const calificacionesAlumno = calificacionesRes.data.filter((c) =>
                c.alumno.includes(alumnoEncontrado.no_control)
            );

            setCalificaciones(calificacionesAlumno);
            showNotification('success', 'Calificaciones encontradas');
        } catch (err) {
            console.error("ERROR:", err);
            setError("Ocurrió un error al buscar los datos.");
            showNotification('error', 'Error al buscar calificaciones');
        } finally {
            setLoading(false);
        }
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

    const generarBoletaPDF = () => {
        if (!alumno || calificaciones.length === 0) {
            showNotification('error', 'No hay datos para generar el PDF');
            return;
        }

        Promise.all([
            cargarImagen(logoIzquierdo),
            cargarImagen(logoDerecho),
            cargarImagen(coordinacionLogo),
        ])
            .then(([imgIzq, imgDer, imgMarca]) => {
                const doc = new jsPDF();

                // Encabezado con logos
                doc.addImage(imgIzq, "PNG", 15, 10, 30, 30);
                doc.addImage(imgDer, "PNG", 165, 10, 30, 30);

                // Marca de agua
                doc.addImage(imgMarca, "PNG", 30, 80, 150, 150, undefined, 'NONE', 0.2);

                let y = 45;
                const margenIzquierdo = 15;
                const margenDerecho = 195;

                // Título
                doc.setFont("helvetica", "bold");
                doc.setFontSize(18);
                doc.setTextColor(0, 46, 109); // Color #002e6d
                doc.text("Boleta de Calificaciones", 105, y, { align: "center" });
                y += 15;

                // Información del alumno
                doc.setFont("helvetica", "normal");
                doc.setFontSize(12);
                doc.setTextColor(0, 0, 0);
                doc.text(`Nombre del Alumno: ${alumno.nombre} ${alumno.apellido}`, margenIzquierdo, y);
                y += 7;
                doc.text(`Número de Control: ${alumno.no_control}`, margenIzquierdo, y);
                y += 15;

                // Encabezado de tabla
                doc.setFont("helvetica", "bold");
                doc.setFillColor(200, 200, 200);
                doc.rect(margenIzquierdo, y, margenDerecho - margenIzquierdo, 10, 'F');
                doc.text("Curso", margenIzquierdo + 2, y + 7);
                doc.text("Nota", margenIzquierdo + 40, y + 7);
                doc.text("Observación", margenIzquierdo + 60, y + 7);
                doc.text("Período", margenIzquierdo + 125, y + 7);
                y += 12;

                // Filas de calificaciones
                doc.setFont("helvetica", "normal");
                calificaciones.forEach((cal) => {
                    doc.rect(margenIzquierdo, y, margenDerecho - margenIzquierdo, 10);
                    doc.text(cal.curso, margenIzquierdo + 2, y + 7);
                    doc.text(cal.nota, margenIzquierdo + 45, y + 7, { align: "center" });
                    doc.text(cal.observacion, margenIzquierdo + 65, y + 7);
                    doc.text(cal.periodo, margenIzquierdo + 150, y + 7, { align: "right" });
                    y += 12;
                });

                // Pie de página
                y += 20;
                doc.setFontSize(10);
                doc.text("Este documento es generado automáticamente y no requiere firma.", margenIzquierdo, y);

                doc.save(`${alumno.no_control}_boleta_calificaciones.pdf`);
                showNotification('success', 'Boleta generada con éxito');
            })
            .catch((err) => {
                console.error("Error cargando imágenes", err);
                showNotification('error', 'Error al generar el PDF');
            });
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-blue-50 to-gray-100 py-8 px-4 sm:px-6 lg:px-8">
            <div className="max-w-5xl mx-auto">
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
                                Consulta de Calificaciones
                            </h1>
                            <p className="mt-2 text-gray-600 flex items-center justify-center">
                                <FaInfoCircle className="mr-2" />
                                Ingresa tu número de control para consultar tus calificaciones
                            </p>
                        </header>

                        {/* Buscador */}
                        <div className="mb-6 bg-gray-50 p-4 rounded-lg">
                            <div className="flex flex-col md:flex-row gap-4">
                                <div className="flex-1">
                                    <label htmlFor="numero-control" className="block text-sm font-medium text-gray-700 mb-2">
                                        <div className="flex items-center text-[#002e6d]">
                                            <FaIdCard className="mr-2 text-lg" />
                                            <span className="font-semibold">Número de Control:</span>
                                        </div>
                                    </label>
                                    <div className="relative">
                                        <input
                                            id="numero-control"
                                            type="text"
                                            className="mt-1 block w-full pl-12 pr-3 py-3 text-base border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#002e6d] focus:border-[#002e6d] sm:text-sm rounded-lg shadow-sm"
                                            value={numeroControl}
                                            onChange={(e) => setNumeroControl(e.target.value)}
                                            placeholder="Ejemplo: 19100000"
                                            onKeyPress={(e) => e.key === 'Enter' && buscarCalificaciones()}
                                        />
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <FaSearch className="text-gray-400 text-lg" />
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-end">
                                    <button
                                        onClick={buscarCalificaciones}
                                        disabled={loading}
                                        className="flex items-center px-6 py-3 bg-gradient-to-r from-[#002e6d] to-[#0066cc] text-white rounded-lg hover:from-[#001a3d] hover:to-[#004080] focus:outline-none focus:ring-2 focus:ring-[#002e6d] focus:ring-offset-2 transition-all shadow-md hover:shadow-lg"
                                    >
                                        {loading ? (
                                            <>
                                                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                </svg>
                                                Buscando...
                                            </>
                                        ) : (
                                            <>
                                                <FaSearch className="mr-3" />
                                                <span className="font-medium">Buscar Calificaciones</span>
                                            </>
                                        )}
                                    </button>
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

                        {alumno && (
                            <div className="space-y-8">
                                {/* Información del alumno */}
                                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-xl border border-blue-200 shadow-sm">
                                    <h3 className="text-xl font-semibold text-[#002e6d] mb-4 flex items-center">
                                        <FaUser className="mr-3" />
                                        Información del Alumno
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="flex items-center bg-white p-3 rounded-lg shadow-xs border border-gray-100">
                                            <div className="bg-blue-100 p-2 rounded-full mr-3">
                                                <FaUser className="text-blue-600" />
                                            </div>
                                            <div>
                                                <p className="text-sm text-gray-500">Nombre completo</p>
                                                <p className="font-medium text-gray-900">{alumno.nombre} {alumno.apellido}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center bg-white p-3 rounded-lg shadow-xs border border-gray-100">
                                            <div className="bg-blue-100 p-2 rounded-full mr-3">
                                                <FaIdCard className="text-blue-600" />
                                            </div>
                                            <div>
                                                <p className="text-sm text-gray-500">Número de control</p>
                                                <p className="font-medium text-gray-900">{alumno.no_control}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Tabla de calificaciones */}
                                <div className="overflow-hidden rounded-xl border border-gray-200 shadow-sm">
                                    <div className="bg-[#002e6d] px-6 py-4 flex items-center">
                                        <FaBook className="text-white mr-3 text-xl" />
                                        <h3 className="text-lg font-semibold text-white">Calificaciones</h3>
                                    </div>
                                    <table className="min-w-full divide-y divide-gray-200">
                                        <thead className="bg-blue-50">
                                        <tr>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-[#002e6d] uppercase tracking-wider">
                                                <div className="flex items-center">
                                                    <MdAssignment className="mr-2" />
                                                    Curso
                                                </div>
                                            </th>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-[#002e6d] uppercase tracking-wider">
                                                <div className="flex items-center">
                                                    <MdGrade className="mr-2" />
                                                    Nota
                                                </div>
                                            </th>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-[#002e6d] uppercase tracking-wider">
                                                <div className="flex items-center">
                                                    <FaFileAlt className="mr-2" />
                                                    Observación
                                                </div>
                                            </th>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-[#002e6d] uppercase tracking-wider">
                                                <div className="flex items-center">
                                                    <FaCalendarAlt className="mr-2" />
                                                    Período
                                                </div>
                                            </th>
                                        </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-gray-200">
                                        {calificaciones.map((cal) => (
                                            <tr key={cal.id} className="hover:bg-blue-50 transition-colors">
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex items-center">
                                                        <div className="flex-shrink-0 h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                                                            <FaChalkboardTeacher className="text-blue-600" />
                                                        </div>
                                                        <div>
                                                            <div className="text-sm font-medium text-gray-900">{cal.curso}</div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className={`text-sm px-3 py-1 rounded-full inline-flex items-center ${parseFloat(cal.nota) >= 6 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                                        {parseFloat(cal.nota) >= 6 ? (
                                                            <FaCheckCircle className="mr-1" />
                                                        ) : (
                                                            <FaExclamationCircle className="mr-1" />
                                                        )}
                                                        {cal.nota}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                                    {cal.observacion}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                                    <div className="flex items-center">
                                                        <FaCalendarAlt className="mr-2 text-gray-400" />
                                                        {cal.periodo}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                        </tbody>
                                    </table>
                                </div>

                                {/* Botón de descarga */}
                                <div className="flex justify-center">
                                    <button
                                        onClick={generarBoletaPDF}
                                        className="flex items-center px-8 py-4 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:from-green-700 hover:to-emerald-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-all shadow-lg hover:shadow-xl"
                                    >
                                        <FaFilePdf className="mr-3 text-xl" />
                                        <span className="font-semibold">Descargar Boleta en PDF</span>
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

export default CalificacionesBuscador;
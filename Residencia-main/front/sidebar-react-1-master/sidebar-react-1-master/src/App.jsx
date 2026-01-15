import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Registro_periodo from "./pages/Registro_periodo.jsx";
import Home from "./pages/home.jsx";
import Docente from "./pages/Registro_docente.jsx";
import Curso from "./pages/Registro_curso.jsx";
import RegistroAlumno from "./pages/Registro-alumno.jsx";
import Calificaciones from "./pages/Registro-calificaciones.jsx";
import Search from "./pages/CursoSearch.jsx";
import ListadoPeriodo from "./pages/listado-periodos.jsx";
import ListadoCurso from "./pages/listado-curso.jsx";
import ListadoAlumnos from "./pages/listado-alumnos.jsx";
import ListadoDocentes from "./pages/listado-docentes.jsx";
import ActaCalificaciones from "./pages/acta_calificaciones.jsx";
import CalificacionesBuscador from "./pages/consulta-calificaciones.jsx";
import UploadExcelCursos from "./pages/Excel_curso.jsx";
import UploadExcelForm from "./pages/Excel_estudiantes.jsx";
import UploadExcelNotas from "./pages/Excel_calificaciones.jsx";
import FileUpload from "./pages/documentos.jsx";
import Login from "../src/pages/Login.jsx";


function App() {
    const [isOpen, setIsOpen] = useState(true);

    return (
        <Router>
            <Routes>
                {/* Ruta pública */}
                <Route path="/login" element={<Login />} />

                {/* Ruta por defecto redirige a login */}
                <Route path="/" element={<Navigate to="/login" />} />

                {/* Rutas protegidas */}
                <Route
                    path="/*"
                    element={

                            <div className="h-screen flex bg-[#F3F5F7] px-3 py-4">
                                <Sidebar isOpen={isOpen} setIsOpen={setIsOpen} />
                                <div className="p-6 flex-1 overflow-y-auto">
                                    <Routes>
                                        <Route path="/home" element={<Home />} />
                                        <Route path="/Registro_periodo" element={<Registro_periodo />} />
                                        <Route path="/Registro_docente" element={<Docente />} />
                                        <Route path="/Registro_curso" element={<Curso />} />
                                        <Route path="/Registro_alumno" element={<RegistroAlumno />} />
                                        <Route path="/CursoSearch" element={<Search />} />
                                        <Route path="/Registro-calificaciones/:cursoId" element={<Calificaciones />} />
                                        <Route path="/listado-periodos" element={<ListadoPeriodo />} />
                                        <Route path="/listado-curso" element={<ListadoCurso />} />
                                        <Route path="/listado-alumnos" element={<ListadoAlumnos />} />
                                        <Route path="/listado-docentes" element={<ListadoDocentes />} />
                                        <Route path="/acta_calificaciones" element={<ActaCalificaciones />} />
                                        <Route path="/consulta-calificaciones" element={<CalificacionesBuscador />} />
                                        <Route path="/Excel-cursos" element={<UploadExcelCursos />} />
                                        <Route path="/Excel_estudiantes" element={<UploadExcelForm />} />
                                        <Route path="/Excel-calificaciones" element={<UploadExcelNotas />} />
                                        <Route path="/documentos" element={<FileUpload />} />
                                    </Routes>
                                </div>
                            </div>

                    }
                />
            </Routes>
        </Router>
    );
}

export default App;

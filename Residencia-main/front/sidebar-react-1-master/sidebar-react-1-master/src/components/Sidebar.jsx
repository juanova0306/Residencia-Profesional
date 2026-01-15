import { Link } from 'react-router-dom';
import {
  ChevronDown, Home, Menu, X, LogOut,
  BookOpen, ClipboardList, FileText,
  FileSpreadsheet, FileArchive, Users,
  Calendar, Book, GraduationCap, FileSearch
} from 'lucide-react';
import { useState } from 'react';

const Sidebar = ({ isOpen, setIsOpen }) => {
  const [activeDropdown, setActiveDropdown] = useState('');

  const navItems = [
    {
      title: 'Inicio',
      icon: Home,
      hasDropdown: false,
      path: '/home'
    },
    {
      title: 'Registros',
      icon: BookOpen,
      hasDropdown: true,
      dropdownItems: [
        { name: 'Períodos Escolares', icon: Calendar, path: '/Registro_periodo' },
        { name: 'Docentes', icon: GraduationCap, path: '/Registro_docente' },
        { name: 'Cursos', icon: Book, path: '/Registro_curso' },
        { name: 'Estudiantes', icon: Users, path: '/Registro_alumno' },
        { name: 'Calificaciones', icon: FileText, path: '/CursoSearch' },
      ]
    },
    {
      title: 'Listados',
      icon: ClipboardList,
      hasDropdown: true,
      dropdownItems: [
        { name: 'Períodos Escolares', icon: Calendar, path: '/listado-periodos' },
        { name: 'Cursos', icon: Book, path: '/listado-curso' },
        { name: 'Estudiantes', icon: Users, path: '/listado-alumnos' },
        { name: 'Docentes', icon: GraduationCap, path: '/listado-docentes' }
      ]
    },
    {
      title: 'Calificaciones',
      icon: FileText,
      hasDropdown: true,
      dropdownItems: [
        { name: 'Consulta', icon: FileSearch, path: '/consulta-calificaciones' },
        { name: 'Actas', icon: FileText, path: '/acta_calificaciones' },
      ]
    },
    {
      title: 'Archivos Excel',
      icon: FileSpreadsheet,
      hasDropdown: true,
      dropdownItems: [
        { name: 'Cursos', icon: Book, path: '/Excel-cursos' },
        { name: 'Estudiantes', icon: Users, path: '/Excel_estudiantes' },
        { name: 'Calificaciones', icon: FileText, path: '/Excel-calificaciones' }
      ]
    },
    {
      title: 'Documentos',
      icon: FileArchive,
      hasDropdown: false,
      path: '/documentos'
    }
  ];

  return (
      <div className={`bg-gradient-to-r from-[#001a3d] to-[#1a5cb0] text-white transition-all duration-300 ease-in-out text-sm border-2 rounded-md flex flex-col h-full ${isOpen ? 'w-64' : 'w-16'}`}>
        {/* Header */}
        <div className="p-4 flex justify-between items-center">
          <h1 className={`font-bold overflow-hidden transition-all duration-300 text-base text-nowrap text-white ${isOpen ? 'opacity-100' : 'opacity-0'}`}>
            Coordinación De<br/>
            Lenguas Extranjeras<br/>
          </h1>
          <button
              onClick={() => setIsOpen(!isOpen)}
              className="hover:bg-white/10 p-2 rounded-lg flex-none"
          >
            {isOpen ?
                <X size={20} strokeWidth={1.5} color="white" className="flex-none" /> :
                <Menu size={20} strokeWidth={1.5} color="white" className="flex-none" />
            }
          </button>
        </div>

        {/* Navigation Menu */}
        <nav className="mt-6 flex-1 overflow-y-auto">
          {navItems.map((item) => (
              <div key={item.title}>
                {item.hasDropdown ? (
                    <>
                      <div
                          className="px-4 py-3 hover:bg-white/10 cursor-pointer flex items-center justify-between"
                          onClick={() => isOpen && setActiveDropdown(activeDropdown === item.title ? '' : item.title)}
                      >
                        <div className="flex items-center">
                          <item.icon
                              size={20}
                              strokeWidth={1.5}
                              color="white"
                              className="flex-none"
                          />
                          <span className={`ml-4 whitespace-nowrap overflow-hidden transition-all duration-300 ${isOpen ? 'w-32 opacity-100' : 'w-0 opacity-0'}`}>
                      {item.title}
                    </span>
                        </div>
                        {isOpen && (
                            <ChevronDown
                                size={16}
                                strokeWidth={1.5}
                                color="white"
                                className={`flex-none transition-transform duration-200 ${activeDropdown === item.title ? 'rotate-180' : ''}`}
                            />
                        )}
                      </div>

                      {isOpen && activeDropdown === item.title && (
                          <div className="bg-white/10 overflow-hidden transition-all duration-200">
                            {item.dropdownItems.map((dropdownItem) => (
                                <Link
                                    key={dropdownItem.path}
                                    to={dropdownItem.path}
                                    className="block px-11 py-2 hover:bg-white/5 cursor-pointer text-sm text-white flex items-center"
                                >
                                  <dropdownItem.icon
                                      size={16}
                                      strokeWidth={1.5}
                                      color="white"
                                      className="flex-none mr-2"
                                  />
                                  {dropdownItem.name}
                                </Link>
                            ))}
                          </div>
                      )}
                    </>
                ) : (
                    <Link
                        to={item.path}
                        className="px-4 py-3 hover:bg-white/10 cursor-pointer flex items-center"
                    >
                      <item.icon
                          size={20}
                          strokeWidth={1.5}
                          color="white"
                          className="flex-none"
                      />
                      <span className={`ml-4 whitespace-nowrap overflow-hidden transition-all duration-300 ${isOpen ? 'w-32 opacity-100' : 'w-0 opacity-0'}`}>
                  {item.title}
                </span>
                    </Link>
                )}
              </div>
          ))}
        </nav>

        {/* Logout Button */}
        <div className="mt-auto p-4">
          <button
              onClick={() => {
                localStorage.removeItem('auth');
                window.location.href = '/login';
              }}
              className={`
            w-full flex items-center justify-center
            py-2 rounded transition-all duration-300
            bg-red-500 hover:bg-red-600 text-white
            ${isOpen ? 'px-4' : 'px-2'}
          `}
          >
            <div className="flex items-center">
              <LogOut
                  size={18}
                  color="white"
                  className={`flex-none ${isOpen ? 'mr-2' : 'mr-0'}`}
              />
              <span className={`
              whitespace-nowrap overflow-hidden transition-all duration-300
              ${isOpen ? 'opacity-100 w-auto' : 'opacity-0 w-0'}
            `}>
              Cerrar sesión
            </span>
            </div>
          </button>
        </div>
      </div>
  );
};

export default Sidebar;
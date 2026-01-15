import React, { useState } from "react";
import * as XLSX from "xlsx";
import {
    ArrowUpTrayIcon,
    DocumentArrowUpIcon,
    CheckCircleIcon,
    XCircleIcon,
    ArrowPathIcon,
    TableCellsIcon,
    InformationCircleIcon
} from "@heroicons/react/24/outline";

export default function UploadExcelCursos() {
    const [cursos, setCursos] = useState([]);
    const [responses, setResponses] = useState([]);
    const [isLoading, setIsLoading] = useState(false);

    const getAuthToken = () => {
        return localStorage.getItem("authToken");
    };

    const processExcelData = (data) => {
        return data.map(curso => {
            const processed = {...curso};

            processed.id_periodo = parseInt(curso.periodo) || 0;
            processed.id_docente = parseInt(curso.docente) || 0;

            const convertTime = (excelTime) => {
                if (!excelTime) return null;
                if (typeof excelTime === 'string') return excelTime;

                try {
                    const date = new Date(excelTime);
                    return date.toTimeString().split(' ')[0];
                } catch (e) {
                    return null;
                }
            };

            processed.hora_inicio = convertTime(curso.hora_inicio);
            processed.hora_fin = convertTime(curso.hora_fin);

            delete processed.periodo;
            delete processed.docente;

            return processed;
        });
    };

    const handleFileUpload = (event) => {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();

        reader.onload = (e) => {
            const data = new Uint8Array(e.target.result);
            const workbook = XLSX.read(data, { type: "array" });
            const sheetName = workbook.SheetNames[0];
            const sheet = workbook.Sheets[sheetName];
            let parsedData = XLSX.utils.sheet_to_json(sheet, { defval: "" });

            setCursos(processExcelData(parsedData));
        };

        reader.readAsArrayBuffer(file);
    };

    const handleSubmit = async () => {
        setIsLoading(true);
        const apiUrl = "https://prueba22.pythonanywhere.com/api/cursos/";
        const token = getAuthToken();
        const newResponses = [];

        const headers = {
            "Content-Type": "application/json",
            ...(token && { "Authorization": `Token ${token}` })
        };

        for (const [index, curso] of cursos.entries()) {
            try {
                if (!curso.id_periodo || !curso.id_docente) {
                    throw new Error("Faltan campos requeridos");
                }

                const response = await fetch(apiUrl, {
                    method: "POST",
                    headers,
                    body: JSON.stringify(curso),
                });

                const result = await response.json();
                newResponses.push({
                    row: index + 2,
                    status: response.ok,
                    result: response.ok ? "Registro creado" : result
                });

                if (!response.ok) throw new Error(result);

            } catch (error) {
                newResponses.push({
                    row: index + 2,
                    status: false,
                    result: error.message || "Error de conexión"
                });
            }
        }

        setResponses(newResponses);
        setIsLoading(false);
    };

    return (
        <div className="p-6 max-w-4xl mx-auto bg-white rounded-xl shadow-md">
            <div className="flex items-center mb-6">
                <DocumentArrowUpIcon className="h-8 w-8 text-indigo-600 mr-3" />
                <h2 className="text-2xl font-bold text-gray-800">Carga Masiva de Cursos</h2>
            </div>

            <div className="mb-8 p-6 border-2 border-dashed border-gray-300 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors">
                <label className="flex flex-col items-center justify-center cursor-pointer">
                    <div className="flex flex-col items-center">
                        <ArrowUpTrayIcon className="h-10 w-10 text-indigo-500 mb-3" />
                        <p className="text-lg font-medium text-gray-700">Selecciona tu archivo Excel</p>
                        <p className="text-sm text-gray-500 mt-1">Formatos soportados: .xlsx, .xls</p>
                    </div>
                    <input
                        type="file"
                        accept=".xlsx, .xls"
                        onChange={handleFileUpload}
                        className="hidden"
                        disabled={isLoading}
                    />
                </label>
            </div>

            {cursos.length > 0 && (
                <>
                    <div className="mb-6 flex items-center">
                        <TableCellsIcon className="h-5 w-5 text-gray-600 mr-2" />
                        <h3 className="text-lg font-semibold text-gray-700">Vista previa de datos</h3>
                    </div>

                    <div className="overflow-x-auto rounded-lg shadow-sm border border-gray-200 mb-6">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-100">
                            <tr>
                                {Object.keys(cursos[0]).map((key) => (
                                    <th
                                        key={key}
                                        className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                    >
                                        {key}
                                    </th>
                                ))}
                            </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                            {cursos.slice(0, 5).map((curso, index) => (
                                <tr key={index} className="hover:bg-gray-50">
                                    {Object.values(curso).map((value, i) => (
                                        <td key={i} className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                                            <input
                                                type="text"
                                                className="w-full px-2 py-1 border border-gray-300 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                                                value={value}
                                                onChange={(e) => {
                                                    const newCursos = [...cursos];
                                                    newCursos[index][Object.keys(curso)[i]] = e.target.value;
                                                    setCursos(newCursos);
                                                }}
                                                disabled={isLoading}
                                            />
                                        </td>
                                    ))}
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="flex justify-between items-center mb-6">
                        <div className="flex items-center text-sm text-gray-500">
                            <InformationCircleIcon className="h-4 w-4 mr-1" />
                            <span>{cursos.length} registros listos para importar</span>
                        </div>
                        <button
                            onClick={handleSubmit}
                            disabled={isLoading}
                            className={`inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white ${
                                isLoading
                                    ? 'bg-indigo-400 cursor-not-allowed'
                                    : 'bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500'
                            }`}
                        >
                            {isLoading ? (
                                <>
                                    <ArrowPathIcon className="animate-spin -ml-1 mr-2 h-4 w-4" />
                                    Procesando...
                                </>
                            ) : (
                                'Iniciar Importación'
                            )}
                        </button>
                    </div>
                </>
            )}

            {responses.length > 0 && (
                <div className="mt-6">
                    <h3 className="text-lg font-semibold text-gray-700 mb-3 flex items-center">
                        <InformationCircleIcon className="h-5 w-5 text-gray-600 mr-2" />
                        Resultados de la importación
                    </h3>
                    <div className="space-y-3">
                        {responses.map((res, idx) => (
                            <div
                                key={idx}
                                className={`p-3 rounded-md flex items-start ${
                                    res.status ? 'bg-green-50' : 'bg-red-50'
                                }`}
                            >
                                {res.status ? (
                                    <CheckCircleIcon className="h-5 w-5 text-green-500 mr-2 mt-0.5" />
                                ) : (
                                    <XCircleIcon className="h-5 w-5 text-red-500 mr-2 mt-0.5" />
                                )}
                                <div>
                                    <p className={`text-sm font-medium ${
                                        res.status ? 'text-green-800' : 'text-red-800'
                                    }`}>
                                        Fila {res.row}: {res.status ? 'Registro creado exitosamente' : 'Error al procesar'}
                                    </p>
                                    {!res.status && (
                                        <p className="text-xs mt-1 text-red-600">{typeof res.result === 'object' ? JSON.stringify(res.result) : res.result}</p>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
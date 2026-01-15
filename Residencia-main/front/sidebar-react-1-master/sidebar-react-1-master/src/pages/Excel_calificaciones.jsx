import React, { useState } from "react";
import * as XLSX from "xlsx";


export default function UploadExcelNotas() {
    const [notas, setNotas] = useState([]);
    const [responses, setResponses] = useState([]);

    // Manejar la carga del archivo Excel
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

            setNotas(parsedData);
        };

        reader.readAsArrayBuffer(file);
    };

    // Enviar los datos a la API
    const handleSubmit = async () => {
        const apiUrl = "https://prueba22.pythonanywhere.com/api/notas/";
        const newResponses = [];

        for (const nota of notas) {
            try {
                const response = await fetch(apiUrl, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(nota),
                });
                const result = await response.json();
                newResponses.push({ nota, status: response.ok, result });
            } catch (error) {
                newResponses.push({ nota, status: false, result: error.message });
            }
        }

        setResponses(newResponses);
    };

    return (
        <div className="p-4 max-w-xl mx-auto">
            <h2 className="text-lg font-semibold mb-4">Subir Excel de Notas</h2>
            <input
                type="file"
                accept=".xlsx, .xls"
                onChange={handleFileUpload}
                className="mb-4"
            />
            {notas.length > 0 && (
                <table className="table-auto w-full border-collapse border border-gray-300">
                    <thead>
                    <tr className="bg-gray-200">
                        {Object.keys(notas[0]).map((key) => (
                            <th key={key} className="border p-2">{key}</th>
                        ))}
                    </tr>
                    </thead>
                    <tbody>
                    {notas.map((nota, index) => (
                        <tr key={index} className="border">
                            {Object.values(nota).map((value, i) => (
                                <td key={i} className="border p-2">
                                    <input
                                        type="text"
                                        className="w-full p-1 border rounded"
                                        value={value}
                                        onChange={(e) => {
                                            const newNotas = [...notas];
                                            newNotas[index][Object.keys(nota)[i]] = e.target.value;
                                            setNotas(newNotas);
                                        }}
                                    />
                                </td>
                            ))}
                        </tr>
                    ))}
                    </tbody>
                </table>
            )}
            {notas.length > 0 && (
                <button
                    onClick={handleSubmit}
                    className="mt-4 px-4 py-2 bg-blue-600 text-white rounded"
                >
                    Enviar a la API
                </button>
            )}
            {responses.length > 0 && (
                <div className="mt-4">
                    <h3 className="text-md font-semibold">Resultados:</h3>
                    {responses.map((res, idx) => (
                        <p key={idx} className={res.status ? "text-green-600" : "text-red-600"}>
                            {res.status ? "✔ Éxito" : "✖ Error"}: {JSON.stringify(res.result)}
                        </p>
                    ))}
                </div>
            )}
        </div>
    );
}

import React, { useState, useEffect } from "react";
import "../styles/documentos.css";


export default function FileUpload() {
    const [file, setFile] = useState(null);
    const [fileName, setFileName] = useState("");
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("");
    const [fileList, setFileList] = useState([]);
    const [isLoading, setIsLoading] = useState(false);

    const API_URL = "https://prueba22.pythonanywhere.com/api/documento/";

    const fetchFiles = async () => {
        setIsLoading(true);
        try {
            const response = await fetch(API_URL);
            if (response.ok) {
                const data = await response.json();
                setFileList(data);
            } else {
                showNotification("Error al cargar la lista de archivos.", "error");
            }
        } catch (error) {
            showNotification("Error en la conexión con el servidor.", "error");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchFiles();
    }, []);

    const handleFileChange = (event) => {
        const selectedFile = event.target.files[0];
        if (selectedFile) {
            setFile(selectedFile);
            setFileName(selectedFile.name);
            setMessage("");
        }
    };

    const handleUpload = async () => {
        if (!file) {
            showNotification("Por favor, selecciona un archivo.", "error");
            return;
        }

        setIsLoading(true);
        const formData = new FormData();
        formData.append("archivo", file);
        formData.append("nombre", file.name);

        try {
            const response = await fetch(API_URL, {
                method: "POST",
                body: formData,
            });

            if (response.ok) {
                showNotification("¡Archivo subido con éxito!", "success");
                setFile(null);
                setFileName("");
                fetchFiles();
            } else {
                showNotification("Error al subir el archivo.", "error");
            }
        } catch (error) {
            showNotification("Error en la conexión con el servidor.", "error");
        } finally {
            setIsLoading(false);
        }
    };

    const handleDeleteFile = async (id) => {
        const confirmDelete = window.confirm("¿Estás seguro de que deseas eliminar este archivo?");
        if (!confirmDelete) return;

        try {
            const response = await fetch(`${API_URL}${id}/`, {
                method: "DELETE",
            });

            if (response.ok) {
                showNotification("Archivo eliminado con éxito.", "success");
                fetchFiles();
            } else {
                showNotification("Error al eliminar el archivo.", "error");
            }
        } catch (error) {
            showNotification("No se pudo eliminar el archivo.", "error");
        }
    };

    const showNotification = (msg, type) => {
        setMessage(msg);
        setMessageType(type);
        setTimeout(() => {
            setMessage("");
            setMessageType("");
        }, 4000);
    };

    return (
        <div className="documents-page-body">

            {message && (
                <div className={`periodo-notification periodo-notification--${messageType}`}>
                    {message}
                </div>
            )}

            <div className="documents-main-container">
                <div className="documents-upload-section">
                    <h2 className="documents-section-title">Subir Documento</h2>
                    <div className="documents-file-input-container">
                        <label className="documents-file-input-label">
                            <span className="documents-file-icon">📁</span> Seleccionar archivo
                            <input
                                type="file"
                                onChange={handleFileChange}
                                className="documents-file-input"
                            />
                        </label>
                        <span className="documents-file-name">
                            {fileName || "Ningún archivo seleccionado"}
                        </span>
                    </div>
                    <button
                        className="documents-upload-button"
                        onClick={handleUpload}
                        disabled={isLoading || !file}
                    >
                        {isLoading ? "Subiendo..." : "Subir Documento"}
                    </button>
                </div>

                <div className="documents-list-section">
                    <h2 className="documents-section-title">Documentos Disponibles</h2>
                    {isLoading && fileList.length === 0 ? (
                        <p className="documents-loading">Cargando documentos...</p>
                    ) : fileList.length > 0 ? (
                        <ul className="documents-list">
                            {fileList.map((file) => (
                                <li key={file.id} className="documents-list-item">
                                    <a
                                        href={file.archivo}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="documents-file-link"
                                    >
                                        {file.nombre || file.archivo.split("/").pop()}
                                    </a>
                                    <button
                                        className="documents-delete-button"
                                        onClick={() => handleDeleteFile(file.id)}
                                        title="Eliminar archivo"
                                    >
                                        🗑️
                                    </button>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="documents-empty">No hay documentos disponibles</p>
                    )}
                </div>
            </div>
        </div>
    );
}

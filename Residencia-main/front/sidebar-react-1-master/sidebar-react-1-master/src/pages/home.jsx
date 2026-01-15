import React, { useEffect } from "react";
import CoordinacionLogo from "../assets/coordinacionLogo.jpg";

function Home() {
    // Efecto para cambiar el título al cargar la página
    useEffect(() => {
        document.title = "Coordinación de Lenguas Extranjeras";
    }, []);

    return (
        <div className="flex-1 transition-all duration-300 bg-[#F3F5F7] px-3 h-full overflow-hidden">
            <div className="bg-white border-2 rounded-md border-[rgba(0,0,0,0.08)] h-full p-6 shadow-sm flex flex-col items-center justify-center">
                {/* Contenido principal */}
                <main className="flex-1 p-6 md:p-10">
                    <div className="flex flex-col items-center justify-center text-center space-y-8">
                        <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-6">
                            Bienvenido al Sistema de Gestión
                        </h1>

                        <div className="max-w-md w-full">
                            <img
                                src={CoordinacionLogo}
                                alt="Coordinación de Lenguas Extranjeras"
                                className="w-full h-auto rounded-lg shadow-lg object-cover transition-transform duration-300 hover:scale-105"
                            />
                        </div>

                        <p className="text-lg text-gray-600 mt-4">
                            Coordinación de Lenguas Extranjeras
                        </p>
                    </div>
                </main>
            </div>
        </div>
    );
}

export default Home;
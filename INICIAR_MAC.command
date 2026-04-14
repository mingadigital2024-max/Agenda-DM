#!/bin/bash
clear
cd "$(dirname "$0")"
echo "======================================"
echo "    Iniciando Servidor Agenda.MD      "
echo "======================================"

if [ ! -d "node_modules" ]; then
    echo "Configurando entorno local (Primera vez)..."
    npm install
fi

echo "Abriendo Interfaz en navegador por defecto..."
npm run dev -- --open

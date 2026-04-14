@echo off
title Agenda.MD - Servidor Local
echo ======================================
echo     Iniciando Servidor Agenda.MD      
echo ======================================

if not exist node_modules (
    echo Instalando dependencias requeridas la primera vez...
    call npm install
)

echo Abriendo Sistema en tu Navegador predeterminado...
call npm run dev -- --open
pause

@echo off
chcp 65001 >nul
title Popote
cd /d "%~dp0"
python lancer.py
if errorlevel 1 pause

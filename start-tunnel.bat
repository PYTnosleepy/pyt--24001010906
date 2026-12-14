@echo off
rem 姓名：潘一天 | 学号：24001010906 | 时间：2026-12-14 | 大模型：deepseek-flash
rem 一键开启临时公网隧道，并自动把地址写入前端配置、推送 GitHub Pages
chcp 65001 >nul
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0start-tunnel.ps1"
pause

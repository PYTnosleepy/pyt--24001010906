@echo off
rem 姓名：潘一天 | 学号：24001010906 | 时间：2026-12-14 | 大模型：deepseek-flash
rem 一键启动本地演示：检查 MySQL -> 启动后端(906) -> 打开浏览器
chcp 65001 >nul
setlocal
cd /d "%~dp0backend"

sc query MySQL84 | findstr /i "RUNNING" >nul
if errorlevel 1 (
  echo [提示] MySQL84 服务未运行，正在尝试启动...
  net start MySQL84
)

if not exist node_modules (
  echo [提示] 首次运行，正在安装依赖，请稍候...
  call npm install
)

if not exist .env (
  echo [提示] 缺少 backend\.env，请按 README 第四节创建后重试。
  pause
  exit /b 1
)

netstat -ano | findstr ":906 " | findstr "LISTENING" >nul
if errorlevel 1 (
  echo [启动] 正在启动后端 http://localhost:906 ...
  start "轻禾后端（关闭此窗口即停止服务）" cmd /k "node app.js"
  timeout /t 3 /nobreak >nul
) else (
  echo [提示] 后端已在 906 端口运行，直接打开页面。
)

start "" "http://localhost:906/index.html"
echo [完成] 演示账号：管理员 panyitian / admin123，普通用户 chenxiaoyu / 123456
timeout /t 4 /nobreak >nul
exit /b 0

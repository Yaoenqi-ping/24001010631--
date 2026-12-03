@echo off
REM 姓名：药恩祈 | 学号：24001010631 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
chcp 65001 >nul
title 网易云音乐页面的制作与模仿 - 后端服务 (端口 9631)

cd /d "%~dp0backend"

if not exist node_modules (
    echo 未检测到后端依赖，正在安装...
    call cnpm i
    if errorlevel 1 (
        echo cnpm 安装失败，改用 npm 安装...
        call npm i
    )
)

echo 正在启动后端服务：http://localhost:9631/index.html
start "" http://localhost:9631/index.html
node app.js

pause

@echo off
chcp 65001 >nul
echo ========================================
echo    EvalScope 模型测评工具启动器
echo ========================================
echo.

echo 正在检查 Python 环境...
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ 错误：未找到 Python 环境
    echo 请先安装 Python 3.6 或更高版本
    echo 下载地址：https://www.python.org/downloads/
    pause
    exit /b 1
)

echo ✅ Python 环境已检查
echo.

echo 正在启动 Web 服务器...
echo 服务器地址：http://localhost:8000
echo.

python demo.py

pause
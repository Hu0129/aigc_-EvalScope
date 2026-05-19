#!/usr/bin/env python3
"""
EvalScope 测评工具演示脚本
用于快速启动 Web 服务器
"""

import http.server
import socketserver
import webbrowser
import os
import sys
from pathlib import Path

def main():
    # 获取脚本所在目录
    web_dir = Path(__file__).parent

    print("=" * 60)
    print("🚀 EvalScope 模型测评工具")
    print("=" * 60)
    print(f"Web 目录: {web_dir}")
    print("\n正在启动本地服务器...")
    print("服务器地址: http://localhost:8000")
    print("\n提示:")
    print("1. 打开浏览器访问 http://localhost:8000")
    print("2. 如果看到界面，说明部署成功！")
    print("3. 按 Ctrl+C 停止服务器")
    print("-" * 60)

    # 尝试自动打开浏览器
    try:
        webbrowser.open("http://localhost:8000")
    except:
        print("无法自动打开浏览器，请手动访问 http://localhost:8000")

    # 启动 HTTP 服务器
    os.chdir(web_dir)
    with socketserver.TCPServer(("", 8000), http.server.SimpleHTTPRequestHandler) as httpd:
        print("服务器已启动，按 Ctrl+C 停止...")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\n服务器已停止")

if __name__ == "__main__":
    main()
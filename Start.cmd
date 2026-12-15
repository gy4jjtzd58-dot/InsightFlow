@echo off
cd /d "%~dp0"
title InsightFlow 5
echo Keep this window open. Press Ctrl+C to exit.
python serve.py
if errorlevel 1 pause

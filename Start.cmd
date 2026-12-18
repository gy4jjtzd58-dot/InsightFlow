@echo off
cd /d "%~dp0"
title InsightFlow Dawn 6.4
echo Keep this window open. Press Ctrl+C to exit.
python serve.py
if errorlevel 1 pause

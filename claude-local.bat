@echo off
set ANTHROPIC_BASE_URL=http://localhost:11434/v1
set ANTHROPIC_API_KEY=ollama
echo [LOCAL] Lancement de Claude Code avec le modele local...
claude --model qwen2.5-coder:7b
pause

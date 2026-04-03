# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Påskerebus** — A web-based Easter puzzle/hunt for 3 children (ages 11, 10, 7). Children log in with their first name and a 4-digit PIN, then complete sequential tasks together. All children must finish a task before anyone can advance to the next one. Parents monitor and approve submissions via an admin portal.

Full spec with wireframes: `SPECS.md`

## Status

This project is in the specification phase. No tech stack, build system, or code has been established yet. The wireframe images (`image.png` through `image-5.png`) show the intended UI.

## Key Requirements

- **Synchronized progression**: All 3 children must complete a task before the group advances
- **Real-time waiting screen**: Shows which children are done and who is still working
- **Task types**: Profile photo capture, multiple choice, text input, photo proof submission
- **Admin portal**: Parents approve photo/video submissions and monitor progress
- **Target devices**: iPad and Android tablets (responsive, touch-friendly)
- **Persistent state**: A child's progress must survive closing and reopening the browser
- **Language**: Norwegian (all UI text)

## Git Conventions

All commits should use a single-line message: `git commit -m "beskrivelse"`

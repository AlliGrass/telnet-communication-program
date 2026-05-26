# Telnet Communication Program
I was tasked to create a simple program that could achieve the following:
- A page with buttons that send bytes of data across a telnet connection
- Receive a response from the telnet connection
- Dynamically alter the UI of the program based on the response received (when a returning byte indicates a different button should be highlight, it will hightlight that button instead)

## Tech Stack
Framework: Tauri

Frontend: Typescript

Backend: Rust

Tools: Tokio

## Purpose
A lot of the functions are tailored towards a specific purpose, and thus has not been heavily tested for cases where certain conditions do/don't apply.
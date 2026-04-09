# NovaShift — Futuristic Time Machine

NovaShift is a high-fidelity, interactive "time machine" web application prototype built using modern HTML5, CSS3, and JavaScript. The project was designed with a strict adherence to Human-Computer Interaction (HCI) principles, delivering a clean, modern, and minimal aesthetic accompanied by futuristic elements such as soft gradients, glassmorphism, and a dynamic starfield background.

The application guides the traveler through a comprehensive 13-screen journey, beginning with identity verification and culminating in a simulated quantum leap to a chosen temporal destination. State management and real-time validation ensure a seamless, error-free experience.

## ✨ Features

- **Sequential 13-Screen Journey**: Navigates from Welcome → Traveler Identity → Destination → Time Coordinates → Safety Check → Duration → Return Coordinates → Mission Summary → Dynamic Launch Sequence → Arrival.
- **Strict HCI Compliance**:
  - *Visibility of System Status*: Real-time progression tracking (e.g., Step 3 of 6), dynamic helper texts, and interactive progress bars.
  - *User Control and Freedom*: Full capability to go back to previous steps and edit details.
  - *Error Prevention & Recovery*: Proactive validations (e.g., email re-formatting warnings, blocking non-existent dates, preventing paradoxes), with dedicated error screens when protocols are breached.
  - *Flexibility and Efficiency of Use*: Intelligent auto-complete suggestions and easily navigable chips for popular destinations.
- **Immersive Design System**:
  - Animated CSS starfield & nebula overlays.
  - Glowing temporal rings, launch sequence micro-animations, and dynamic visual stability arches.
  - Modern, responsive card layouts styled purely with custom Vanilla CSS variables (e.g., glassmorphism, glowing hover accents).
- **Vanilla State Management**: A robust unified JavaScript object (`state`) efficiently tracks inputs and selections, caching values directly across views.

## 🚀 The Launch Sequence

The centerpiece of NovaShift is the highly animated Launch Sequence. Once travel is initiated:
1. Systems instantly present a massive **🚀** icon.
2. The core physically "charges" across 7 distinct loading phases displayed progressively (Quantum Core Charging --> Temporal Field Alignment, etc.).
3. Once the **JUMP COMPLETE** flag triggers at 100%, an immediate terminal countdown of **3... 2... 1... 🚀** initiates, physically transporting the user to the Arrival read-out.

## 🛠️ Built With

- **HTML5:** Semantic architecture to cleanly partition the SPA screens.
- **CSS3:** Custom utility classes, complex gradients, SVGs, infinite keyframe animations, and flex/grid layout mastery.
- **Vanilla JavaScript:** Event-driven architecture executing state manipulation, screen navigation wrapper logic (`goTo()`), form validations, and asynchronous timer simulations.

## 📥 Local Setup & Run instructions

Given the nature of local filesystem restrictions on some JavaScript functionalities (like importing or specific strict policies), it's recommended to run NovaShift via a local web server.

1. **Clone the repository**:
   ```bash
   git clone https://github.com/YOUR-USERNAME/NovaShift.git
   cd NovaShift
   ```

2. **Start a local server**:
   If you have Python installed, you can effortlessly serve the project:
   ```bash
   python -m http.server 8765
   ```
   *(Alternatively, use `npx serve` or the Live Server extension in VS Code).*

3. **Navigate to the Interface**:
   Open your browser and enter: `http://localhost:8765`

## ⚠️ Triggering the Error Screens

NovaShift includes two beautifully designed error handling screens meant to demonstrate recovery protocols. To witness them in your live demo:
- **Email Validation Error (Code 404):** On Step 1 (Identity), input a completely arbitrary string without an `@` sign into the email input bar and hit next.
- **Temporal Paradox Error (Code 7):** On Step 2 (Destination), pick a futuristic habitat like *New Tokyo, 2150*. Then, on Step 3 (Time Settings), force the Year down below 2100 (e.g., 2000). The timeline stabilizers will intentionally abort the jump as the destination hasn't existed yet in the target era!

## 📜 Authors
Developed as part of a formal Human-Computer Interaction interface examination project.

## 📄 License
This project is licensed under the MIT License - see the LICENSE file for details.

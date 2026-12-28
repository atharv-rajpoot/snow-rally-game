# 🏁 Snow Rally: Circuit Rivals
![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-yellow?logo=javascript&logoColor=black)
![Three.js](https://img.shields.io/badge/Three.js-0.185.0-black?logo=threedotjs&logoColor=white)
![HTML5](https://img.shields.io/badge/HTML5-orange?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![WebGL](https://img.shields.io/badge/WebGL-Enabled-red?logo=webgl&logoColor=white)
![Platform](https://img.shields.io/badge/Platform-Web-brightgreen)
![Status](https://img.shields.io/badge/Status-Playable-success)
![License](https://img.shields.io/badge/License-MIT%20-lightgrey)

A browser-based 3D snow racing game built with **JavaScript and Three.js**. Race against an AI-controlled rival on a snowy circuit, navigate icy roads, and compete to finish three laps first.

## 🎮 Features

- **3D Racing Environment:** Snow-covered racing circuit with a winter landscape.
- **Player vs AI:** Compete against an AI-controlled rival.
- **Driving Physics:** Acceleration, braking, reverse, steering, and speed-based handling.
- **Dynamic Camera:** Third-person camera that follows the player's car.
- **Race HUD:** Live lap counter, race timer, position, and speed display.
- **Race System:** Three-lap competition with a countdown and winner detection.
- **Winter Scenery:** Snow-covered terrain, pine trees, rocks, and icy surfaces.
- **Visual Effects:** Realistic lighting, shadows, reflections, and cinematic rendering.

## 🕹️ Controls

| Key | Action |
|---|---|
| W | Accelerate |
| S | Brake / Reverse |
| A | Steer Left |
| D | Steer Right |
| R | Restart the Game |

## 📁 Project Structure

```text
Snow-Rally-Circuit-Rivals/
│
├── index.html
├── README.md
├── style.css
│
└── js/
    ├── car.js
    ├── game.js
    └── track.js
```

### File Description

| File | Description |
|---|---|
| `index.html` | Main HTML entry point for the game. |
| `README.md` | Project documentation. |
| `style.css` | Styling and racing HUD layout. |
| `js/car.js` | Car model, movement, driving physics, and track boundaries. |
| `js/game.js` | Main game loop, player input, AI opponent, camera, and race management. |
| `js/track.js` | Racing circuit geometry, road, terrain, and scenery. |

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR-USERNAME/snow-rally-game.git
```

### 2. Open the Project

```bash
cd snow-rally-game
```

### 3. Run the Game

Open `index.html` in a modern browser with an active internet connection.

The project loads Three.js and its supporting modules through jsDelivr CDN.

For local development, you can also use the VS Code Live Server extension.

## 🛠️ Technologies Used

- **HTML5**: Game structure.
- **CSS3**: Interface and HUD styling.
- **JavaScript (ES6+)**: Game logic and physics.
- **Three.js 0.185.0**: 3D rendering and graphics.
- **WebGL**: Hardware-accelerated 3D graphics.

## 🏆 Objective

Race against the AI opponent and complete three laps of the snowy circuit before your rival. Maintain control on the icy road, manage your speed through corners, and finish in first place.

## 🌐 Browser Compatibility

Designed for modern desktop browsers that support WebGL and JavaScript ES modules.

An active internet connection is required to load the Three.js libraries from the CDN.

## 📌 Project

**Snow Rally: Circuit Rivals**  
A 3D browser racing game project.

---

*Developed with JavaScript and Three.js.*

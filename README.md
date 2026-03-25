# MikeCraft

A simple 3D voxel game inspired by Minecraft, built with JavaScript and Three.js.

## Overview

This game implements a basic voxel world where players can move around, break blocks, and place blocks in a 3D environment. The world is generated using Perlin noise for varied terrain.

## Features

- **3D Voxel World**: Cubic blocks in a 16x16x16 grid for performance.
- **First-Person Perspective**: Player controls with WASD movement and mouse look.
- **Block Types**: Four types of blocks - Grass, Wood, Stone, and Sand, each with different colors and break requirements.
- **Block Interaction**:
  - Break blocks with Spacebar (requires multiple hits based on block type).
  - Place blocks with E key (adjacent to existing blocks).
- **Inventory System**: Tracks the number of each block type held by the player.
- **World Generation**: Uses Perlin noise to create hilly, varied terrain.
- **Simple Graphics**: Intentional simple rendering for core gameplay focus.

## Controls

- **WASD**: Move forward/backward/left/right.
- **Mouse**: Look around (click to enable pointer lock).
- **Spacebar**: Break blocks (multiple presses required for harder blocks).
- **E**: Place a block.
- **1-4**: Select block type to place (1=Grass, 2=Wood, 3=Stone, 4=Sand).

## Technical Details

- **Engine**: Three.js for 3D rendering.
- **Noise**: Custom Perlin noise implementation for terrain generation.
- **Architecture**: Designed to accommodate future features like third-person view, character models, health, and enemies.
- **Performance**: Small world size (16x16x16) to ensure smooth gameplay.

## File Structure

- `index.html`: Main HTML file with UI elements.
- `main.js`: Core game logic, including world generation, player controls, and rendering.
- `SPEC.md`: Original game specification.

## Running the Game

1. Open `index.html` in a modern web browser.
2. Click on the canvas to enable mouse look.
3. Use controls to explore and interact with the world.

## Future Enhancements

As per the specification, the architecture supports:
- Third-person perspective.
- Character models.
- Player health and enemies.
- Larger worlds with chunking.
- More block types and biomes.

## Tests

Basic test cases are included in `main.js` to verify:
- Perlin noise generation.
- Block type properties.
- World generation creates blocks.

Run tests by opening the browser console after loading the game.
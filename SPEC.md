---GAME OVERVIEW
This game should be similar to minecraft in that the player
exists in a 3D voxelized world, and is free to move about 
using the keyboard and mouse.  

--Key Features
- The player should be able to
destroy and pick up blocks
- Blocks should be placeable 
anywhere adjacent to another block
 - The game should be played from a first-person perspective.
- The player UI should have an inventory that informs the player how many blocks they currently hold and of what type those
blocks are.  

For starters, let's have the following block types:
- Grass
- Wood
- Stone
- Sand

Each block should be a different color and should require
a certain number of hits to break.  

-- Controls
- WASD keys control movement
- Mouse or trackpad controls looking around
- Spacebar breaks blocks
- E places a block

-- World generation
- Terrain should be hilly and varied, but somewhat realistic
- Perlin noise algorithms can be used for world generation

-- Additional considerations
- The player should be roughly 2 blocks tall.  
- All blocks are cubes.  
- The graphics
are intentionally quite simple.  
  

-- Future directions (These should not be implemented now
but are stated here so that the architecture can 
accommodate them later)
- We will start in first-person perspective but may wish to go to third-person perspective in future revisions
- Relatedly, we do not immediately need a character model at first, but may choose to add one in later revisions
- We may want to add player health and enemies
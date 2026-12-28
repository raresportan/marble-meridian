# Lacuna

A sliding puzzle game: send a sphere gliding until something stops it, collect every crystal and finish on the seal, over 24 chambers.

![Lacuna gameplay screenshot](First-Light.png)

Open Lacuna.app on macOS. Play offline. Use the arrow keys or WASD, swipe, or click toward a direction. The sphere slides until it hits a wall, an edge or a fresh brake. Collect every floating crystal and finish a slide on the teal seal with the gold rim.

The double bars stop you once. Violet portals preserve direction. A chevron turns your slide. You can play the 24 chambers in any order. Each remembers your unfinished moves and your best solution.

* H shows the next optimal move or tells you to undo.
* Z or Backspace undoes a move. R restarts the board.
* C or Esc opens the chamber map. Use left and right for chapters.
* Enter or Space advances after a solution. M toggles sound.
* Control Command F toggles full screen.

Build with npm install and sh build.sh on a Mac with the Swift compiler and Python 3. Run node verify.js to solve each level and check the hint path. The native test sh build.sh test uses an isolated save-free window and an accelerated playthrough of all levels. Optional asset regeneration uses riviera.py then icon.py with NumPy, Pillow and SciPy.

Cormorant Garamond, Josefin Sans and Alegreya are bundled via Fontsource under the SIL Open Font License. License files are in Lacuna.app/Contents/Resources.

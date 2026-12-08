# Art

3D art made in Blender (bpy 5.x). `lighthouse_scene.py` builds the whole scene procedurally:
`pip install bpy` then `python lighthouse_scene.py out.png hero` (16:9) or `... icon` (square).
`afterlight-lighthouse.blend` is the saved scene; `afterlight-hero.png` and `afterlight-icon.png` are the renders.
The splash background is a compressed copy at `src/client/lighthouse.jpg`; `assets/icon.png` is the icon render.

## More renders
- `afterlight-trailer.mp4`: 7-second trailer (1280x720, 24 fps, ambient drone). Frames come from
  `python lighthouse_scene.py <frames_dir> trailer` (about 19 s per frame on 4 CPU cores), then ffmpeg adds the fades and titles.
- `afterlight-keepers-room.png`: the keeper's room with the glowing crystal and an afterimage figure,
  from `keepers_room_scene.py` (`python keepers_room_scene.py out.png`).

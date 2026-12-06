<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

- Home screen is a draggable map (src/components/GameMap.tsx): fixed-size world panned with pointer drag + inertia; grass and map items are CDN assets placed by px on the world; why: user will keep adding items across a bigger-than-screen map.
- Map controls use buttons or data-map-control; GameMap skips drag start on both so control gestures never pan the world. Fan spin is rAF-driven with eased speed for smooth start/stop.
- The machine's vertical power slider and ON/OFF buttons share one React state so either control stays synchronized.
- Reference-derived scenery overlays retain their source canvas and world placement to preserve object alignment; replace only edited regions and trim attached terrain without resizing sprite canvases so controls stay aligned.
- Custom road overlays use fixed world coordinates calibrated against the annotation's unchanged landmarks, not viewport sizing, so panning and different screen sizes keep paths aligned with scenery.
- Roadside fences share the road overlay's world placement; railway cutouts render above terrain to keep original rail pixels visible.
- Water-delivery timing and road waypoints live in a pure TypeScript module; one requestAnimationFrame stepper shares each deterministic state with the 3D worker and separate water-level bucket so panning never changes the route.
- Home map is now one cleaned full-scene image (src/assets/mining_pond_map.png) at native px size as the GameMap world; why: user asked to replace all separate overlays with their reference picture.
- MachineDrumLever owns the mining state and drives only MachineGear; leave the gold drum in the original scene image unanimated so only the selected top plate moves.
- MachineGear rotates the original top plate with inverse conical projection, preserving the fixed bearing and rim and excluding bearing pixels from the moving metal; this prevents the photographed vent from stretching into the gear. No separate fan is rendered.
- WaterPumpControl owns independent pump state and world-positioned glass-pipe/lever overlays; only pipe pixels are replaced, and ON-only SVG currents travel from pond to pump to mine so map panning cannot detach the water animation.
- Player movement, input mapping and directional sprite selection live in src/game/sim/player.ts; one PlayerCharacter requestAnimationFrame steps movement, yaw, distance-based walking poses and DOM world placement without React frame updates.
- PlayerCharacter draws the reference-derived transparent 4-column, 8-direction sprite atlas instead of the rejected GLB; PlayerJoystick stays outside the panned world and uses data-map-control plus pointer capture so joystick gestures never pan the map.
- GameMap exposes a ref-based edge-follow callback for the player while preserving manual map drag; dev-only player position/yaw/walk-time attributes and data-scene-ready on the character support verification.

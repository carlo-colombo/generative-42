import type { EditorModel, ShapeTool } from '../editor-state'
import { MAX_LAYERS, type GenerationModel } from '../generation-state'
import { ControlField } from './ControlField'

type ToolDefinition = { id: ShapeTool; label: string; hint: string }

export const SHAPE_TOOLS: ToolDefinition[] = [
  { id: 'select', label: 'Select', hint: 'Drag a shape to move · drag a handle to resize · alt-click a vertex to delete or an edge to insert · arrows nudge' },
  { id: 'add-vertex', label: 'Add point', hint: 'Select a polygon or lasso layer, then tap an edge to add and drag a point' },
  { id: 'rect', label: 'Rect', hint: 'Drag to draw a rectangle layer' },
  { id: 'ellipse', label: 'Ellipse', hint: 'Drag to draw an ellipse layer · hold shift for a circle' },
  { id: 'polygon', label: 'Polygon', hint: 'Click to add points · Enter or double click closes · Backspace removes the last point · Esc cancels' },
  { id: 'lasso', label: 'Lasso', hint: 'Drag a freehand outline · simplified on release' },
  { id: 'magic-lasso', label: 'Magic lasso', hint: 'Click the image to select a connected area by color, edges, or both' },
  { id: 'curve', label: 'Curve', hint: 'Drag an open stroke · then choose side A or B' },
]

export function ToolButtons({ editor, disabled = false }: { editor: EditorModel; disabled?: boolean }) {
  const tool = editor.tool.value
  return <div className="tool-buttons" role="toolbar" aria-label="Shape tools">
    {SHAPE_TOOLS.map((entry) => (
      <button
        key={entry.id}
        type="button"
        className={entry.id === tool ? 'tool-button active' : 'tool-button'}
        aria-pressed={entry.id === tool}
        title={entry.hint}
        disabled={disabled && entry.id !== 'select' && entry.id !== 'add-vertex'}
        onClick={() => { editor.tool.value = entry.id }}
      >
        {entry.label}
      </button>
    ))}
  </div>
}

export function StageControls({
  editor,
  hasSource,
  fullscreen,
  fullscreenAvailable,
  onToggleFullscreen,
}: {
  editor: EditorModel
  hasSource: boolean
  fullscreen: boolean
  fullscreenAvailable: boolean
  onToggleFullscreen: () => void
}) {
  if (!hasSource) return null
  const showMasks = editor.showMasks.value
  return <div className="stage-controls" role="toolbar" aria-label="Stage view">
    <button
      type="button"
      className={showMasks ? 'stage-toggle active' : 'stage-toggle'}
      aria-pressed={showMasks}
      title={showMasks ? 'Hide the layer outlines and stop editing the stage' : 'Show the layer outlines and edit on the stage'}
      onClick={() => { editor.showMasks.value = !editor.showMasks.value }}
    >
      {showMasks ? 'Outlines on' : 'Outlines off'}
    </button>
    {fullscreenAvailable && (
      <button
        type="button"
        className={fullscreen ? 'stage-toggle active' : 'stage-toggle'}
        aria-pressed={fullscreen}
        title={fullscreen ? 'Exit fullscreen and return to the editor' : 'Show the image fullscreen'}
        onClick={onToggleFullscreen}
      >
        {fullscreen ? 'Exit fullscreen' : 'Fullscreen'}
      </button>
    )}
  </div>
}

export function StageToolbar({ editor, model }: { editor: EditorModel; model: GenerationModel }) {
  const active = SHAPE_TOOLS.find((entry) => entry.id === editor.tool.value)
  const atCapacity = model.draft.value.layers.length >= MAX_LAYERS
  return <div className="stage-toolbar">
    <ToolButtons editor={editor} disabled={atCapacity} />
    <span className="toolbar-hint">{atCapacity ? `Limit of ${MAX_LAYERS} layers` : active?.hint}</span>
    {editor.tool.value === 'magic-lasso' && <>
      <ControlField label="Magic lasso basis">
        <select aria-label="Magic lasso basis" value={editor.magicMode.value} onChange={(event) => { editor.magicMode.value = event.currentTarget.value as typeof editor.magicMode.value }}>
          <option value="color">Color</option>
          <option value="edge">Edges</option>
          <option value="both">Color + edges</option>
        </select>
      </ControlField>
      <ControlField label="Sensitivity" value={editor.magicSensitivity.value}>
        <input aria-label="Magic lasso sensitivity" type="range" min="1" max="100" value={editor.magicSensitivity.value} onInput={(event) => { editor.magicSensitivity.value = Number(event.currentTarget.value) }} />
      </ControlField>
    </>}
  </div>
}

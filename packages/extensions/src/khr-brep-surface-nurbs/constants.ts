export const BREP_SURFACE_NURBS_ACCESSOR_KEYS = [
	/**
	 * Surfaces.
	 * See OpenUSD Schema: BrepSurfaceNurbAPI
	 */
	'surfaceNurbsVertexCountU',
	'surfaceNurbsVertexCountV',
	'surfaceNurbsControlVertices',
	'surfaceNurbsOrderU',
	'surfaceNurbsOrderV',
	'surfaceNurbsKnotsU',
	'surfaceNurbsKnotsV',
	'surfaceNurbsWeights',
] as const;

export type BREPSurfaceNURBSAccessorKey = (typeof BREP_SURFACE_NURBS_ACCESSOR_KEYS)[number];

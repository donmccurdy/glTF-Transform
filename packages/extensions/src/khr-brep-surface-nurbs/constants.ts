export const BREP_SURFACE_NURBS_ACCESSOR_KEYS = [
	'surfaceNurbsVertexCountU',
	'surfaceNurbsVertexCountV',
	'surfaceNurbsControlVertices',
	'surfaceNurbsOrderU',
	'surfaceNurbsOrderV',
	'surfaceNurbsKnotsU',
	'surfaceNurbsKnotsV',
	'surfaceNurbsWeights',
] as const;

export type BrepSurfaceNURBSAccessorKey = (typeof BREP_SURFACE_NURBS_ACCESSOR_KEYS)[number];

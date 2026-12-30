// See BufferViewUsage in `writer-context.ts`.
export const BREP_ATTRIBUTE = 'BREP_ATTRIBUTE';

export const BREP_ACCESSOR_KEYS = [
	// B-reps
	'brepTolerance',
	'brepExtent',
	'brepRegionCount',

	// Regions
	'regionShellCount',
	'regionType',

	// Shells
	'shellFaceuseCount',
	'shellWireEdgeCount',
	'shellPointType',
	'shellPointPosition',

	// Face-uses
	'faceuseFaceIndex',
	'faceuseOrientation',

	// Faces
	'faceLoopCount',
	'faceSurfaceType',
	'faceTrimType',
	'faceRange',

	// Loops
	'loopEdgeuseCount',
	'loopVertexIndex',

	// Edge-uses
	'edgeuseEdgeIndex',
	'edgeuseOrientation',
	'edgeuseNextRadialEdgeuseIndex',
	'edgeuseRadialEntryType',

	// Edges
	'edgeCurveType',
	'edgeRange',
	'edgeVertexIndices',

	// Wire edges
	'wireEdgeCurveType',
	'wireEdgeRange',
	'wireEdgeVertexIndices',

	// Vertices
	'vertexPointType',
	'vertexPointPosition',
] as const;

export type BrepAccessorKey = (typeof BREP_ACCESSOR_KEYS)[number];

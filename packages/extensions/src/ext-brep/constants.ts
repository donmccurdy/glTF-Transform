// See BufferViewUsage in `writer-context.ts`.
export const BREP_ATTRIBUTE = 'BREP_ATTRIBUTE';

export const BREP_ACCESSOR_KEYS = [
	/**
	 * BREPs.
	 */
	'brepTolerance',
	'brepExtent',
	'brepRegionCount',

	/**
	 * Regions.
	 */
	'regionShellCount',
	'regionType',

	/**
	 * Shells.
	 */
	'shellFaceuseCount',
	'shellWireEdgeCount',
	'shellPointType',
	'shellPointPosition',

	/**
	 * Faceuses.
	 */
	'faceuseFaceIndex',
	'faceuseOrientationType',

	/**
	 * Faces.
	 */
	'faceLoopCount',
	'faceSurfaceType',
	'faceTrimType',
	'faceRange',

	/**
	 * Loops.
	 */
	'loopEdgeuseCount',
	'loopVertexIndex',

	/**
	 * Edgeuses.
	 */
	'edgeuseEdgeIndex',
	'edgeuseOrientationType',
	'edgeuseNextRadialEdgeuseIndex',
	'edgeuseRadialEntryType',

	/**
	 * Edges.
	 */
	'edgeCurveType',
	'edgeRange',
	'edgeVertexIndices',

	/**
	 * Wire Edges.
	 */
	'wireEdgeCurveType',
	'wireEdgeRange',
	'wireEdgeVertexIndices',

	/**
	 * Vertices.
	 * See OpenUSD Schema: BrepPointAPI
	 */
	'vertexPointType',
	'vertexPointPosition',
] as const;

export type BREPAccessorKey = (typeof BREP_ACCESSOR_KEYS)[number];

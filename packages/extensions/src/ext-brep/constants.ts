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
	'edgeuseNextRadialEUIndex',
	'edgeuseThisRadialEntryType',

	/**
	 * Edges.
	 */
	'edgeCurveType',
	'edgeRange',
	'edgeVertexIndices',

	/**
	 * Edge Curves.
	 * See OpenUSD Schema: BrepCurve3dNurbAPI
	 */
	'edgeCurveNurbsVertexCount',
	'edgeCurveNurbsControlVertices',
	'edgeCurveNurbsOrder',
	'edgeCurveNurbsKnots',
	'edgeCurveNurbsWeights',

	/**
	 * Wire Edges.
	 */
	'wireEdgeCurveType',
	'wireEdgeRange',
	'wireEdgeVertexIndices',

	/**
	 * Wire Edge Curves.
	 * See OpenUSD Schema: BrepCurve3dNurbAPI
	 */
	'wireEdgeCurveNurbsVertexCount',
	'wireEdgeCurveNurbsControlVertices',
	'wireEdgeCurveNurbsOrder',
	'wireEdgeCurveNurbsKnots',
	'wireEdgeCurveNurbsWeights',

	/**
	 * Vertices.
	 * See OpenUSD Schema: BrepPointAPI
	 */
	'vertexPointType',
	'vertexPointPosition',

	/**
	 * UV Trim Curves.
	 * See OpenUSD Schema: BrepCurveUvNurbAPI
	 */
	'uvCurveNurbsVertexCount',
	'uvCurveNurbsControlVertices',
	'uvCurveNurbsOrder',
	'uvCurveNurbsKnots',
	'uvCurveNurbsWeights',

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

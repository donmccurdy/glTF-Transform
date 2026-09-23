export const BREP_ARRAY_KEYS = [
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
	'edgeCurveNurbVertexCount',
	'edgeCurveNurbControlVertices',
	'edgeCurveNurbOrder',
	'edgeCurveNurbKnots',
	'edgeCurveNurbWeights',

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
	'wireEdgeCurveNurbVertexCount',
	'wireEdgeCurveNurbControlVertices',
	'wireEdgeCurveNurbOrder',
	'wireEdgeCurveNurbKnots',
	'wireEdgeCurveNurbWeights',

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
	'curveUvNurbControlVertices',
	'curveUvNurbVertexCount',
	'curveUvNurbOrder',
	'curveUvNurbKnots',
	'curveUvNurbWeights',

	/**
	 * Surfaces.
	 * See OpenUSD Schema: BrepSurfaceNurbAPI
	 */
	'surfaceNurbControlVertices',
	'surfaceNurbUVertexCount',
	'surfaceNurbVVertexCount',
	'surfaceNurbUOrder',
	'surfaceNurbVOrder',
	'surfaceNurbUKnots',
	'surfaceNurbVKnots',
	'surfaceNurbWeights',
] as const;

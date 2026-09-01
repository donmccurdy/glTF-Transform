export const BREP_CURVE_NURBS_ACCESSOR_KEYS = [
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
	 * Wire Edge Curves.
	 * See OpenUSD Schema: BrepCurve3dNurbAPI
	 */
	'wireEdgeCurveNurbsVertexCount',
	'wireEdgeCurveNurbsControlVertices',
	'wireEdgeCurveNurbsOrder',
	'wireEdgeCurveNurbsKnots',
	'wireEdgeCurveNurbsWeights',

	/**
	 * UV Trim Curves.
	 * See OpenUSD Schema: BrepCurveUvNurbAPI
	 */
	'uvCurveNurbsVertexCount',
	'uvCurveNurbsControlVertices',
	'uvCurveNurbsOrder',
	'uvCurveNurbsKnots',
	'uvCurveNurbsWeights',
] as const;

export type BREPCurveNURBSAccessorKey = (typeof BREP_CURVE_NURBS_ACCESSOR_KEYS)[number];

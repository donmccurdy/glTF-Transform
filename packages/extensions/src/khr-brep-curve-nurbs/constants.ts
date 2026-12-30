export const BREP_CURVE_NURBS_ACCESSOR_KEYS = [
	'edgeCurveNurbsVertexCount',
	'edgeCurveNurbsControlVertices',
	'edgeCurveNurbsOrder',
	'edgeCurveNurbsKnots',
	'edgeCurveNurbsWeights',

	'wireEdgeCurveNurbsVertexCount',
	'wireEdgeCurveNurbsControlVertices',
	'wireEdgeCurveNurbsOrder',
	'wireEdgeCurveNurbsKnots',
	'wireEdgeCurveNurbsWeights',

	'uvCurveNurbsVertexCount',
	'uvCurveNurbsControlVertices',
	'uvCurveNurbsOrder',
	'uvCurveNurbsKnots',
	'uvCurveNurbsWeights',
] as const;

export type BrepCurveNURBSAccessorKey = (typeof BREP_CURVE_NURBS_ACCESSOR_KEYS)[number];

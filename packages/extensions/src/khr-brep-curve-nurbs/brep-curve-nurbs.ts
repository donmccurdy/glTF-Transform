import {
	type Accessor,
	Extension,
	type GLTF,
	PropertyType,
	type ReaderContext,
	type WriterContext,
} from '@gltf-transform/core';
import { KHR_BREP, KHR_BREP_CURVE_NURBS } from '../constants.js';
import type { BrepRootDef } from '../khr-brep/brep.js';
import type { BrepArray } from '../khr-brep/brep-array.js';
import { BREP_ATTRIBUTE } from '../khr-brep/constants.js';
import { BREP_CURVE_NURBS_ACCESSOR_KEYS, type BrepCurveNURBSAccessorKey } from './constants.js';
import { CurveNURBS } from './curve-nurbs.js';

interface BrepCurveNURBSDef extends GLTF.IProperty, Record<BrepCurveNURBSAccessorKey, number> {}

/**
 * TODO.
 *
 * Properties:
 * - {@link CurveNURBS}
 */
export class KHRBrepCurveNURBS extends Extension {
	public static readonly EXTENSION_NAME: typeof KHR_BREP_CURVE_NURBS = KHR_BREP_CURVE_NURBS;
	public readonly extensionName: typeof KHR_BREP_CURVE_NURBS = KHR_BREP_CURVE_NURBS;
	/** @hidden */
	public readonly prewriteTypes: PropertyType[] = [PropertyType.ACCESSOR];

	public createCurveNURBS(): CurveNURBS {
		return new CurveNURBS(this.document.getGraph());
	}

	/** @hidden */
	public read(context: ReaderContext): this {
		const jsonDoc = context.jsonDoc;

		const brepRootDef = jsonDoc.json.extensions?.[KHR_BREP] as BrepRootDef;
		if (!brepRootDef) return this;

		const brepExtension = this.document
			.getRoot()
			.listExtensionsUsed()
			.find((ext) => ext.extensionName === KHR_BREP)!;
		const brepArrays = brepExtension.listProperties() as BrepArray[];

		for (let brepArrayIndex = 0; brepArrayIndex < brepRootDef.brepArrays.length; brepArrayIndex++) {
			const brepArray = brepArrays[brepArrayIndex];
			const brepArrayDef = brepRootDef.brepArrays[brepArrayIndex];

			const brepCurveNURBSDef = brepArrayDef.extensions?.[KHR_BREP_CURVE_NURBS] as BrepCurveNURBSDef | undefined;
			if (!brepCurveNURBSDef) continue;

			const curve = this.createCurveNURBS();
			for (const key of BREP_CURVE_NURBS_ACCESSOR_KEYS) {
				if (!(key in brepCurveNURBSDef)) continue;
				const accessorIndex = brepCurveNURBSDef[key];
				curve.setAccessor(key, context.accessors[accessorIndex]);
			}

			brepArray.setExtension(KHR_BREP_CURVE_NURBS, curve);
		}

		return this;
	}

	/** @hidden */
	public prewrite(context: WriterContext): this {
		const graph = this.document.getGraph();

		// Set usage for B-rep accessors, so they are stored in separate buffer
		// views grouped by parent reference.
		context.accessorUsageGroupedByParent.add(BREP_ATTRIBUTE);
		for (const prop of this.properties) {
			const brepArray = prop as CurveNURBS;
			for (const child of graph.listChildren(brepArray)) {
				if (child.propertyType === PropertyType.ACCESSOR) {
					context.addAccessorToUsageGroup(child as Accessor, BREP_ATTRIBUTE);
				}
			}
		}

		return this;
	}

	/** @hidden */
	public write(context: WriterContext): this {
		const jsonDoc = context.jsonDoc;

		const brepRootDef = jsonDoc.json.extensions?.[KHR_BREP] as BrepRootDef;
		if (!brepRootDef) return this;

		const brepExtension = this.document
			.getRoot()
			.listExtensionsUsed()
			.find((ext) => ext.extensionName === KHR_BREP)!;

		const { brepArrayIndexMap } = context.extensionData[KHR_BREP] as { brepArrayIndexMap: Map<BrepArray, number> };

		for (const brepArray of brepExtension.listProperties() as BrepArray[]) {
			const brepArrayIndex = brepArrayIndexMap.get(brepArray)!;
			const brepArrayDef = brepRootDef.brepArrays[brepArrayIndex]!;

			const curve = brepArray.getExtension<CurveNURBS>(KHR_BREP_CURVE_NURBS);
			if (!curve) continue;

			const curveDef = {} as Partial<BrepCurveNURBSDef>;
			for (const key of BREP_CURVE_NURBS_ACCESSOR_KEYS) {
				const accessor = curve.getAccessor(key);
				if (accessor) {
					curveDef[key] = context.accessorIndexMap.get(accessor);
				}
			}

			brepArrayDef.extensions ||= {};
			brepArrayDef.extensions[KHR_BREP_CURVE_NURBS] = curveDef;
		}

		return this;
	}
}

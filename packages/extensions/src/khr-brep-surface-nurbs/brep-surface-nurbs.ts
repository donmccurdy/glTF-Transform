import {
	type Accessor,
	Extension,
	type GLTF,
	PropertyType,
	type ReaderContext,
	type WriterContext,
} from '@gltf-transform/core';
import { KHR_BREP, KHR_BREP_SURFACE_NURBS } from '../constants.js';
import type { BREPRootDef } from '../khr-brep/brep.js';
import type { BREPArray } from '../khr-brep/brep-array.js';
import { BREP_ATTRIBUTE } from '../khr-brep/constants.js';
import { BREP_SURFACE_NURBS_ACCESSOR_KEYS, type BREPSurfaceNURBSAccessorKey } from './constants.js';
import { SurfaceNURBS } from './surface-nurbs.js';

interface BREPSurfaceNURBSDef extends GLTF.IProperty, Record<BREPSurfaceNURBSAccessorKey, number> {}

/**
 * TODO.
 *
 * Properties:
 * - {@link SurfaceNURBS}
 */
export class KHRBREPSurfaceNURBS extends Extension {
	public static readonly EXTENSION_NAME: typeof KHR_BREP_SURFACE_NURBS = KHR_BREP_SURFACE_NURBS;
	public readonly extensionName: typeof KHR_BREP_SURFACE_NURBS = KHR_BREP_SURFACE_NURBS;
	/** @hidden */
	public readonly prewriteTypes: PropertyType[] = [PropertyType.ACCESSOR];

	public createSurfaceNURBS(): SurfaceNURBS {
		return new SurfaceNURBS(this.document.getGraph());
	}

	/** @hidden */
	public read(context: ReaderContext): this {
		const jsonDoc = context.jsonDoc;

		const brepRootDef = jsonDoc.json.extensions?.[KHR_BREP] as BREPRootDef;
		if (!brepRootDef) return this;

		const brepExtension = this.document
			.getRoot()
			.listExtensionsUsed()
			.find((ext) => ext.extensionName === KHR_BREP)!;
		const brepArrays = brepExtension.listProperties() as BREPArray[];

		for (let brepArrayIndex = 0; brepArrayIndex < brepRootDef.brepArrays.length; brepArrayIndex++) {
			const brepArray = brepArrays[brepArrayIndex];
			const brepArrayDef = brepRootDef.brepArrays[brepArrayIndex];

			const brepSurfaceNURBSDef = brepArrayDef.extensions?.[KHR_BREP_SURFACE_NURBS] as
				| BREPSurfaceNURBSDef
				| undefined;
			if (!brepSurfaceNURBSDef) continue;

			const surface = this.createSurfaceNURBS();
			for (const key of BREP_SURFACE_NURBS_ACCESSOR_KEYS) {
				if (!(key in brepSurfaceNURBSDef)) continue;
				const accessorIndex = brepSurfaceNURBSDef[key];
				surface.setAccessor(key, context.accessors[accessorIndex]);
			}

			brepArray.setExtension(KHR_BREP_SURFACE_NURBS, surface);
		}

		return this;
	}

	/** @hidden */
	public prewrite(context: WriterContext): this {
		const graph = this.document.getGraph();

		// Set usage for BREP accessors, so they are stored in separate buffer
		// views grouped by parent reference.
		context.accessorUsageGroupedByParent.add(BREP_ATTRIBUTE);
		for (const prop of this.properties) {
			const brepArray = prop as SurfaceNURBS;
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

		const brepRootDef = jsonDoc.json.extensions?.[KHR_BREP] as BREPRootDef;
		if (!brepRootDef) return this;

		const brepExtension = this.document
			.getRoot()
			.listExtensionsUsed()
			.find((ext) => ext.extensionName === KHR_BREP)!;

		const { brepArrayIndexMap } = context.extensionData[KHR_BREP] as { brepArrayIndexMap: Map<BREPArray, number> };

		for (const brepArray of brepExtension.listProperties() as BREPArray[]) {
			const brepArrayIndex = brepArrayIndexMap.get(brepArray)!;
			const brepArrayDef = brepRootDef.brepArrays[brepArrayIndex]!;

			const surface = brepArray.getExtension<SurfaceNURBS>(KHR_BREP_SURFACE_NURBS);
			if (!surface) continue;

			const surfaceDef = {} as Partial<BREPSurfaceNURBSDef>;
			for (const key of BREP_SURFACE_NURBS_ACCESSOR_KEYS) {
				const accessor = surface.getAccessor(key);
				if (accessor) {
					surfaceDef[key] = context.accessorIndexMap.get(accessor);
				}
			}

			brepArrayDef.extensions ||= {};
			brepArrayDef.extensions[KHR_BREP_SURFACE_NURBS] = surfaceDef;
		}

		return this;
	}
}

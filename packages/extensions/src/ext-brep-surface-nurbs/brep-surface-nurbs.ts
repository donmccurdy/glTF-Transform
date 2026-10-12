import {
	type Accessor,
	Extension,
	type GLTF,
	PropertyType,
	type ReaderContext,
	type WriterContext,
} from '@gltf-transform/core';
import { EXT_BREP, EXT_BREP_SURFACE_NURBS } from '../constants.js';
import type { BREPRootDef } from '../ext-brep/brep.js';
import type { BREPArray } from '../ext-brep/brep-array.js';
import { BREP_ATTRIBUTE } from '../ext-brep/constants.js';
import { BREP_SURFACE_NURBS_ACCESSOR_KEYS, type BREPSurfaceNURBSAccessorKey } from './constants.js';
import { SurfaceNURBS } from './surface-nurbs.js';

interface BREPSurfaceNURBSDef extends GLTF.IProperty, Record<BREPSurfaceNURBSAccessorKey, number> {}

/**
 * TODO.
 *
 * Properties:
 * - {@link SurfaceNURBS}
 */
export class EXTBREPSurfaceNURBS extends Extension {
	public static readonly EXTENSION_NAME: typeof EXT_BREP_SURFACE_NURBS = EXT_BREP_SURFACE_NURBS;
	public readonly extensionName: typeof EXT_BREP_SURFACE_NURBS = EXT_BREP_SURFACE_NURBS;
	/** @hidden */
	public readonly prewriteTypes: PropertyType[] = [PropertyType.ACCESSOR];

	public createSurfaceNURBS(): SurfaceNURBS {
		return new SurfaceNURBS(this.document.getGraph());
	}

	/** @hidden */
	public read(context: ReaderContext): this {
		const jsonDoc = context.jsonDoc;

		const brepRootDef = jsonDoc.json.extensions?.[EXT_BREP] as BREPRootDef;
		if (!brepRootDef) return this;

		const brepExtension = this.document
			.getRoot()
			.listExtensionsUsed()
			.find((ext) => ext.extensionName === EXT_BREP)!;
		const brepArrays = brepExtension.listProperties() as BREPArray[];

		for (let brepArrayIndex = 0; brepArrayIndex < brepRootDef.brepArrays.length; brepArrayIndex++) {
			const brepArray = brepArrays[brepArrayIndex];
			const brepArrayDef = brepRootDef.brepArrays[brepArrayIndex];

			const brepSurfaceNURBSDef = brepArrayDef.extensions?.[EXT_BREP_SURFACE_NURBS] as
				| BREPSurfaceNURBSDef
				| undefined;
			if (!brepSurfaceNURBSDef) continue;

			const surface = this.createSurfaceNURBS();
			for (const key of BREP_SURFACE_NURBS_ACCESSOR_KEYS) {
				if (!(key in brepSurfaceNURBSDef)) continue;
				const accessorIndex = brepSurfaceNURBSDef[key];
				surface.setAccessor(key, context.accessors[accessorIndex]);
			}

			brepArray.setExtension(EXT_BREP_SURFACE_NURBS, surface);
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

		const brepRootDef = jsonDoc.json.extensions?.[EXT_BREP] as BREPRootDef;
		if (!brepRootDef) return this;

		const brepExtension = this.document
			.getRoot()
			.listExtensionsUsed()
			.find((ext) => ext.extensionName === EXT_BREP)!;

		const { brepArrayIndexMap } = context.extensionData[EXT_BREP] as { brepArrayIndexMap: Map<BREPArray, number> };

		for (const brepArray of brepExtension.listProperties() as BREPArray[]) {
			const brepArrayIndex = brepArrayIndexMap.get(brepArray)!;
			const brepArrayDef = brepRootDef.brepArrays[brepArrayIndex]!;

			const surface = brepArray.getExtension<SurfaceNURBS>(EXT_BREP_SURFACE_NURBS);
			if (!surface) continue;

			const surfaceDef = {} as Partial<BREPSurfaceNURBSDef>;
			for (const key of BREP_SURFACE_NURBS_ACCESSOR_KEYS) {
				const accessor = surface.getAccessor(key);
				if (accessor) {
					surfaceDef[key] = context.accessorIndexMap.get(accessor);
				}
			}

			brepArrayDef.extensions ||= {};
			brepArrayDef.extensions[EXT_BREP_SURFACE_NURBS] = surfaceDef;
		}

		return this;
	}
}

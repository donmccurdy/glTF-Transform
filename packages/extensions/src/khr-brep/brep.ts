import {
	type Accessor,
	Extension,
	type GLTF,
	PropertyType,
	type ReaderContext,
	type WriterContext,
} from '@gltf-transform/core';
import { KHR_BREP } from '../constants.js';
import { BrepArray } from './brep-array.js';
import { BREP_ACCESSOR_KEYS, BREP_ATTRIBUTE, type BrepAccessorKey } from './constants.js';

export interface BrepRootDef extends GLTF.IProperty {
	brepArrays: BrepArrayDef[];
}

export interface BrepNodeDef extends GLTF.IProperty {
	brepArray: number;
}

export interface BrepArrayDef extends GLTF.IProperty, Record<BrepAccessorKey, number> {}

/**
 * TODO.
 *
 * Properties:
 * - {@link BrepArray}
 */
export class KHRBrep extends Extension {
	public static readonly EXTENSION_NAME: typeof KHR_BREP = KHR_BREP;
	public readonly extensionName: typeof KHR_BREP = KHR_BREP;
	/** @hidden */
	public readonly prewriteTypes: PropertyType[] = [PropertyType.ACCESSOR, PropertyType.MESH];

	public createBrepArray(): BrepArray {
		return new BrepArray(this.document.getGraph());
	}

	/** @hidden */
	public read(context: ReaderContext): this {
		const jsonDoc = context.jsonDoc;

		if (!jsonDoc.json.extensions?.[KHR_BREP]) {
			return this;
		}

		const brepRootDef = jsonDoc.json.extensions![KHR_BREP] as BrepRootDef;
		const brepArrays: BrepArray[] = [];

		for (const brepArrayDef of brepRootDef.brepArrays) {
			const brepArray = this.createBrepArray();

			for (const key of BREP_ACCESSOR_KEYS) {
				if (!(key in brepArrayDef)) continue;
				const accessorIndex = brepArrayDef[key];
				brepArray.setAccessor(key, context.accessors[accessorIndex]);
			}

			brepArrays.push(brepArray);
		}

		const nodeDefs = jsonDoc.json.nodes || [];
		nodeDefs.forEach((nodeDef, nodeIndex) => {
			if (!nodeDef.extensions?.[KHR_BREP]) return;

			const brepNodeDef = nodeDef.extensions[KHR_BREP] as BrepNodeDef;
			const brepArray = brepArrays[brepNodeDef.brepArray];
			const node = context.nodes[nodeIndex];

			node.setExtension(KHR_BREP, brepArray);
		});

		return this;
	}

	/** @hidden */
	public prewrite(context: WriterContext, propertyType: PropertyType): this {
		switch (propertyType) {
			case PropertyType.ACCESSOR:
				this._prewriteAccessors(context);
				break;

			case PropertyType.MESH: // arbitrary, but must come after accessors.
				this._prewriteMeshes(context);
				break;
		}
		return this;
	}

	private _prewriteAccessors(context: WriterContext): void {
		const graph = this.document.getGraph();

		// Set usage for B-rep accessors, so they are stored in separate buffer
		// views grouped by parent reference.
		context.accessorUsageGroupedByParent.add(BREP_ATTRIBUTE);
		for (const prop of this.properties) {
			const brepArray = prop as BrepArray;
			for (const child of graph.listChildren(brepArray)) {
				if (child.propertyType === PropertyType.ACCESSOR) {
					context.addAccessorToUsageGroup(child as Accessor, BREP_ATTRIBUTE);
				}
			}
		}
	}

	private _prewriteMeshes(context: WriterContext): void {
		const brepArrayIndexMap = new Map<BrepArray, number>();
		const brepArrayDefs: BrepArrayDef[] = [];

		for (const brepArray of this.properties as Set<BrepArray>) {
			const brepArrayDef: Partial<BrepArrayDef> = {};
			for (const key of BREP_ACCESSOR_KEYS) {
				const accessor = brepArray.getAccessor(key);
				if (accessor) {
					brepArrayDef[key] = context.accessorIndexMap.get(accessor);
				}
			}
			brepArrayDefs.push(brepArrayDef as BrepArrayDef);
			brepArrayIndexMap.set(brepArray, brepArrayDefs.length - 1);
		}

		const jsonDoc = context.jsonDoc;
		if (brepArrayDefs.length > 0) {
			jsonDoc.json.extensions ||= {};
			jsonDoc.json.extensions[KHR_BREP] = { brepArrays: brepArrayDefs } satisfies BrepRootDef;
		}

		context.extensionData[KHR_BREP] = { brepArrayIndexMap };
	}

	/** @hidden */
	public write(context: WriterContext): this {
		const jsonDoc = context.jsonDoc;

		const { brepArrayIndexMap } = context.extensionData[KHR_BREP] as { brepArrayIndexMap: Map<BrepArray, number> };

		for (const node of this.document.getRoot().listNodes()) {
			const brepArray = node.getExtension<BrepArray>(KHR_BREP);
			if (!brepArray) continue;

			const nodeIndex = context.nodeIndexMap.get(node)!;
			const nodeDef = jsonDoc.json.nodes![nodeIndex];

			nodeDef.extensions ||= {};
			nodeDef.extensions[KHR_BREP] = { brepArray: brepArrayIndexMap.get(brepArray)! } satisfies BrepNodeDef;
		}

		return this;
	}
}

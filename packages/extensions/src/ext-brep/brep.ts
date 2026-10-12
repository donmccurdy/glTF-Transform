import {
	type Accessor,
	Extension,
	type GLTF,
	PropertyType,
	type ReaderContext,
	type WriterContext,
} from '@gltf-transform/core';
import { EXT_BREP } from '../constants.js';
import { BREPArray } from './brep-array.js';
import { BREP_ACCESSOR_KEYS, BREP_ATTRIBUTE, type BREPAccessorKey } from './constants.js';

export interface BREPRootDef extends GLTF.IProperty {
	brepArrays: BREPArrayDef[];
}

export interface BREPNodeDef extends GLTF.IProperty {
	brepArray: number;
}

export interface BREPArrayDef extends GLTF.IProperty, Record<BREPAccessorKey, number> {}

/**
 * TODO.
 *
 * Properties:
 * - {@link BREPArray}
 */
export class EXTBREP extends Extension {
	public static readonly EXTENSION_NAME: typeof EXT_BREP = EXT_BREP;
	public readonly extensionName: typeof EXT_BREP = EXT_BREP;
	/** @hidden */
	public readonly prewriteTypes: PropertyType[] = [PropertyType.ACCESSOR, PropertyType.MESH];

	public createBREPArray(): BREPArray {
		return new BREPArray(this.document.getGraph());
	}

	/** @hidden */
	public read(context: ReaderContext): this {
		const jsonDoc = context.jsonDoc;

		if (!jsonDoc.json.extensions?.[EXT_BREP]) {
			return this;
		}

		const brepRootDef = jsonDoc.json.extensions![EXT_BREP] as BREPRootDef;
		const brepArrays: BREPArray[] = [];

		for (const brepArrayDef of brepRootDef.brepArrays) {
			const brepArray = this.createBREPArray();

			for (const key of BREP_ACCESSOR_KEYS) {
				if (!(key in brepArrayDef)) continue;
				const accessorIndex = brepArrayDef[key];
				brepArray.setAccessor(key, context.accessors[accessorIndex]);
			}

			brepArrays.push(brepArray);
		}

		const nodeDefs = jsonDoc.json.nodes || [];
		nodeDefs.forEach((nodeDef, nodeIndex) => {
			if (!nodeDef.extensions?.[EXT_BREP]) return;

			const brepNodeDef = nodeDef.extensions[EXT_BREP] as BREPNodeDef;
			const brepArray = brepArrays[brepNodeDef.brepArray];
			const node = context.nodes[nodeIndex];

			node.setExtension(EXT_BREP, brepArray);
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

		// Set usage for BREP accessors, so they are stored in separate buffer
		// views grouped by parent reference.
		context.accessorUsageGroupedByParent.add(BREP_ATTRIBUTE);
		for (const prop of this.properties) {
			const brepArray = prop as BREPArray;
			for (const child of graph.listChildren(brepArray)) {
				if (child.propertyType === PropertyType.ACCESSOR) {
					context.addAccessorToUsageGroup(child as Accessor, BREP_ATTRIBUTE);
				}
			}
		}
	}

	private _prewriteMeshes(context: WriterContext): void {
		const brepArrayIndexMap = new Map<BREPArray, number>();
		const brepArrayDefs: BREPArrayDef[] = [];

		for (const brepArray of this.properties as Set<BREPArray>) {
			const brepArrayDef: Partial<BREPArrayDef> = {};
			for (const key of BREP_ACCESSOR_KEYS) {
				const accessor = brepArray.getAccessor(key);
				if (accessor) {
					brepArrayDef[key] = context.accessorIndexMap.get(accessor);
				}
			}
			brepArrayDefs.push(brepArrayDef as BREPArrayDef);
			brepArrayIndexMap.set(brepArray, brepArrayDefs.length - 1);
		}

		const jsonDoc = context.jsonDoc;
		if (brepArrayDefs.length > 0) {
			jsonDoc.json.extensions ||= {};
			jsonDoc.json.extensions[EXT_BREP] = { brepArrays: brepArrayDefs } satisfies BREPRootDef;
		}

		context.extensionData[EXT_BREP] = { brepArrayIndexMap };
	}

	/** @hidden */
	public write(context: WriterContext): this {
		const jsonDoc = context.jsonDoc;

		const { brepArrayIndexMap } = context.extensionData[EXT_BREP] as { brepArrayIndexMap: Map<BREPArray, number> };

		for (const node of this.document.getRoot().listNodes()) {
			const brepArray = node.getExtension<BREPArray>(EXT_BREP);
			if (!brepArray) continue;

			const nodeIndex = context.nodeIndexMap.get(node)!;
			const nodeDef = jsonDoc.json.nodes![nodeIndex];

			nodeDef.extensions ||= {};
			nodeDef.extensions[EXT_BREP] = { brepArray: brepArrayIndexMap.get(brepArray)! } satisfies BREPNodeDef;
		}

		return this;
	}
}

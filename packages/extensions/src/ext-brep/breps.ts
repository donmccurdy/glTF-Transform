import { type Accessor, Extension, PropertyType, type ReaderContext, type WriterContext } from '@gltf-transform/core';
import { EXT_BREP } from '../constants.js';
import { BREP_ATTRIBUTE, BREPArray } from './brep-array.js';
import { BREP_ACCESSOR_KEYS } from './constants.js';
import type { BREPAccessorKey } from './types.js';

type BREPArrayDef = Record<BREPAccessorKey, number>;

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
	public readonly prewriteTypes: PropertyType[] = [PropertyType.ACCESSOR];

	public createBREPArray(): BREPArray {
		return new BREPArray(this.document.getGraph());
	}

	/** @hidden */
	public read(context: ReaderContext): this {
		const jsonDoc = context.jsonDoc;

		const nodeDefs = jsonDoc.json.nodes || [];
		nodeDefs.forEach((nodeDef, nodeIndex) => {
			if (!nodeDef.extensions || !nodeDef.extensions[EXT_BREP]) return;

			const brepArrayDef = nodeDef.extensions[EXT_BREP] as BREPArrayDef;
			const brepArray = this.createBREPArray();

			for (const key in brepArrayDef) {
				const accessorKey = key as BREPAccessorKey;
				const accessorIndex = brepArrayDef[accessorKey];
				brepArray.setAccessor(accessorKey, context.accessors[accessorIndex]);
			}

			context.nodes[nodeIndex].setExtension(EXT_BREP, brepArray);
		});

		return this;
	}

	/** @hidden */
	public prewrite(context: WriterContext): this {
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

		return this;
	}

	/** @hidden */
	public write(context: WriterContext): this {
		const jsonDoc = context.jsonDoc;

		this.document
			.getRoot()
			.listNodes()
			.forEach((node) => {
				const brepArray = node.getExtension<BREPArray>(EXT_BREP);
				if (!brepArray) return;

				const nodeIndex = context.nodeIndexMap.get(node)!;
				const nodeDef = jsonDoc.json.nodes![nodeIndex];
				const brepArrayDef: Partial<BREPArrayDef> = {};

				for (const key of BREP_ACCESSOR_KEYS) {
					const accessor = brepArray.getAccessor(key);
					if (accessor) {
						brepArrayDef[key] = context.accessorIndexMap.get(accessor);
					}
				}

				nodeDef.extensions = nodeDef.extensions || {};
				nodeDef.extensions[EXT_BREP] = brepArrayDef;
			});

		return this;
	}
}

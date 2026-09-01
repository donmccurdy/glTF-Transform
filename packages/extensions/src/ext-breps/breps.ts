import { type Accessor, Extension, PropertyType, type ReaderContext, type WriterContext } from '@gltf-transform/core';
import { EXT_BREPS } from '../constants.js';
import { BREP_ATTRIBUTE, BREPArray } from './brep-array.js';

interface BREPArrayDef {
	brepIntersectTol3d: number;
	brepExtent: number;
	brepRegionCount: number;

	regionShellCount: number;
	regionType: number;
}

/**
 * TODO.
 *
 * Properties:
 * - {@link BREPArray}
 */
export class EXTBREPS extends Extension {
	public static readonly EXTENSION_NAME: typeof EXT_BREPS = EXT_BREPS;
	public readonly extensionName: typeof EXT_BREPS = EXT_BREPS;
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
			if (!nodeDef.extensions || !nodeDef.extensions[EXT_BREPS]) return;

			const brepArrayDef = nodeDef.extensions[EXT_BREPS] as BREPArrayDef;
			const brepArray = this.createBREPArray();

			//

			if (brepArrayDef.brepIntersectTol3d !== undefined) {
				brepArray.setBREPIntersectTol3D(context.accessors[brepArrayDef.brepIntersectTol3d]);
			}
			if (brepArrayDef.brepExtent !== undefined) {
				brepArray.setBREPExtent(context.accessors[brepArrayDef.brepExtent]);
			}
			if (brepArrayDef.brepRegionCount !== undefined) {
				brepArray.setBREPRegionCount(context.accessors[brepArrayDef.brepRegionCount]);
			}

			//

			if (brepArrayDef.regionShellCount !== undefined) {
				brepArray.setRegionShellCount(context.accessors[brepArrayDef.regionShellCount]);
			}
			if (brepArrayDef.regionType !== undefined) {
				brepArray.setRegionType(context.accessors[brepArrayDef.regionType]);
			}

			context.nodes[nodeIndex].setExtension(EXT_BREPS, brepArray);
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
				const brepArray = node.getExtension<BREPArray>(EXT_BREPS);
				if (!brepArray) return;

				const nodeIndex = context.nodeIndexMap.get(node)!;
				const nodeDef = jsonDoc.json.nodes![nodeIndex];

				const brepArrayDef = {
					brepIntersectTol3d: context.accessorIndexMap.get(brepArray.getBREPIntersectTol3D()!),
					brepExtent: context.accessorIndexMap.get(brepArray.getBREPExtent()!),
					brepRegionCount: context.accessorIndexMap.get(brepArray.getBREPRegionCount()!),

					regionShellCount: context.accessorIndexMap.get(brepArray.getRegionShellCount()!),
					regionType: context.accessorIndexMap.get(brepArray.getRegionType()!),
				} as BREPArrayDef;

				nodeDef.extensions = nodeDef.extensions || {};
				nodeDef.extensions[EXT_BREPS] = brepArrayDef;
			});

		return this;
	}
}

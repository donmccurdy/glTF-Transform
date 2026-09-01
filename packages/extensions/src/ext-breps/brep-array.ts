import { type Accessor, ExtensionProperty, type IProperty, type Nullable, PropertyType } from '@gltf-transform/core';
import { EXT_BREPS } from '../constants.js';

interface IBREPArray extends IProperty {
	brepIntersectTol3d: Accessor;
	brepExtent: Accessor;
	brepRegionCount: Accessor;
	regionShellCount: Accessor;
	regionType: Accessor;
}

// See BufferViewUsage in `writer-context.ts`.
// TODO(cleanup): Probably split BREP accessors into multiple usage groups for compression.
export const BREP_ATTRIBUTE = 'BREP_ATTRIBUTE';

/**
 * TODO. See {@link EXTBREPS}.
 */
export class BREPArray extends ExtensionProperty<IBREPArray> {
	public static EXTENSION_NAME: typeof EXT_BREPS = EXT_BREPS;
	public declare extensionName: typeof EXT_BREPS;
	public declare propertyType: 'BREPArray';
	public declare parentTypes: [PropertyType.NODE];

	protected init(): void {
		this.extensionName = EXT_BREPS;
		this.propertyType = 'BREPArray';
		this.parentTypes = [PropertyType.NODE];
	}

	protected getDefaults(): Nullable<IBREPArray> {
		return Object.assign(super.getDefaults() as IProperty, {
			brepIntersectTol3d: null,
			brepExtent: null,
			brepRegionCount: null,
			regionShellCount: null,
			regionType: null,
		});
	}

	//

	public getBREPCount(): number {
		return this.getBREPRegionCount()?.getCount() ?? 0;
	}

	public getBREPIntersectTol3D(): Accessor | null {
		return this.getRef('brepIntersectTol3d');
	}

	public setBREPIntersectTol3D(accessor: Accessor | null): this {
		return this.setRef('brepIntersectTol3d', accessor, { usage: BREP_ATTRIBUTE });
	}

	public getBREPExtent(): Accessor | null {
		return this.getRef('brepExtent');
	}

	public setBREPExtent(accessor: Accessor | null): this {
		return this.setRef('brepExtent', accessor, { usage: BREP_ATTRIBUTE });
	}

	public getBREPRegionCount(): Accessor | null {
		return this.getRef('brepRegionCount');
	}

	public setBREPRegionCount(accessor: Accessor | null): this {
		return this.setRef('brepRegionCount', accessor, { usage: BREP_ATTRIBUTE });
	}

	//

	public getRegionShellCount(): Accessor | null {
		return this.getRef('regionShellCount');
	}

	public setRegionShellCount(accessor: Accessor | null): this {
		return this.setRef('regionShellCount', accessor, { usage: BREP_ATTRIBUTE });
	}

	public getRegionType(): Accessor | null {
		return this.getRef('regionType');
	}

	public setRegionType(accessor: Accessor | null): this {
		return this.setRef('regionType', accessor, { usage: BREP_ATTRIBUTE });
	}
}

import { type Accessor, ExtensionProperty, type IExtensibleProperty, type Nullable } from '@gltf-transform/core';
import type { RefKeys } from 'property-graph';
import { EXT_BREP_SURFACE_NURBS } from '../constants.js';
import { BREP_ATTRIBUTE } from '../ext-brep/constants.js';
import { BREP_SURFACE_NURBS_ACCESSOR_KEYS, type BREPSurfaceNURBSAccessorKey } from './constants.js';

type ISurfaceNURBS = IExtensibleProperty & Record<BREPSurfaceNURBSAccessorKey, Accessor>;

/**
 * TODO.
 *
 * See {@link EXTBREPSurfaceNURBS}.
 */
export class SurfaceNURBS extends ExtensionProperty<ISurfaceNURBS> {
	public static EXTENSION_NAME: typeof EXT_BREP_SURFACE_NURBS = EXT_BREP_SURFACE_NURBS;
	public declare extensionName: typeof EXT_BREP_SURFACE_NURBS;
	public declare propertyType: 'SurfaceNURBS';
	public declare parentTypes: ['BREPArray'];

	protected init(): void {
		this.extensionName = EXT_BREP_SURFACE_NURBS;
		this.propertyType = 'SurfaceNURBS';
		this.parentTypes = ['BREPArray'];
	}

	protected getDefaults(): Nullable<ISurfaceNURBS> {
		return Object.assign(
			super.getDefaults() as IExtensibleProperty,
			Object.fromEntries(BREP_SURFACE_NURBS_ACCESSOR_KEYS.map((key) => [key, null])) as Nullable<ISurfaceNURBS>,
		);
	}

	//

	getAccessor(name: RefKeys<ISurfaceNURBS>): Accessor {
		return super.getRef(name) as Accessor;
	}

	setAccessor(key: RefKeys<ISurfaceNURBS>, accessor: Accessor): this {
		return super.setRef(key, accessor, { usage: BREP_ATTRIBUTE });
	}
}

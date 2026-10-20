import { type Accessor, ExtensionProperty, type IExtensibleProperty, type Nullable } from '@gltf-transform/core';
import type { RefKeys } from 'property-graph';
import { KHR_BREP_SURFACE_NURBS } from '../constants.js';
import { BREP_ATTRIBUTE } from '../khr-brep/constants.js';
import { BREP_SURFACE_NURBS_ACCESSOR_KEYS, type BREPSurfaceNURBSAccessorKey } from './constants.js';

type ISurfaceNURBS = IExtensibleProperty & Record<BREPSurfaceNURBSAccessorKey, Accessor>;

/**
 * TODO.
 *
 * See {@link KHRBREPSurfaceNURBS}.
 */
export class SurfaceNURBS extends ExtensionProperty<ISurfaceNURBS> {
	public static EXTENSION_NAME: typeof KHR_BREP_SURFACE_NURBS = KHR_BREP_SURFACE_NURBS;
	public declare extensionName: typeof KHR_BREP_SURFACE_NURBS;
	public declare propertyType: 'SurfaceNURBS';
	public declare parentTypes: ['BREPArray'];

	protected init(): void {
		this.extensionName = KHR_BREP_SURFACE_NURBS;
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

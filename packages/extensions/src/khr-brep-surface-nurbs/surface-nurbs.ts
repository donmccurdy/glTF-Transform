import { type Accessor, ExtensionProperty, type IExtensibleProperty, type Nullable } from '@gltf-transform/core';
import type { RefKeys } from 'property-graph';
import { KHR_BREP_SURFACE_NURBS } from '../constants.js';
import { BREP_ATTRIBUTE } from '../khr-brep/constants.js';
import { BREP_SURFACE_NURBS_ACCESSOR_KEYS, type BrepSurfaceNURBSAccessorKey } from './constants.js';

type ISurfaceNURBS = IExtensibleProperty & Record<BrepSurfaceNURBSAccessorKey, Accessor>;

/**
 * TODO.
 *
 * See {@link KHRBrepSurfaceNURBS}.
 */
export class SurfaceNURBS extends ExtensionProperty<ISurfaceNURBS> {
	public static EXTENSION_NAME: typeof KHR_BREP_SURFACE_NURBS = KHR_BREP_SURFACE_NURBS;
	declare public extensionName: typeof KHR_BREP_SURFACE_NURBS;
	declare public propertyType: 'SurfaceNURBS';
	declare public parentTypes: ['BrepArray'];

	protected init(): void {
		this.extensionName = KHR_BREP_SURFACE_NURBS;
		this.propertyType = 'SurfaceNURBS';
		this.parentTypes = ['BrepArray'];
	}

	protected getDefaults(): Nullable<ISurfaceNURBS> {
		return Object.assign(
			super.getDefaults() as IExtensibleProperty,
			Object.fromEntries(BREP_SURFACE_NURBS_ACCESSOR_KEYS.map((key) => [key, null])) as Nullable<ISurfaceNURBS>,
		);
	}

	/** TODO(impl): Placeholder; per-accessor getters/setters to be added. */
	getAccessor(name: RefKeys<ISurfaceNURBS>): Accessor {
		return super.getRef(name) as Accessor;
	}

	/** TODO(impl): Placeholder; per-accessor getters/setters to be added. */
	setAccessor(key: RefKeys<ISurfaceNURBS>, accessor: Accessor): this {
		return super.setRef(key, accessor, { usage: BREP_ATTRIBUTE });
	}
}

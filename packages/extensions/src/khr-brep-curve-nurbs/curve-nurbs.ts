import { type Accessor, ExtensionProperty, type IExtensibleProperty, type Nullable } from '@gltf-transform/core';
import type { RefKeys } from 'property-graph';
import { KHR_BREP_CURVE_NURBS } from '../constants.js';
import { BREP_ATTRIBUTE } from '../khr-brep/constants.js';
import { BREP_CURVE_NURBS_ACCESSOR_KEYS, type BrepCurveNURBSAccessorKey } from './constants.js';

type ICurveNURBS = IExtensibleProperty & Record<BrepCurveNURBSAccessorKey, Accessor>;

/**
 * TODO.
 *
 * See {@link KHRBrepCurveNURBS}.
 */
export class CurveNURBS extends ExtensionProperty<ICurveNURBS> {
	public static EXTENSION_NAME: typeof KHR_BREP_CURVE_NURBS = KHR_BREP_CURVE_NURBS;
	declare public extensionName: typeof KHR_BREP_CURVE_NURBS;
	declare public propertyType: 'CurveNURBS';
	declare public parentTypes: ['BrepArray'];

	protected init(): void {
		this.extensionName = KHR_BREP_CURVE_NURBS;
		this.propertyType = 'CurveNURBS';
		this.parentTypes = ['BrepArray'];
	}

	protected getDefaults(): Nullable<ICurveNURBS> {
		return Object.assign(
			super.getDefaults() as IExtensibleProperty,
			Object.fromEntries(BREP_CURVE_NURBS_ACCESSOR_KEYS.map((key) => [key, null])) as Nullable<ICurveNURBS>,
		);
	}

	/** TODO(impl): Placeholder; per-accessor getters/setters to be added. */
	getAccessor(name: RefKeys<ICurveNURBS>): Accessor {
		return super.getRef(name) as Accessor;
	}

	/** TODO(impl): Placeholder; per-accessor getters/setters to be added. */
	setAccessor(key: RefKeys<ICurveNURBS>, accessor: Accessor): this {
		return super.setRef(key, accessor, { usage: BREP_ATTRIBUTE });
	}
}

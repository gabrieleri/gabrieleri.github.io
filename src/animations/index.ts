import { runModules } from './core/registry';
import { apertureModule } from './modules/aperture';
import { signatureModule } from './modules/signature';

let initialized = false;

export function startHomeMotion(): void {
  if (initialized) return;
  runModules([apertureModule, signatureModule]);
  initialized = true;
}

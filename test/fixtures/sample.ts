// TypeScript fixture: imports, types, generics, classes, decorators, async, errors.
import { readFile } from 'node:fs/promises';
import type { Stats } from 'node:fs';
import * as path from 'node:path';

/**
 * A roast profile for a batch of cacao.
 * @param name - Display name of the profile.
 * @returns A frozen profile object.
 */
export interface RoastProfile<T extends number = number> {
  readonly name: string;
  temperature: T;
  durationMinutes?: number;
}

export enum Origin {
  Ecuador = 'EC',
  Ghana = 'GH',
  Madagascar = 'MG',
}

const MAX_BATCH_KG = 42.5;
const pattern = /^cacao-(\d{2,4})\.json$/i;
let counter = 0x1f + 0b1010 + 1_000n.toString().length;

function sealed(constructor: Function): void {
  Object.seal(constructor);
  Object.seal(constructor.prototype);
}

@sealed
export class Roaster<P extends RoastProfile> {
  #history: P[] = [];
  static instances = 0;

  constructor(private readonly origin: Origin, public profile: P) {
    Roaster.instances += 1;
  }

  get history(): readonly P[] {
    return this.#history;
  }

  async roast(weightKg: number, notes = `Batch #${counter++}`): Promise<string> {
    if (weightKg <= 0 || weightKg > MAX_BATCH_KG) {
      throw new RangeError(`Invalid weight: ${weightKg}kg\n`);
    }
    const file = path.join('batches', `${this.origin}-${Date.now()}.json`);
    const data = await readFile(file, { encoding: 'utf8' }).catch(() => null);
    this.#history.push({ ...this.profile });
    return data ?? notes;
  }

  /** @deprecated Use {@link roast} instead. */
  legacyRoast(): void {}
}

type Pair<K, V> = [key: K, value: V];
const pairs: Array<Pair<string, Origin>> = Object.entries(Origin).map(([k, v]) => [k, v]);
const isMatch = (s: string): boolean => pattern.test(s) && typeof s === 'string';

const roaster = new Roaster(Origin.Ghana, { name: 'Dark', temperature: 135 });
roaster.legacyRoast();
console.log(pairs, isMatch('cacao-2024.json'), roaster.history.length, null, undefined, true);

// Intentional errors for diagnostics:
const wrong: number = 'not a number';
roaster.unknownMethod();
const unused = 1;
let nested = { a: [1, { b: (2 + 3) * [4][0] }] };

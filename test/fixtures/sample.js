'use strict';
const EventEmitter = require('node:events');

class Grinder extends EventEmitter {
  constructor(speed = 1200) {
    super();
    this.speed = speed;
    this.particles = new Map();
  }

  grind(beans, { fineness = 0.4, ...rest } = {}) {
    const result = beans.filter(Boolean).map((b, i) => ({ id: i, size: b * fineness, ...rest }));
    this.emit('done', result.length);
    return result;
  }
}

const g = new Grinder();
g.on('done', (n) => console.info(`ground ${n} nibs`));
export default g.grind([1, 2, 3], { fineness: 0.25 });

/* Model didàctic propi: paraules de 16 bits i instruccions simbòliques, no SISA. */
(function (root) {
  'use strict';
  const WORD = 65536;
  const SIZE = 32;
  const ins = (op, ...args) => ({ kind: 'instruction', op, args });
  const demos = {
    suma: {
      title: 'Sumar 1 + 2 + 3',
      description: 'Un bucle acumula 3, 2 i 1. El resultat es desa a la cel·la 24.',
      program: [ins('LDI', 0, 3), ins('LDI', 1, 0), ins('LDI', 2, 1),
        ins('ADD', 1, 0), ins('SUB', 0, 2), ins('JZ', 0, 7), ins('JMP', 3),
        ins('ST', 1, 24), ins('HALT')],
      data: { 24: 0 }
    },
    memoria: {
      title: 'Llegir dues dades i desar la suma',
      description: 'Llegeix 7 i 5 de les cel·les 24 i 25. Desa 12 a la cel·la 26.',
      program: [ins('LD', 0, 24), ins('LD', 1, 25), ins('ADD', 0, 1),
        ins('ST', 0, 26), ins('HALT')],
      data: { 24: 7, 25: 5, 26: 0 }
    },
    overflow: {
      title: 'Desbordament unsigned',
      description: '65535 + 1 dona 0 en una paraula de 16 bits i activa carry.',
      program: [ins('LDI', 0, 65535), ins('LDI', 1, 1), ins('ADD', 0, 1),
        ins('ST', 0, 24), ins('HALT')],
      data: { 24: 0 }
    }
  };
  const clone = (x) => JSON.parse(JSON.stringify(x));
  const asWord = (n) => ((n % WORD) + WORD) % WORD;
  const signed = (n) => n >= WORD / 2 ? n - WORD : n;
  function formatInstruction(cell) {
    if (!cell || cell.kind !== 'instruction') return cell ? String(cell.value) : '—';
    const { op, args: a } = cell;
    if (op === 'HALT') return op;
    if (op === 'JMP') return `${op} ${a[0]}`;
    if (op === 'ADD' || op === 'SUB') return `${op} R${a[0]}, R${a[1]}`;
    return `${op} R${a[0]}, ${a[1]}`;
  }
  class Machine {
    constructor(demo = 'suma') { this.reset(demo); }
    reset(demo = 'suma') {
      if (!Object.hasOwn(demos, demo)) throw new Error('Demostració desconeguda');
      this.demo = demo;
      this.memory = Array.from({ length: SIZE }, () => ({ kind: 'data', value: 0 }));
      demos[demo].program.forEach((cell, i) => { this.memory[i] = clone(cell); });
      Object.entries(demos[demo].data).forEach(([addr, value]) => {
        this.memory[Number(addr)] = { kind: 'data', value };
      });
      this.regs = [0, 0, 0, 0];
      this.pc = 0; this.ir = null; this.mar = null; this.mdr = null;
      this.a = null; this.b = null; this.alu = null; this.pending = null;
      this.flags = { zero: false, carry: false, overflow: false };
      this.phase = 'FETCH'; this.cycles = 0; this.instructions = 0;
      this.halted = false; this.fault = null; this.trace = [];
      this.bus = null; this.signals = this.clearSignals();
      this.message = 'La memòria conté el programa i les dades. El primer pas llegirà M[0].';
      return this.snapshot();
    }
    clearSignals() {
      return { MemRead: 0, MemWrite: 0, IRWrite: 0, PCWrite: 0, RegWrite: 0, MARWrite: 0, MDRWrite: 0 };
    }
    snapshot() {
      return clone({ memory: this.memory, regs: this.regs, pc: this.pc, ir: this.ir,
        mar: this.mar, mdr: this.mdr, a: this.a, b: this.b, alu: this.alu,
        pending: this.pending, phase: this.phase, flags: this.flags,
        cycles: this.cycles, instructions: this.instructions,
        halted: this.halted, fault: this.fault, signals: this.signals,
        bus: this.bus, message: this.message });
    }
    address(addr) {
      if (!Number.isInteger(addr) || addr < 0 || addr >= SIZE) throw new Error('Adreça fora de 0..31');
      return addr;
    }
    register(index) {
      if (!Number.isInteger(index) || index < 0 || index >= 4) throw new Error('Registre fora de R0..R3');
      return this.regs[index];
    }
    setData(addr, value) {
      this.address(addr);
      if (this.memory[addr].kind !== 'data') throw new Error('El model no permet substituir codi per dades');
      if (!Number.isInteger(value) || value < 0 || value >= WORD) throw new Error('Dada fora de 0..65535');
      this.memory[addr].value = value;
    }
    finish(message) {
      this.instructions += 1; this.phase = 'FETCH'; this.pending = null; this.message = message;
    }
    step() {
      if (this.halted || this.fault) return this.snapshot();
      const phase = this.phase;
      this.signals = this.clearSignals(); this.bus = null;
      this.cycles += 1;
      try {
        if (phase === 'FETCH') {
          this.mar = this.address(this.pc);
          const cell = this.memory[this.mar];
          if (cell.kind !== 'instruction') throw new Error('El PC apunta a una dada, no a una instrucció simbòlica');
          this.mdr = formatInstruction(cell); this.ir = clone(cell);
          this.bus = { address: this.mar, direction: 'read', value: this.mdr };
          Object.assign(this.signals, { MemRead: 1, IRWrite: 1, PCWrite: 1, MARWrite: 1, MDRWrite: 1 });
          this.pc += 1; this.phase = 'DECODE';
          this.message = `M[${this.mar}] → IR; PC avança a ${this.pc}. La instrucció es conserva a IR.`;
        } else if (phase === 'DECODE') {
          const { op, args } = this.ir;
          const arity = { LDI: 2, LD: 2, ST: 2, ADD: 2, SUB: 2, JZ: 2, JMP: 1, HALT: 0 };
          if (!Object.hasOwn(arity, op) || args.length !== arity[op]) throw new Error('Instrucció no admesa');
          this.a = args.length === 2 ? this.register(args[0]) : null;
          this.b = op === 'ADD' || op === 'SUB' ? this.register(args[1]) :
            args.length === 2 ? args[1] : null;
          this.alu = null; this.phase = 'EXEC';
          this.message = `Descodificació de ${formatInstruction(this.ir)}; es retenen els operands. Encara no s’escriu cap registre.`;
        } else if (phase === 'EXEC') {
          const { op, args } = this.ir;
          if (op === 'LDI') {
            if (!Number.isInteger(args[1]) || args[1] < 0 || args[1] >= WORD) throw new Error('Immediat fora de 16 bits');
            this.pending = { register: args[0], value: args[1] }; this.phase = 'WB';
            this.message = `Immediat ${args[1]} preparat. R${args[0]} canviarà al writeback.`;
          } else if (op === 'ADD' || op === 'SUB') {
            const exact = op === 'ADD' ? this.a + this.b : this.a - this.b;
            const result = asWord(exact);
            const signedExact = op === 'ADD' ? signed(this.a) + signed(this.b) : signed(this.a) - signed(this.b);
            this.alu = result;
            this.flags = { zero: result === 0, carry: op === 'ADD' ? exact >= WORD : exact < 0,
              overflow: signedExact < -32768 || signedExact > 32767 };
            this.pending = { register: args[0], value: result }; this.phase = 'WB';
            this.message = `ALU: ${this.a} ${op === 'ADD' ? '+' : '−'} ${this.b} = ${exact}; es conserven 16 bits: ${result}.`;
          } else if (op === 'LD' || op === 'ST') {
            this.mar = this.address(args[1]); this.signals.MARWrite = 1;
            if (op === 'ST') { this.mdr = this.a; this.signals.MDRWrite = 1; }
            this.phase = 'MEM';
            this.message = `Adreça ${this.mar} preparada. ${op === 'ST' ? 'MDR conserva la dada a escriure.' : 'La lectura es farà al pas MEM.'}`;
          } else if (op === 'JZ' || op === 'JMP') {
            const target = this.address(op === 'JMP' ? args[0] : args[1]);
            const taken = op === 'JMP' || this.a === 0;
            if (taken) { this.pc = target; this.signals.PCWrite = 1; }
            this.finish(taken ? `Salt pres: PC ← ${target}.` : `Salt no pres: R${args[0]} = ${this.a}; PC continua a ${this.pc}.`);
          } else if (op === 'HALT') {
            this.halted = true; this.instructions += 1; this.phase = 'ATURAT';
            this.message = 'HALT: execució acabada. Pots inspeccionar la memòria i la traça.';
          }
        } else if (phase === 'MEM') {
          const { op, args } = this.ir;
          const cell = this.memory[this.mar];
          if (cell.kind !== 'data') throw new Error('Aquest model simbòlic exclou llegir/escriure instruccions com a dades');
          if (op === 'LD') {
            this.mdr = cell.value; this.signals.MemRead = 1; this.signals.MDRWrite = 1;
            this.bus = { address: this.mar, direction: 'read', value: this.mdr };
            this.pending = { register: args[0], value: this.mdr }; this.phase = 'WB';
            this.message = `M[${this.mar}] → MDR = ${this.mdr}. La dada es desarà a R${args[0]} al writeback.`;
          } else {
            cell.value = this.mdr; this.signals.MemWrite = 1;
            this.bus = { address: this.mar, direction: 'write', value: this.mdr };
            this.finish(`M[${this.mar}] ← ${this.mdr}. ST no escriu al banc de registres.`);
          }
        } else if (phase === 'WB') {
          const { register, value } = this.pending;
          this.register(register); this.regs[register] = value; this.signals.RegWrite = 1;
          this.finish(`R${register} ← ${value}; instrucció completada.`);
        } else throw new Error('Fase desconeguda');
      } catch (err) {
        this.fault = err.message; this.phase = 'ERROR'; this.message = err.message;
      }
      this.trace.push({ cycle: this.cycles, phase, instruction: formatInstruction(this.ir),
        pc: this.pc, regs: [...this.regs], bus: clone(this.bus), message: this.message });
      return this.snapshot();
    }
    run(limit = 1000) {
      for (let i = 0; i < limit && !this.halted && !this.fault; i += 1) this.step();
      if (!this.halted && !this.fault) throw new Error('Límit de passos assolit; pot haver-hi un bucle');
      return this.snapshot();
    }
  }
  const api = { Machine, demos, formatInstruction, signed, WORD, SIZE };
  root.AularibitVonNeumann = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(globalThis);

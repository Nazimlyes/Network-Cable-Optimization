const readline = require("readline");


class DisjointSet {
  constructor(nodes) {
    this.parent = new Map();
    for (const n of nodes) this.parent.set(n, n);
  }

  find(x) {
    if (!this.parent.has(x)) this.parent.set(x, x);
    if (this.parent.get(x) !== x) {
      this.parent.set(x, this.find(this.parent.get(x)));
    }
    return this.parent.get(x);
  }

  union(a, b) {
    const rootA = this.find(a);
    const rootB = this.find(b);
    if (rootA === rootB) return false; 
    this.parent.set(rootB, rootA);
    return true;
  }
}

class OfficeCableNetwork {
  constructor(computers = [], cables = []) {
    this.computers = new Set(computers);
    this.cables = [...cables]; 

  addCable(from, to, cost) {
    const a = String(from).trim();
    const b = String(to).trim();
    const w = Number(cost);
    if (!a || !b || a === b || !Number.isFinite(w) || w < 0) {
      throw new Error("Invalid connection: use two distinct computers and cost >= 0");
    }
    this.computers.add(a);
    this.computers.add(b);
    this.cables.push({ from: a, to: b, cost: w });
  }

  getMST() {
    const sorted = [...this.cables].sort((x, y) => x.cost - y.cost);
    const ds = new DisjointSet(this.computers);
    const edges = [];
    let totalCost = 0;

    for (const cable of sorted) {
      if (ds.union(cable.from, cable.to)) {
        edges.push(cable);
        totalCost += cable.cost;
        if (edges.length === this.computers.size - 1) break;
      }
    }

    return {
      edges,
      totalCost,
      connected: this.computers.size <= 1 || edges.length === this.computers.size - 1,
    };
  }
}

function runSample() {
  const net = new OfficeCableNetwork(
    ["PC-1", "PC-2", "PC-3", "Router"],
    [
      { from: "Router", to: "PC-1", cost: 4 },
      { from: "Router", to: "PC-2", cost: 2 },
      { from: "PC-1", to: "PC-2", cost: 5 },
      { from: "PC-2", to: "PC-3", cost: 3 },
      { from: "PC-1", to: "PC-3", cost: 6 },
    ]
  );
  const { edges, totalCost, connected } = net.getMST();
  console.log("Selected cables:", edges);
  console.log("Total cost:", totalCost, "| Connected:", connected);
}

function runCLI() {
  const net = new OfficeCableNetwork();
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  console.log("Enter '<ComputerA> <ComputerB> <Cost>' or 'done':");

  const ask = () => {
    rl.question("> ", (line) => {
      const text = line.trim();
      if (text.toLowerCase() === "done") {
        const { edges, totalCost, connected } = net.getMST();
        edges.forEach((e) => console.log(`${e.from} -- ${e.to} (${e.cost})`));
        console.log("Total cost:", totalCost);
        if (!connected) console.log("Warning: network is disconnected.");
        return rl.close();
      }
      const [a, b, cost] = text.split(/\s+/);
      try {
        net.addCable(a, b, cost);
        console.log("Added.");
      } catch (err) {
        console.log(err.message);
      }
      ask();
    });
  };
  ask();
}

if (require.main === module) {
  process.argv.includes("--cli") ? runCLI() : runSample();
}

module.exports = { DisjointSet, OfficeCableNetwork };
const MAX_REPAIR_ITERATIONS = 50;

export interface Shop {
  id: string;
  frequency: number;
  zone: string;
}

export interface Chromosome {
  genes: number[];
  shopPartitions: { shopId: string; startIdx: number; endIdx: number }[];
  fitness?: FitnessValues;
  rank?: number;
  crowdingDistance?: number;
}

interface ChromosomeWithSortingData extends Chromosome {
  _dominationCount: number;
  _dominatedSolutions: Chromosome[];
}

export interface FitnessValues {
  timeViolation: number;
  spacingVariance: number;
  weekdayConsistency: number;
  zoneViolation: number;
  workingDays: number;
}

export interface GAConfig {
  populationSize: number;
  generations: number;
  mutationRate: number;
  maxDailyTime: number;
  shopVisitTime: number;
  selectedMonth: { year: number; month: number };
}

export interface ZoneDistanceInfo {
  distanceMatrix: number[][];
  nodeIds: string[];
  edges: { source: string; target: string; travelTime: number }[];
}

function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

export function calculateZoneRouteTime(
  zoneInfo: ZoneDistanceInfo,
  shopIds: string[],
  shopVisitTime: number
): number {
  const warehouseId = zoneInfo.nodeIds.find((id) => id.includes("warehouse"));
  if (!warehouseId) return 0;

  const warehouseIdx = zoneInfo.nodeIds.indexOf(warehouseId);
  if (warehouseIdx === -1) return 0;

  const shopIndices = shopIds
    .map((shopId) => zoneInfo.nodeIds.indexOf(shopId))
    .filter((idx) => idx !== -1);

  if (shopIndices.length === 0) return 0;

  let routeTime = 0;

  routeTime += zoneInfo.distanceMatrix[warehouseIdx][shopIndices[0]];

  for (let i = 0; i < shopIndices.length - 1; i++) {
    routeTime += zoneInfo.distanceMatrix[shopIndices[i]][shopIndices[i + 1]];
  }

  routeTime +=
    zoneInfo.distanceMatrix[shopIndices[shopIndices.length - 1]][warehouseIdx];

  const totalTime = routeTime + shopIndices.length * shopVisitTime;
  return totalTime;
}

export class SchedulingNSGA2 {
  private shops: Shop[];
  private config: GAConfig;
  private zoneDistanceInfo: Map<string, ZoneDistanceInfo>;
  private maxDay: number;

  constructor(
    shops: Shop[],
    config: GAConfig,
    zoneDistanceInfo: Map<string, ZoneDistanceInfo>
  ) {
    this.shops = shops;
    this.config = config;
    this.zoneDistanceInfo = zoneDistanceInfo;
    this.maxDay = getDaysInMonth(
      config.selectedMonth.year,
      config.selectedMonth.month
    );
  }

  private createRandomChromosome(): Chromosome {
    const genes: number[] = [];
    const shopPartitions: {
      shopId: string;
      startIdx: number;
      endIdx: number;
    }[] = [];
    let currentIdx = 0;

    for (const shop of this.shops) {
      const startIdx = currentIdx;
      const days = new Set<number>();

      while (days.size < shop.frequency) {
        const randomDay = Math.floor(Math.random() * this.maxDay) + 1;
        days.add(randomDay);
      }

      const sortedDays = Array.from(days).sort((a, b) => a - b);
      genes.push(...sortedDays);

      currentIdx += shop.frequency;
      const endIdx = currentIdx - 1;

      shopPartitions.push({
        shopId: shop.id,
        startIdx,
        endIdx,
      });
    }

    return { genes, shopPartitions };
  }

  private hasZoneConflict(
    chromosome: Chromosome,
    day: number,
    zone: string,
    excludeShopId: string
  ): boolean {
    for (const partition of chromosome.shopPartitions) {
      if (partition.shopId === excludeShopId) continue;

      const shop = this.shops.find((s) => s.id === partition.shopId)!;
      if (shop.zone === zone) continue;

      for (let i = partition.startIdx; i <= partition.endIdx; i++) {
        if (chromosome.genes[i] === day) {
          return true;
        }
      }
    }
    return false;
  }

  private repairChromosome(chromosome: Chromosome): void {
    for (const partition of chromosome.shopPartitions) {
      const { startIdx, endIdx, shopId } = partition;
      const shop = this.shops.find((s) => s.id === shopId)!;
      const days = new Set<number>();

      for (let i = startIdx; i <= endIdx; i++) {
        const day = chromosome.genes[i];

        if (days.has(day)) {
          let newDay: number;
          let iterations = 0;
          do {
            newDay = Math.floor(Math.random() * this.maxDay) + 1;
            iterations++;
            if (iterations >= MAX_REPAIR_ITERATIONS) {
              break;
            }
          } while (
            days.has(newDay) ||
            this.hasZoneConflict(chromosome, newDay, shop.zone, shopId)
          );

          chromosome.genes[i] = newDay;
          days.add(newDay);
        } else {
          if (this.hasZoneConflict(chromosome, day, shop.zone, shopId)) {
            let newDay: number;
            let iterations = 0;
            do {
              newDay = Math.floor(Math.random() * this.maxDay) + 1;
              iterations++;
              if (iterations >= MAX_REPAIR_ITERATIONS) {
                break;
              }
            } while (
              days.has(newDay) ||
              this.hasZoneConflict(chromosome, newDay, shop.zone, shopId)
            );

            chromosome.genes[i] = newDay;
            days.add(newDay);
          } else {
            days.add(day);
          }
        }
      }
    }
  }

  private uniformCrossover(
    parentA: Chromosome,
    parentB: Chromosome
  ): Chromosome {
    const child: Chromosome = {
      genes: new Array(parentA.genes.length),
      shopPartitions: parentA.shopPartitions.map((p) => ({ ...p })),
    };

    for (let i = 0; i < parentA.genes.length; i++) {
      child.genes[i] =
        Math.random() < 0.5 ? parentA.genes[i] : parentB.genes[i];
    }

    this.repairChromosome(child);

    return child;
  }

  private mutate(chromosome: Chromosome): void {
    for (let i = 0; i < chromosome.genes.length; i++) {
      if (Math.random() < this.config.mutationRate) {
        if (Math.random() < 0.5) {
          let newDay = chromosome.genes[i] + (Math.random() < 0.5 ? -1 : 1);
          if (newDay < 1) newDay = this.maxDay;
          if (newDay > this.maxDay) newDay = 1;
          chromosome.genes[i] = newDay;
        } else {
          chromosome.genes[i] = Math.floor(Math.random() * this.maxDay) + 1;
        }
      }
    }

    this.repairChromosome(chromosome);
  }

  private calculateFitness(chromosome: Chromosome): FitnessValues {
    const dailyTime = new Array(this.maxDay + 1).fill(0);
    const shopVisits: Map<string, number[]> = new Map();
    const dailyZones: Map<number, Set<string>> = new Map();
    const dailyShopsByZone: Map<number, Map<string, string[]>> = new Map();
    const workingDaysSet = new Set<number>();

    let isBroken = false;

    for (const partition of chromosome.shopPartitions) {
      const shop = this.shops.find((s) => s.id === partition.shopId)!;
      const visits: number[] = [];
      const visitDays = new Set<number>();

      for (let i = partition.startIdx; i <= partition.endIdx; i++) {
        const day = chromosome.genes[i];
        visits.push(day);

        if (visitDays.has(day)) {
          isBroken = true;
        }
        visitDays.add(day);
        workingDaysSet.add(day);

        if (!dailyZones.has(day)) {
          dailyZones.set(day, new Set());
          dailyShopsByZone.set(day, new Map());
        }
        dailyZones.get(day)!.add(shop.zone);

        if (!dailyShopsByZone.get(day)!.has(shop.zone)) {
          dailyShopsByZone.get(day)!.set(shop.zone, []);
        }
        dailyShopsByZone.get(day)!.get(shop.zone)!.push(shop.id);
      }

      shopVisits.set(
        shop.id,
        visits.sort((a, b) => a - b)
      );
    }

    for (const [day, zoneShopsMap] of dailyShopsByZone) {
      for (const [zone, shopIds] of zoneShopsMap) {
        const zoneInfo = this.zoneDistanceInfo.get(zone);
        if (!zoneInfo) continue;

        const totalTime = calculateZoneRouteTime(
          zoneInfo,
          shopIds,
          this.config.shopVisitTime
        );
        dailyTime[day] += totalTime;
      }
    }

    let timeViolation = 0;
    for (let day = 1; day <= this.maxDay; day++) {
      if (dailyTime[day] > this.config.maxDailyTime) {
        timeViolation += dailyTime[day] - this.config.maxDailyTime;
      }
    }

    let zoneViolation = 0;
    for (const [, zones] of dailyZones) {
      if (zones.size > 1) {
        zoneViolation += zones.size - 1;
      }
    }

    let totalSpacingVariance = 0;
    for (const [, visits] of shopVisits) {
      if (visits.length <= 1) continue;

      const gaps: number[] = [];

      gaps.push(visits[0] - 1);

      for (let i = 1; i < visits.length; i++) {
        gaps.push(visits[i] - visits[i - 1]);
      }

      gaps.push(this.maxDay - visits[visits.length - 1]);

      const meanGap = gaps.reduce((sum, gap) => sum + gap, 0) / gaps.length;
      const variance =
        gaps.reduce((sum, gap) => sum + Math.pow(gap - meanGap, 2), 0) /
        gaps.length;
      totalSpacingVariance += Math.sqrt(variance);
    }

    let totalWeekdayVariation = 0;
    const allWeekdays = new Set<number>();

    for (const [, visits] of shopVisits) {
      const shopWeekdays = new Set<number>();
      for (const day of visits) {
        const date = new Date(
          this.config.selectedMonth.year,
          this.config.selectedMonth.month - 1,
          day
        );
        shopWeekdays.add(date.getDay());
        allWeekdays.add(date.getDay());
      }
      totalWeekdayVariation += shopWeekdays.size - 1;
    }

    totalWeekdayVariation += allWeekdays.size * 5;

    if (isBroken) {
      zoneViolation += 10;
      timeViolation += 10;
    }

    const workingDays = workingDaysSet.size;

    return {
      timeViolation,
      spacingVariance: totalSpacingVariance,
      weekdayConsistency: totalWeekdayVariation,
      zoneViolation,
      workingDays,
    };
  }

  private dominates(a: FitnessValues, b: FitnessValues): boolean {
    const aValues = [
      a.timeViolation,
      a.spacingVariance,
      a.weekdayConsistency,
      a.zoneViolation,
      a.workingDays,
    ];
    const bValues = [
      b.timeViolation,
      b.spacingVariance,
      b.weekdayConsistency,
      b.zoneViolation,
      b.workingDays,
    ];

    let betterInOne = false;
    for (let i = 0; i < aValues.length; i++) {
      if (aValues[i] > bValues[i]) return false;
      if (aValues[i] < bValues[i]) betterInOne = true;
    }

    return betterInOne;
  }

  private fastNonDominatedSort(population: Chromosome[]): Chromosome[][] {
    const fronts: Chromosome[][] = [[]];
    const populationWithData = population as ChromosomeWithSortingData[];

    for (const p of populationWithData) {
      p.rank = 0;
      p._dominationCount = 0;
      p._dominatedSolutions = [];

      for (const q of populationWithData) {
        if (p === q) continue;

        if (this.dominates(p.fitness!, q.fitness!)) {
          p._dominatedSolutions.push(q);
        } else if (this.dominates(q.fitness!, p.fitness!)) {
          p._dominationCount++;
        }
      }

      if (p._dominationCount === 0) {
        p.rank = 0;
        fronts[0].push(p);
      }
    }

    let currentRank = 0;
    while (fronts[currentRank] && fronts[currentRank].length > 0) {
      const nextFront: Chromosome[] = [];

      for (const p of fronts[currentRank]) {
        const pWithData = p as ChromosomeWithSortingData;

        for (const q of pWithData._dominatedSolutions) {
          const qWithData = q as ChromosomeWithSortingData;
          qWithData._dominationCount--;

          if (qWithData._dominationCount === 0) {
            q.rank = currentRank + 1;
            nextFront.push(q);
          }
        }
      }

      currentRank++;
      if (nextFront.length > 0) {
        fronts.push(nextFront);
      }
    }

    return fronts.filter((f) => f.length > 0);
  }

  private calculateCrowdingDistance(front: Chromosome[]): void {
    const n = front.length;

    for (const individual of front) {
      individual.crowdingDistance = 0;
    }

    const objectives = [
      "timeViolation",
      "spacingVariance",
      "weekdayConsistency",
      "zoneViolation",
      "workingDays",
    ] as const;

    for (const obj of objectives) {
      front.sort((a, b) => a.fitness![obj] - b.fitness![obj]);

      const minValue = front[0].fitness![obj];
      const maxValue = front[n - 1].fitness![obj];
      const range = maxValue - minValue;

      front[0].crowdingDistance = Infinity;
      front[n - 1].crowdingDistance = Infinity;

      if (range === 0) continue;

      for (let i = 1; i < n - 1; i++) {
        const distance =
          (front[i + 1].fitness![obj] - front[i - 1].fitness![obj]) / range;
        front[i].crowdingDistance! += distance;
      }
    }
  }

  private tournamentSelection(
    population: Chromosome[],
    tournamentSize: number = 2
  ): Chromosome {
    const tournament: Chromosome[] = [];

    for (let i = 0; i < tournamentSize; i++) {
      const idx = Math.floor(Math.random() * population.length);
      tournament.push(population[idx]);
    }

    tournament.sort((a, b) => {
      if (a.rank !== b.rank) {
        return a.rank! - b.rank!;
      }
      return b.crowdingDistance! - a.crowdingDistance!;
    });

    return tournament[0];
  }

  public run(
    onProgress?: (generation: number, paretoFront: Chromosome[]) => void
  ): Chromosome[] {
    let population: Chromosome[] = [];
    for (let i = 0; i < this.config.populationSize; i++) {
      population.push(this.createRandomChromosome());
    }

    for (const individual of population) {
      individual.fitness = this.calculateFitness(individual);
    }

    const initialFronts = this.fastNonDominatedSort(population);
    for (const front of initialFronts) {
      this.calculateCrowdingDistance(front);
    }

    for (
      let generation = 0;
      generation < this.config.generations;
      generation++
    ) {
      const offspring: Chromosome[] = [];

      while (offspring.length < this.config.populationSize) {
        const parent1 = this.tournamentSelection(population);
        const parent2 = this.tournamentSelection(population);

        const child = this.uniformCrossover(parent1, parent2);
        this.mutate(child);

        child.fitness = this.calculateFitness(child);
        offspring.push(child);
      }

      const combined = [...population, ...offspring];

      const fronts = this.fastNonDominatedSort(combined);

      for (const front of fronts) {
        this.calculateCrowdingDistance(front);
      }

      population = [];
      for (const front of fronts) {
        if (population.length + front.length <= this.config.populationSize) {
          population.push(...front);
        } else {
          const remaining = this.config.populationSize - population.length;
          front.sort((a, b) => b.crowdingDistance! - a.crowdingDistance!);
          population.push(...front.slice(0, remaining));
          break;
        }
      }

      if (onProgress) {
        onProgress(generation + 1, fronts[0]);
      }
    }

    const finalFronts = this.fastNonDominatedSort(population);
    return finalFronts[0];
  }

  public async runAsync(
    onProgress?: (generation: number, paretoFront: Chromosome[]) => void,
    delayMs: number = 10
  ): Promise<Chromosome[]> {
    let population: Chromosome[] = [];
    for (let i = 0; i < this.config.populationSize; i++) {
      population.push(this.createRandomChromosome());
    }

    for (const individual of population) {
      individual.fitness = this.calculateFitness(individual);
    }

    const initialFronts = this.fastNonDominatedSort(population);
    for (const front of initialFronts) {
      this.calculateCrowdingDistance(front);
    }

    if (onProgress) {
      onProgress(0, initialFronts[0]);
    }

    for (
      let generation = 0;
      generation < this.config.generations;
      generation++
    ) {
      const offspring: Chromosome[] = [];

      while (offspring.length < this.config.populationSize) {
        const parent1 = this.tournamentSelection(population);
        const parent2 = this.tournamentSelection(population);

        const child = this.uniformCrossover(parent1, parent2);
        this.mutate(child);

        child.fitness = this.calculateFitness(child);
        offspring.push(child);
      }

      const combined = [...population, ...offspring];

      const fronts = this.fastNonDominatedSort(combined);

      for (const front of fronts) {
        this.calculateCrowdingDistance(front);
      }

      population = [];
      for (const front of fronts) {
        if (population.length + front.length <= this.config.populationSize) {
          population.push(...front);
        } else {
          const remaining = this.config.populationSize - population.length;
          front.sort((a, b) => b.crowdingDistance! - a.crowdingDistance!);
          population.push(...front.slice(0, remaining));
          break;
        }
      }

      if (onProgress) {
        onProgress(generation + 1, fronts[0]);
      }

      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }

    const finalFronts = this.fastNonDominatedSort(population);
    return finalFronts[0];
  }
}

export function runNSGA2(
  shops: Shop[],
  config: GAConfig,
  zoneDistanceInfo: Map<string, ZoneDistanceInfo>,
  onProgress?: (generation: number, paretoFront: Chromosome[]) => void
): Chromosome[] {
  const optimizer = new SchedulingNSGA2(shops, config, zoneDistanceInfo);
  return optimizer.run(onProgress);
}

export async function runNSGA2Async(
  shops: Shop[],
  config: GAConfig,
  zoneDistanceInfo: Map<string, ZoneDistanceInfo>,
  onProgress?: (generation: number, paretoFront: Chromosome[]) => void,
  delayMs: number = 10
): Promise<Chromosome[]> {
  const optimizer = new SchedulingNSGA2(shops, config, zoneDistanceInfo);
  return optimizer.runAsync(onProgress, delayMs);
}

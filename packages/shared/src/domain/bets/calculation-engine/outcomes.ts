import type { CalculatedLegValues, ScenarioOutcomeRow, ScenarioOutcomeSummary } from './types';
import { roundToCents } from './primitives';

export function buildTwoLegOutcomeSummary(args: {
  main: CalculatedLegValues;
  hedge1: CalculatedLegValues;
  mainRiskRaw: number;
  mainProfitRaw: number;
  hedge1RiskRaw: number;
  hedge1ProfitRaw: number;
  retainedProfitRaw: number;
  hedge1WinsLabel?: string;
}): ScenarioOutcomeSummary {
  const {
    main,
    hedge1,
    mainRiskRaw,
    mainProfitRaw,
    hedge1RiskRaw,
    hedge1ProfitRaw,
    retainedProfitRaw,
    hedge1WinsLabel = "Gana la cobertura",
  } = args;
  const mainBalance = roundToCents(mainProfitRaw + hedge1RiskRaw);
  const hedge1Balance = roundToCents(
    hedge1ProfitRaw + mainRiskRaw + retainedProfitRaw,
  );
  const rows: ScenarioOutcomeRow[] = [
    {
      key: "mainWins",
      label: "Gana la apuesta principal",
      main: roundToCents(mainProfitRaw),
      hedge1: roundToCents(hedge1RiskRaw),
      balance: mainBalance,
      yield:
        main.stake === 0 ? 0 : roundToCents((mainBalance / main.stake) * 100),
    },
    {
      key: "hedge1Wins",
      label: hedge1WinsLabel,
      main: roundToCents(mainRiskRaw),
      hedge1: roundToCents(hedge1ProfitRaw),
      balance: hedge1Balance,
      yield:
        hedge1.stake === 0
          ? 0
          : roundToCents((hedge1Balance / hedge1.stake) * 100),
    },
  ];

  return buildOutcomeSummary({
    main,
    hedge1,
    rows,
    mainWins: {
      mainProfit: rows[0].main,
      hedge1Risk: rows[0].hedge1,
      balance: rows[0].balance,
      yield: rows[0].yield,
    },
    hedge1Wins: {
      mainRisk: rows[1].main,
      hedge1Profit: rows[1].hedge1,
      balance: rows[1].balance,
      yield: rows[1].yield,
    },
    totalGain: main.profit + hedge1.profit + retainedProfitRaw,
  });
}

export function buildThreeLegDutchingOutcomeSummary(args: {
  main: CalculatedLegValues;
  hedge1: CalculatedLegValues;
  hedge2: CalculatedLegValues;
  mainRiskRaw: number;
  mainProfitRaw: number;
  hedge1RiskRaw: number;
  hedge1ProfitRaw: number;
  hedge2RiskRaw: number;
  hedge2ProfitRaw: number;
  retainedProfitRaw: number;
}): ScenarioOutcomeSummary {
  const {
    main,
    hedge1,
    hedge2,
    mainRiskRaw,
    mainProfitRaw,
    hedge1RiskRaw,
    hedge1ProfitRaw,
    hedge2RiskRaw,
    hedge2ProfitRaw,
    retainedProfitRaw,
  } = args;
  const mainBalance = roundToCents(
    mainProfitRaw + hedge1RiskRaw + hedge2RiskRaw,
  );
  const hedge1Balance = roundToCents(
    mainRiskRaw + hedge1ProfitRaw + hedge2RiskRaw + retainedProfitRaw,
  );
  const hedge2Balance = roundToCents(
    mainRiskRaw + hedge1RiskRaw + hedge2ProfitRaw + retainedProfitRaw,
  );
  const rows: ScenarioOutcomeRow[] = [
    {
      key: "mainWins",
      label: "Gana la apuesta principal",
      main: roundToCents(mainProfitRaw),
      hedge1: roundToCents(hedge1RiskRaw),
      hedge2: roundToCents(hedge2RiskRaw),
      balance: mainBalance,
      yield:
        main.stake === 0 ? 0 : roundToCents((mainBalance / main.stake) * 100),
    },
    {
      key: "hedge1Wins",
      label: "Gana la segunda apuesta",
      main: roundToCents(mainRiskRaw),
      hedge1: roundToCents(hedge1ProfitRaw),
      hedge2: roundToCents(hedge2RiskRaw),
      balance: hedge1Balance,
      yield:
        hedge1.stake === 0
          ? 0
          : roundToCents((hedge1Balance / hedge1.stake) * 100),
    },
    {
      key: "hedge2Wins",
      label: "Gana la tercera apuesta",
      main: roundToCents(mainRiskRaw),
      hedge1: roundToCents(hedge1RiskRaw),
      hedge2: roundToCents(hedge2ProfitRaw),
      balance: hedge2Balance,
      yield:
        hedge2.stake === 0
          ? 0
          : roundToCents((hedge2Balance / hedge2.stake) * 100),
    },
  ];

  return buildOutcomeSummary({
    main,
    hedge1,
    hedge2,
    rows,
    mainWins: {
      mainProfit: rows[0].main,
      hedge1Risk: rows[0].hedge1,
      hedge2Risk: rows[0].hedge2,
      balance: rows[0].balance,
      yield: rows[0].yield,
    },
    hedge1Wins: {
      mainRisk: rows[1].main,
      hedge1Profit: rows[1].hedge1,
      hedge2Risk: rows[1].hedge2,
      balance: rows[1].balance,
      yield: rows[1].yield,
    },
    hedge2Wins: {
      mainRisk: rows[2].main,
      hedge1Risk: rows[2].hedge1,
      hedge2Profit: rows[2].hedge2 ?? 0,
      balance: rows[2].balance,
      yield: rows[2].yield,
    },
    totalGain: main.profit + hedge1.profit + hedge2.profit + retainedProfitRaw,
  });
}

export function buildCombinedTwoLinesOutcomeSummary(args: {
  main: CalculatedLegValues;
  hedge1: CalculatedLegValues;
  hedge2: CalculatedLegValues;
  mainRiskRaw: number;
  mainProfitRaw: number;
  hedge1RiskRaw: number;
  hedge1ProfitRaw: number;
  hedge2RiskRaw: number;
  hedge2ProfitRaw: number;
  retainedProfitRaw: number;
}): ScenarioOutcomeSummary {
  const {
    main,
    hedge1,
    hedge2,
    mainRiskRaw,
    mainProfitRaw,
    hedge1RiskRaw,
    hedge1ProfitRaw,
    hedge2RiskRaw,
    hedge2ProfitRaw,
    retainedProfitRaw,
  } = args;
  const hedge1Balance = roundToCents(
    mainRiskRaw + hedge1ProfitRaw + retainedProfitRaw,
  );
  const hedge2Balance = roundToCents(
    mainRiskRaw + hedge1RiskRaw + hedge2ProfitRaw + retainedProfitRaw,
  );
  const mainBalance = roundToCents(
    mainProfitRaw + hedge1RiskRaw + hedge2RiskRaw,
  );
  const rows: ScenarioOutcomeRow[] = [
    {
      key: "hedge1Wins",
      label: "Pierde selección 1",
      main: roundToCents(mainRiskRaw),
      hedge1: roundToCents(hedge1ProfitRaw),
      hedge2: 0,
      balance: hedge1Balance,
      yield:
        hedge1.stake === 0
          ? 0
          : roundToCents((hedge1Balance / hedge1.stake) * 100),
    },
    {
      key: "hedge2Wins",
      label: "Gana selección 1 y pierde selección 2",
      main: roundToCents(mainRiskRaw),
      hedge1: roundToCents(hedge1RiskRaw),
      hedge2: roundToCents(hedge2ProfitRaw),
      balance: hedge2Balance,
      yield:
        hedge2.stake === 0
          ? 0
          : roundToCents((hedge2Balance / hedge2.stake) * 100),
    },
    {
      key: "mainWins",
      label: "Gana la combinada",
      main: roundToCents(mainProfitRaw),
      hedge1: roundToCents(hedge1RiskRaw),
      hedge2: roundToCents(hedge2RiskRaw),
      balance: mainBalance,
      yield:
        main.stake === 0 ? 0 : roundToCents((mainBalance / main.stake) * 100),
    },
  ];

  return buildOutcomeSummary({
    main,
    hedge1,
    hedge2,
    rows,
    mainWins: {
      mainProfit: rows[2].main,
      hedge1Risk: rows[2].hedge1,
      hedge2Risk: rows[2].hedge2,
      balance: rows[2].balance,
      yield: rows[2].yield,
    },
    hedge1Wins: {
      mainRisk: rows[0].main,
      hedge1Profit: rows[0].hedge1,
      hedge2Profit: rows[0].hedge2,
      balance: rows[0].balance,
      yield: rows[0].yield,
    },
    hedge2Wins: {
      mainRisk: rows[1].main,
      hedge1Risk: rows[1].hedge1,
      hedge2Profit: rows[1].hedge2 ?? 0,
      balance: rows[1].balance,
      yield: rows[1].yield,
    },
    totalGain: main.profit + hedge1.profit + hedge2.profit + retainedProfitRaw,
  });
}

export function buildThreeLegUnmatchedOutcomeSummary(args: {
  main: CalculatedLegValues;
  hedge1: CalculatedLegValues;
  hedge2: CalculatedLegValues;
  mainRiskRaw: number;
  mainProfitRaw: number;
  hedge1RiskRaw: number;
  hedge1ProfitRaw: number;
  hedge2RiskRaw: number;
  hedge2ProfitRaw: number;
  retainedProfitRaw: number;
}): ScenarioOutcomeSummary {
  const {
    main,
    hedge1,
    hedge2,
    mainRiskRaw,
    mainProfitRaw,
    hedge1RiskRaw,
    hedge1ProfitRaw,
    hedge2RiskRaw,
    hedge2ProfitRaw,
    retainedProfitRaw,
  } = args;
  const mainBalance = roundToCents(
    mainProfitRaw + hedge1RiskRaw + hedge2RiskRaw,
  );
  const hedgeBalance = roundToCents(
    mainRiskRaw + hedge1ProfitRaw + hedge2ProfitRaw + retainedProfitRaw,
  );
  const rows: ScenarioOutcomeRow[] = [
    {
      key: "mainWins",
      label: "Gana la apuesta principal",
      main: roundToCents(mainProfitRaw),
      hedge1: roundToCents(hedge1RiskRaw),
      hedge2: roundToCents(hedge2RiskRaw),
      balance: mainBalance,
      yield:
        main.stake === 0 ? 0 : roundToCents((mainBalance / main.stake) * 100),
    },
    {
      key: "hedge1Wins",
      label: "Gana la cobertura original",
      main: roundToCents(mainRiskRaw),
      hedge1: roundToCents(hedge1ProfitRaw),
      hedge2: roundToCents(hedge2ProfitRaw),
      balance: hedgeBalance,
      yield:
        hedge1.stake === 0
          ? 0
          : roundToCents((hedgeBalance / hedge1.stake) * 100),
    },
    {
      key: "hedge2Wins",
      label: "Gana la nueva cobertura",
      main: roundToCents(mainRiskRaw),
      hedge1: roundToCents(hedge1ProfitRaw),
      hedge2: roundToCents(hedge2ProfitRaw),
      balance: hedgeBalance,
      yield:
        hedge2.stake === 0
          ? 0
          : roundToCents((hedgeBalance / hedge2.stake) * 100),
    },
  ];

  return buildOutcomeSummary({
    main,
    hedge1,
    hedge2,
    rows,
    mainWins: {
      mainProfit: rows[0].main,
      hedge1Risk: rows[0].hedge1,
      hedge2Risk: rows[0].hedge2,
      balance: rows[0].balance,
      yield: rows[0].yield,
    },
    hedge1Wins: {
      mainRisk: rows[1].main,
      hedge1Profit: rows[1].hedge1,
      hedge2Profit: rows[1].hedge2,
      balance: rows[1].balance,
      yield: rows[1].yield,
    },
    hedge2Wins: {
      mainRisk: rows[2].main,
      hedge1Profit: rows[2].hedge1,
      hedge2Profit: rows[2].hedge2 ?? 0,
      balance: rows[2].balance,
      yield: rows[2].yield,
    },
    totalGain: main.profit + hedge1.profit + hedge2.profit + retainedProfitRaw,
  });
}

export function buildThreeLegPrepaymentOutcomeSummary(args: {
  main: CalculatedLegValues;
  hedge1: CalculatedLegValues;
  hedge2: CalculatedLegValues;
  mainProfitRaw: number;
  hedge1RiskRaw: number;
  hedge1ProfitRaw: number;
  hedge2RiskRaw: number;
  hedge2ProfitRaw: number;
}): ScenarioOutcomeSummary {
  const {
    main,
    hedge1,
    hedge2,
    mainProfitRaw,
    hedge1RiskRaw,
    hedge1ProfitRaw,
    hedge2RiskRaw,
    hedge2ProfitRaw,
  } = args;
  const mainBalance = roundToCents(
    mainProfitRaw + hedge1RiskRaw + hedge2ProfitRaw,
  );
  const hedge1Balance = roundToCents(
    mainProfitRaw + hedge1ProfitRaw + hedge2RiskRaw,
  );
  const rows: ScenarioOutcomeRow[] = [
    {
      key: "mainWins",
      label: "Gana la apuesta principal",
      main: roundToCents(mainProfitRaw),
      hedge1: roundToCents(hedge1RiskRaw),
      hedge2: roundToCents(hedge2ProfitRaw),
      balance: mainBalance,
      yield:
        main.stake === 0 ? 0 : roundToCents((mainBalance / main.stake) * 100),
    },
    {
      key: "hedge1Wins",
      label: "Gana la cobertura",
      main: roundToCents(mainProfitRaw),
      hedge1: roundToCents(hedge1ProfitRaw),
      hedge2: roundToCents(hedge2RiskRaw),
      balance: hedge1Balance,
      yield:
        hedge1.stake === 0
          ? 0
          : roundToCents((hedge1Balance / hedge1.stake) * 100),
    },
    {
      key: "hedge2Wins",
      label: "Gana la nueva apuesta",
      main: roundToCents(mainProfitRaw),
      hedge1: roundToCents(hedge1RiskRaw),
      hedge2: roundToCents(hedge2ProfitRaw),
      balance: mainBalance,
      yield:
        hedge2.stake === 0
          ? 0
          : roundToCents((mainBalance / hedge2.stake) * 100),
    },
  ];

  return buildOutcomeSummary({
    main,
    hedge1,
    hedge2,
    rows,
    mainWins: {
      mainProfit: rows[0].main,
      hedge1Risk: rows[0].hedge1,
      hedge2Risk: rows[0].hedge2,
      balance: rows[0].balance,
      yield: rows[0].yield,
    },
    hedge1Wins: {
      mainRisk: 0,
      mainProfit: rows[1].main,
      hedge1Profit: rows[1].hedge1,
      hedge2Risk: rows[1].hedge2,
      balance: rows[1].balance,
      yield: rows[1].yield,
    },
    hedge2Wins: {
      mainProfit: rows[2].main,
      hedge1Risk: rows[2].hedge1,
      hedge2Profit: rows[2].hedge2 ?? 0,
      balance: rows[2].balance,
      yield: rows[2].yield,
    },
    totalGain: main.profit + hedge1.profit + hedge2.profit,
  });
}

function buildOutcomeSummary(args: {
  main: CalculatedLegValues;
  hedge1: CalculatedLegValues;
  hedge2?: CalculatedLegValues;
  rows: ScenarioOutcomeRow[];
  mainWins: ScenarioOutcomeSummary["mainWins"];
  hedge1Wins: ScenarioOutcomeSummary["hedge1Wins"];
  hedge2Wins?: ScenarioOutcomeSummary["hedge2Wins"];
  totalGain: number;
}): ScenarioOutcomeSummary {
  const {
    main,
    hedge1,
    hedge2,
    rows,
    mainWins,
    hedge1Wins,
    hedge2Wins,
    totalGain,
  } = args;
  const turnover = roundToCents(
    main.stake + hedge1.stake + (hedge2?.stake ?? 0),
  );
  const guaranteedBalance = roundToCents(
    Math.min(...rows.map((row) => row.balance)),
  );
  const risk = roundToCents(main.risk + hedge1.risk + (hedge2?.risk ?? 0));

  return {
    mainWins,
    hedge1Wins,
    hedge2Wins,
    rows,
    totals: {
      mainStake: main.stake,
      hedge1Stake: hedge1.stake,
      hedge2Stake: hedge2?.stake,
      turnover,
      risk,
      guaranteedBalance,
      totalGain: roundToCents(totalGain),
      yield:
        turnover === 0 ? 0 : roundToCents((guaranteedBalance / turnover) * 100),
    },
  };
}

export function emptyScenarioOutcomeSummary(): ScenarioOutcomeSummary {
  return {
    mainWins: {
      mainProfit: 0,
      hedge1Risk: 0,
      balance: 0,
      yield: 0,
    },
    hedge1Wins: {
      mainRisk: 0,
      hedge1Profit: 0,
      balance: 0,
      yield: 0,
    },
    rows: [],
    totals: {
      mainStake: 0,
      hedge1Stake: 0,
      turnover: 0,
      risk: 0,
      guaranteedBalance: 0,
      totalGain: 0,
      yield: 0,
    },
  };
}

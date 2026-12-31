export type HousingGeography = "Peel" | "Brampton" | "Caledon" | "Mississauga";
export type HomeTypeKey = "totalAll" | "detached" | "semi" | "townRow" | "condoApt";

export interface HousingRecord {
  geography: HousingGeography;
  year: number;
  detached: number | null;
  semi: number | null;
  townRow: number | null;
  condoApt: number | null;
  totalAll: number | null;
}

export const HOME_TYPE_LABELS: Record<HomeTypeKey, string> = {
  totalAll: "All Home Types",
  detached: "Detached",
  semi: "Semi-Detached",
  townRow: "Town / Row Attached",
  condoApt: "Condo / Apartment",
};

/**
 * Verified 72-row historical resale dataset from
 * https://github.com/Bradramnarinesingh/House-Prices-Prediction/blob/main/Average_Resale_Home_Prices.csv
 * Covers Peel (aggregate), Brampton, Caledon, and Mississauga from 2005 through 2022.
 */
export const PEEL_HOUSING_DATA: readonly HousingRecord[] = [
  {
    "geography": "Brampton",
    "year": 2005,
    "detached": 323758,
    "semi": 254874,
    "townRow": 214353,
    "condoApt": 167515,
    "totalAll": 281372
  },
  {
    "geography": "Brampton",
    "year": 2006,
    "detached": 342700,
    "semi": 266421,
    "townRow": 217557,
    "condoApt": 167334,
    "totalAll": 295284
  },
  {
    "geography": "Brampton",
    "year": 2007,
    "detached": 358529,
    "semi": 276981,
    "townRow": 233997,
    "condoApt": 172762,
    "totalAll": 310168
  },
  {
    "geography": "Brampton",
    "year": 2008,
    "detached": 370280,
    "semi": 286825,
    "townRow": 240412,
    "condoApt": 174256,
    "totalAll": 316039
  },
  {
    "geography": "Brampton",
    "year": 2009,
    "detached": 376986,
    "semi": 285679,
    "townRow": 242199,
    "condoApt": 162620,
    "totalAll": 328297
  },
  {
    "geography": "Brampton",
    "year": 2010,
    "detached": 410281,
    "semi": 311392,
    "townRow": 259041,
    "condoApt": 184130,
    "totalAll": 351928
  },
  {
    "geography": "Brampton",
    "year": 2011,
    "detached": 444911,
    "semi": 335678,
    "townRow": 355351,
    "condoApt": 199364,
    "totalAll": 392294
  },
  {
    "geography": "Brampton",
    "year": 2012,
    "detached": 475532,
    "semi": 363383,
    "townRow": 304246,
    "condoApt": 209906,
    "totalAll": 404960
  },
  {
    "geography": "Brampton",
    "year": 2013,
    "detached": 493996,
    "semi": 373042,
    "townRow": 314958,
    "condoApt": 213160,
    "totalAll": 421257
  },
  {
    "geography": "Brampton",
    "year": 2014,
    "detached": 516822,
    "semi": 395550,
    "townRow": 341623,
    "condoApt": 224716,
    "totalAll": 444004
  },
  {
    "geography": "Brampton",
    "year": 2015,
    "detached": 572828,
    "semi": 440909,
    "townRow": 364744,
    "condoApt": 235220,
    "totalAll": 487165
  },
  {
    "geography": "Brampton",
    "year": 2016,
    "detached": 685158,
    "semi": 531978,
    "townRow": 453263,
    "condoApt": 271131,
    "totalAll": 584339
  },
  {
    "geography": "Brampton",
    "year": 2017,
    "detached": 821470,
    "semi": 638809,
    "townRow": 554093,
    "condoApt": 346679,
    "totalAll": 699719
  },
  {
    "geography": "Brampton",
    "year": 2018,
    "detached": 812747,
    "semi": 635223,
    "townRow": 560519,
    "condoApt": 365493,
    "totalAll": 697179
  },
  {
    "geography": "Brampton",
    "year": 2019,
    "detached": 845154,
    "semi": 671519,
    "townRow": 587537,
    "condoApt": 405448,
    "totalAll": 727324
  },
  {
    "geography": "Brampton",
    "year": 2020,
    "detached": 967788,
    "semi": 762760,
    "townRow": 664387,
    "condoApt": 459855,
    "totalAll": 839164
  },
  {
    "geography": "Brampton",
    "year": 2021,
    "detached": 1236360,
    "semi": 930988,
    "townRow": 797861,
    "condoApt": 515491,
    "totalAll": 1041504
  },
  {
    "geography": "Brampton",
    "year": 2022,
    "detached": 1388272,
    "semi": 1075709,
    "townRow": 924245,
    "condoApt": 618960,
    "totalAll": 1173816
  },
  {
    "geography": "Caledon",
    "year": 2005,
    "detached": 414490,
    "semi": 268848,
    "townRow": 255694,
    "condoApt": null,
    "totalAll": 389026
  },
  {
    "geography": "Caledon",
    "year": 2006,
    "detached": 465860,
    "semi": 285056,
    "townRow": 210055,
    "condoApt": null,
    "totalAll": 428410
  },
  {
    "geography": "Caledon",
    "year": 2007,
    "detached": 478253,
    "semi": 296170,
    "townRow": 291809,
    "condoApt": null,
    "totalAll": 440400
  },
  {
    "geography": "Caledon",
    "year": 2008,
    "detached": 502852,
    "semi": 311997,
    "townRow": 306998,
    "condoApt": null,
    "totalAll": 466443
  },
  {
    "geography": "Caledon",
    "year": 2009,
    "detached": 479448,
    "semi": 307959,
    "townRow": 298404,
    "condoApt": null,
    "totalAll": 450019
  },
  {
    "geography": "Caledon",
    "year": 2010,
    "detached": 570960,
    "semi": 340831,
    "townRow": 321122,
    "condoApt": 413629,
    "totalAll": 527835
  },
  {
    "geography": "Caledon",
    "year": 2011,
    "detached": 996535,
    "semi": 343466,
    "townRow": 355106,
    "condoApt": 411936,
    "totalAll": 867099
  },
  {
    "geography": "Caledon",
    "year": 2012,
    "detached": 598570,
    "semi": 388352,
    "townRow": 363199,
    "condoApt": 411000,
    "totalAll": 559220
  },
  {
    "geography": "Caledon",
    "year": 2013,
    "detached": 630313,
    "semi": 408870,
    "townRow": 380779,
    "condoApt": 443955,
    "totalAll": 581163
  },
  {
    "geography": "Caledon",
    "year": 2014,
    "detached": 657952,
    "semi": 431656,
    "townRow": 407186,
    "condoApt": 427700,
    "totalAll": 612312
  },
  {
    "geography": "Caledon",
    "year": 2015,
    "detached": 749039,
    "semi": 472656,
    "townRow": 454528,
    "condoApt": 445900,
    "totalAll": 685189
  },
  {
    "geography": "Caledon",
    "year": 2016,
    "detached": 856597,
    "semi": 581122,
    "townRow": 531805,
    "condoApt": 501586,
    "totalAll": 798843
  },
  {
    "geography": "Caledon",
    "year": 2017,
    "detached": 1060860,
    "semi": 677843,
    "townRow": 632368,
    "condoApt": 600875,
    "totalAll": 955988
  },
  {
    "geography": "Caledon",
    "year": 2018,
    "detached": 1015623,
    "semi": 674390,
    "townRow": 637097,
    "condoApt": 662667,
    "totalAll": 925448
  },
  {
    "geography": "Caledon",
    "year": 2019,
    "detached": 1040004,
    "semi": 693131,
    "townRow": 658003,
    "condoApt": 667333,
    "totalAll": 946675
  },
  {
    "geography": "Caledon",
    "year": 2020,
    "detached": 1237933,
    "semi": 767637,
    "townRow": 737418,
    "condoApt": 581250,
    "totalAll": 1119791
  },
  {
    "geography": "Caledon",
    "year": 2021,
    "detached": 1626330,
    "semi": 924186,
    "townRow": 901905,
    "condoApt": 759120,
    "totalAll": 1464115
  },
  {
    "geography": "Caledon",
    "year": 2022,
    "detached": 1803703,
    "semi": 1137607,
    "townRow": 1010855,
    "condoApt": 779173,
    "totalAll": 1613867
  },
  {
    "geography": "Mississauga",
    "year": 2005,
    "detached": 429495,
    "semi": 287977,
    "townRow": 241339,
    "condoApt": 188735,
    "totalAll": 310449
  },
  {
    "geography": "Mississauga",
    "year": 2006,
    "detached": 458339,
    "semi": 304735,
    "townRow": 252994,
    "condoApt": 184008,
    "totalAll": 321468
  },
  {
    "geography": "Mississauga",
    "year": 2007,
    "detached": 490913,
    "semi": 320646,
    "townRow": 296154,
    "condoApt": 204022,
    "totalAll": 349808
  },
  {
    "geography": "Mississauga",
    "year": 2008,
    "detached": 499316,
    "semi": 335510,
    "townRow": 279358,
    "condoApt": 213634,
    "totalAll": 344577
  },
  {
    "geography": "Mississauga",
    "year": 2009,
    "detached": 526220,
    "semi": 332486,
    "townRow": 285389,
    "condoApt": 216024,
    "totalAll": 370052
  },
  {
    "geography": "Mississauga",
    "year": 2010,
    "detached": 592460,
    "semi": 372807,
    "townRow": 306673,
    "condoApt": 235352,
    "totalAll": 399497
  },
  {
    "geography": "Mississauga",
    "year": 2011,
    "detached": 621410,
    "semi": 399428,
    "townRow": 352912,
    "condoApt": 252925,
    "totalAll": 426867
  },
  {
    "geography": "Mississauga",
    "year": 2012,
    "detached": 679948,
    "semi": 428701,
    "townRow": 349970,
    "condoApt": 264427,
    "totalAll": 459035
  },
  {
    "geography": "Mississauga",
    "year": 2013,
    "detached": 704708,
    "semi": 452748,
    "townRow": 365609,
    "condoApt": 263107,
    "totalAll": 480022
  },
  {
    "geography": "Mississauga",
    "year": 2014,
    "detached": 747722,
    "semi": 488940,
    "townRow": 394099,
    "condoApt": 277202,
    "totalAll": 506579
  },
  {
    "geography": "Mississauga",
    "year": 2015,
    "detached": 822136,
    "semi": 535026,
    "townRow": 423155,
    "condoApt": 288309,
    "totalAll": 546203
  },
  {
    "geography": "Mississauga",
    "year": 2016,
    "detached": 969494,
    "semi": 617655,
    "townRow": 483828,
    "condoApt": 317677,
    "totalAll": 628067
  },
  {
    "geography": "Mississauga",
    "year": 2017,
    "detached": 1136207,
    "semi": 727001,
    "townRow": 585195,
    "condoApt": 393947,
    "totalAll": 722747
  },
  {
    "geography": "Mississauga",
    "year": 2018,
    "detached": 1064967,
    "semi": 714750,
    "townRow": 585803,
    "condoApt": 428205,
    "totalAll": 705439
  },
  {
    "geography": "Mississauga",
    "year": 2019,
    "detached": 1105480,
    "semi": 754021,
    "townRow": 623722,
    "condoApt": 479939,
    "totalAll": 759998
  },
  {
    "geography": "Mississauga",
    "year": 2020,
    "detached": 1260633,
    "semi": 849880,
    "townRow": 686655,
    "condoApt": 531742,
    "totalAll": 881332
  },
  {
    "geography": "Mississauga",
    "year": 2021,
    "detached": 1552372,
    "semi": 1005290,
    "townRow": 810565,
    "condoApt": 585538,
    "totalAll": 1015660
  },
  {
    "geography": "Mississauga",
    "year": 2022,
    "detached": 1650723,
    "semi": 1118599,
    "townRow": 921778,
    "condoApt": 680724,
    "totalAll": 1118391
  },
  {
    "geography": "Peel",
    "year": 2005,
    "detached": 379563,
    "semi": 272975,
    "townRow": 232402,
    "condoApt": 185545,
    "totalAll": 302347
  },
  {
    "geography": "Peel",
    "year": 2006,
    "detached": 403983,
    "semi": 286683,
    "townRow": 242141,
    "condoApt": 181612,
    "totalAll": 315765
  },
  {
    "geography": "Peel",
    "year": 2007,
    "detached": 426748,
    "semi": 300114,
    "townRow": 275389,
    "condoApt": 200007,
    "totalAll": 337846
  },
  {
    "geography": "Peel",
    "year": 2008,
    "detached": 436051,
    "semi": 311912,
    "townRow": 266747,
    "condoApt": 207780,
    "totalAll": 337813
  },
  {
    "geography": "Peel",
    "year": 2009,
    "detached": 450303,
    "semi": 310069,
    "townRow": 272436,
    "condoApt": 209093,
    "totalAll": 357030
  },
  {
    "geography": "Peel",
    "year": 2010,
    "detached": 500785,
    "semi": 342253,
    "townRow": 290925,
    "condoApt": 228835,
    "totalAll": 385528
  },
  {
    "geography": "Peel",
    "year": 2011,
    "detached": 560789,
    "semi": 366544,
    "townRow": 353361,
    "condoApt": 245276,
    "totalAll": 432048
  },
  {
    "geography": "Peel",
    "year": 2012,
    "detached": 569118,
    "semi": 394655,
    "townRow": 333021,
    "condoApt": 255391,
    "totalAll": 440207
  },
  {
    "geography": "Peel",
    "year": 2013,
    "detached": 592364,
    "semi": 410686,
    "townRow": 347344,
    "condoApt": 255583,
    "totalAll": 459493
  },
  {
    "geography": "Peel",
    "year": 2014,
    "detached": 621503,
    "semi": 440637,
    "townRow": 374468,
    "condoApt": 269418,
    "totalAll": 484721
  },
  {
    "geography": "Peel",
    "year": 2015,
    "detached": 683692,
    "semi": 483763,
    "townRow": 399990,
    "condoApt": 279773,
    "totalAll": 526376
  },
  {
    "geography": "Peel",
    "year": 2016,
    "detached": 805812,
    "semi": 568374,
    "townRow": 471260,
    "condoApt": 310287,
    "totalAll": 615827
  },
  {
    "geography": "Peel",
    "year": 2017,
    "detached": 955080,
    "semi": 674505,
    "townRow": 572186,
    "condoApt": 387085,
    "totalAll": 723143
  },
  {
    "geography": "Peel",
    "year": 2018,
    "detached": 918775,
    "semi": 669612,
    "townRow": 576129,
    "condoApt": 418178,
    "totalAll": 713353
  },
  {
    "geography": "Peel",
    "year": 2019,
    "detached": 954453,
    "semi": 704245,
    "townRow": 607653,
    "condoApt": 466729,
    "totalAll": 754250
  },
  {
    "geography": "Peel",
    "year": 2020,
    "detached": 1093289,
    "semi": 796684,
    "townRow": 678029,
    "condoApt": 519389,
    "totalAll": 875514
  },
  {
    "geography": "Peel",
    "year": 2021,
    "detached": 1378651,
    "semi": 959784,
    "townRow": 807758,
    "condoApt": 574351,
    "totalAll": 1052704
  },
  {
    "geography": "Peel",
    "year": 2022,
    "detached": 1524220,
    "semi": 1094896,
    "townRow": 926429,
    "condoApt": 671103,
    "totalAll": 1171961
  }
] as const;

export function getSeriesByGeography(geography: HousingGeography): HousingRecord[] {
  return PEEL_HOUSING_DATA.filter((row) => row.geography === geography).sort(
    (a, b) => a.year - b.year
  );
}

export function computeCagr(startValue: number, endValue: number, years: number): number {
  if (startValue <= 0 || endValue <= 0 || years <= 0) return 0;
  return Number((((endValue / startValue) ** (1 / years) - 1) * 100).toFixed(2));
}

/**
 * Exact damped compound-growth projection formula implemented in House_Prices_Prediction.py
 * for out-of-sample future years (where tree-based GradientBoostingRegressor cannot extrapolate).
 */
export function computeConservativeProjection(
  lastKnownPrice: number,
  avgAnnualChange: number,
  yearsAhead: number
): number {
  if (yearsAhead <= 0) return lastKnownPrice;
  const conservativeGrowth = avgAnnualChange * 0.8;
  const decayFactor = 0.9 ** yearsAhead;
  const growthRate = conservativeGrowth * decayFactor;
  const rawProjected = lastKnownPrice * (1 + growthRate) ** yearsAhead;
  const maxPrice = lastKnownPrice * (1.15 ** yearsAhead);
  const clamped = Math.min(maxPrice, Math.max(lastKnownPrice, rawProjected));
  return Math.round(clamped);
}

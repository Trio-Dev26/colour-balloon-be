/** Error messages returned by the plan routes (Plans & Payment spec). */
export const PLAN_ERRORS = {
  NOT_FOUND: (id: string) => `Plan ${id} not found`,
  FREE_HAS_NO_PRICE: 'A Free plan has no price. Leave priceUsd out.',
  PAID_NEEDS_PRICE: 'A Paid plan needs a USD price (priceUsd).',
  // R1
  ONE_ACTIVE_FREE:
    'This audience already has an active Free plan. Set that one Inactive first.',
  NAME_EN_TAKEN: 'This tab already has a plan with this English name',
  NAME_MY_TAKEN: 'This tab already has a plan with this Myanmar name',
  REORDER_MISMATCH: 'planIds must list every plan of the audience exactly once',
} as const;

export const PLAN_UNIQUE_VIOLATIONS: Readonly<Record<string, string>> = {
  plans_one_active_free_per_audience: PLAN_ERRORS.ONE_ACTIVE_FREE,
  plans_audience_name_en_key: PLAN_ERRORS.NAME_EN_TAKEN,
  plans_audience_name_my_key: PLAN_ERRORS.NAME_MY_TAKEN,
};

export const PLAN_LIMITS = {
  MAX_NAME: 100,
  MAX_DESCRIPTION: 500,
  MAX_DURATION_DAYS: 3650,
} as const;

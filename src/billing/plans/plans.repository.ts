import { Injectable } from '@nestjs/common';
import type { Plan as PlanRow, Prisma } from '../../../generated/prisma/client';
import type { PlanAudience, PlanType } from '../../../generated/prisma/enums';
import { PrismaService } from '../../prisma/prisma.service';
import { recordPriceChange, toDollars } from '../pricing';

export interface PlanFilter {
  audience?: PlanAudience;
  type?: PlanType;
  active?: boolean;
}

type PlanUpdate = Omit<Prisma.PlanUpdateInput, 'audience'> & {
  audience?: PlanAudience;
};

/** Next position at the end of an audience's list. */
async function nextSequence(
  tx: Prisma.TransactionClient,
  audience: PlanAudience,
): Promise<number> {
  // Serialises concurrent writes for one audience, so two plans never share a position.
  await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`plans:${audience}`}))`;
  const { _max } = await tx.plan.aggregate({
    where: { audience },
    _max: { sequence: true },
  });
  return (_max.sequence ?? 0) + 1;
}

/** A plan with its DECIMAL price as a plain number, so the API sends 13 and not "13". */
const toPlan = ({ priceUsd, ...plan }: PlanRow) => ({
  ...plan,
  priceUsd: toDollars(priceUsd),
});

const PLAN_ORDER = [
  { audience: 'asc' },
  { sequence: 'asc' },
] as const satisfies Prisma.PlanOrderByWithRelationInput[];

/** All database access for plans. Throws Prisma errors untouched; the service interprets them. */
@Injectable()
export class PlansRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(filter: PlanFilter) {
    const rows = await this.prisma.plan.findMany({
      where: filter,
      orderBy: PLAN_ORDER,
    });
    return rows.map(toPlan);
  }

  async findById(id: string) {
    const row = await this.prisma.plan.findUnique({ where: { id } });
    return row && toPlan(row);
  }

  /** Adds the plan at the end of its audience's list. */
  create(data: Omit<Prisma.PlanCreateInput, 'sequence'>) {
    return this.prisma.$transaction(async (tx) =>
      toPlan(
        await tx.plan.create({
          data: { ...data, sequence: await nextSequence(tx, data.audience) },
        }),
      ),
    );
  }

  /**
   * Updates the plan and logs a price change in the same transaction. A plan moved to
   * the other audience goes to the end of that list. Throws P2025 when the plan doesn't
   * exist, P2002 on a taken name or the one-active-Free index.
   */
  update(id: string, data: PlanUpdate, adminId: string) {
    return this.prisma.$transaction(async (tx) => {
      const current = await tx.plan.findUniqueOrThrow({ where: { id } });
      const moved = data.audience && data.audience !== current.audience;
      // ponytail: the old tab keeps a gap in its sequence; order is unaffected, and the next drag renumbers it.
      const sequence = moved
        ? await nextSequence(tx, data.audience as PlanAudience)
        : undefined;
      const updated = await tx.plan.update({
        where: { id },
        data: { ...data, sequence },
      });
      await recordPriceChange(
        tx,
        { planId: id },
        current.priceUsd,
        updated.priceUsd,
        adminId,
      );
      return toPlan(updated);
    });
  }

  /** Sets each plan's position to its index in `planIds` (1-based), atomically. */
  async reorder(audience: PlanAudience, planIds: string[]): Promise<void> {
    await this.prisma.$transaction(
      planIds.map((id, index) =>
        this.prisma.plan.update({
          where: { id, audience },
          data: { sequence: index + 1 },
        }),
      ),
    );
  }

  /** Throws P2025 when the plan doesn't exist. */
  async delete(id: string): Promise<void> {
    await this.prisma.plan.delete({ where: { id } });
  }
}

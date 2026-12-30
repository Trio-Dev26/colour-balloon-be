import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PlanType } from '../../../generated/prisma/enums';
import {
  isPrismaError,
  violatedConstraint,
} from '../../prisma/prisma-error.util';
import { CreatePlanDto } from './dto/create-plan.dto';
import { ListPlansQueryDto } from './dto/list-plans-query.dto';
import { ReorderPlansDto } from './dto/reorder-plans.dto';
import { UpdatePlanDto } from './dto/update-plan.dto';
import { PLAN_ERRORS, PLAN_UNIQUE_VIOLATIONS } from './plan.constants';
import { PlansRepository } from './plans.repository';

/** Admin management of subscription plans (Plans & Payment spec, Phase 1). */
@Injectable()
export class PlansService {
  constructor(private readonly plansRepository: PlansRepository) {}

  findAll(filter: ListPlansQueryDto) {
    return this.plansRepository.findAll(filter);
  }

  async findOne(id: string) {
    const plan = await this.plansRepository.findById(id);
    if (!plan) throw this.notFound(id);
    return plan;
  }

  /** Starts Inactive, so a second Free plan can be drafted while the first is live (R1). */
  create(dto: CreatePlanDto) {
    this.checkPrice(dto.type, dto.priceUsd);
    return this.write(() => this.plansRepository.create(dto));
  }

  /** Audience and type can change too; Free → Paid needs a price, Paid → Free drops it. */
  async update(id: string, dto: UpdatePlanDto, adminId: string) {
    const current = await this.findOne(id);
    // TODO(R6): once orders, subscriptions and trials exist, refuse an audience or type
    // change with 409 when any of them references the plan.
    const type = dto.type ?? current.type;
    const price =
      type === PlanType.FREE
        ? dto.priceUsd
        : (dto.priceUsd ?? current.priceUsd ?? undefined);
    this.checkPrice(type, price);
    const data = type === PlanType.FREE ? { ...dto, priceUsd: null } : dto;
    return this.write(() => this.plansRepository.update(id, data, adminId), id);
  }

  /** The list toggle. Inactive plans are hidden from customers (R6). */
  setActive(id: string, active: boolean, adminId: string) {
    return this.write(
      () => this.plansRepository.update(id, { active }, adminId),
      id,
    );
  }

  async reorder({ audience, planIds }: ReorderPlansDto) {
    const current = await this.plansRepository.findAll({ audience });
    const currentIds = new Set(current.map((plan) => plan.id));
    const isSameSet =
      planIds.length === currentIds.size &&
      planIds.every((id) => currentIds.has(id));
    if (!isSameSet) throw new BadRequestException(PLAN_ERRORS.REORDER_MISMATCH);

    await this.plansRepository.reorder(audience, planIds);
    return this.plansRepository.findAll({ audience });
  }

  async remove(id: string): Promise<void> {
    // TODO(R6): once orders, subscriptions and trials exist, refuse with 409
    // "set it Inactive instead" when any of them references the plan.
    try {
      await this.plansRepository.delete(id);
    } catch (error) {
      if (id && isPrismaError(error, 'P2025')) throw this.notFound(id);
      throw error;
    }
  }

  /** FREE plans have no price; PAID plans need one. The database CHECK is the backstop. */
  private checkPrice(type: PlanType, priceUsd: unknown) {
    if (type === PlanType.FREE && priceUsd !== undefined) {
      throw new BadRequestException(PLAN_ERRORS.FREE_HAS_NO_PRICE);
    }
    if (type === PlanType.PAID && priceUsd === undefined) {
      throw new BadRequestException(PLAN_ERRORS.PAID_NEEDS_PRICE);
    }
  }

  /** Maps a duplicate name or second active Free plan to 409, a missing plan to 404. */
  private async write<T>(run: () => Promise<T>, id?: string): Promise<T> {
    try {
      return await run();
    } catch (error) {
      if (isPrismaError(error, 'P2002')) {
        const message = PLAN_UNIQUE_VIOLATIONS[violatedConstraint(error) ?? ''];
        if (message) throw new ConflictException(message);
      }
      if (id && isPrismaError(error, 'P2025')) throw this.notFound(id);
      throw error;
    }
  }

  private notFound(id: string) {
    return new NotFoundException(PLAN_ERRORS.NOT_FOUND(id));
  }
}

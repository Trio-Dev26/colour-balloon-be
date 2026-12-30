import { Module } from '@nestjs/common';
import { PlansController } from './plans/plans.controller';
import { PlansRepository } from './plans/plans.repository';
import { PlansService } from './plans/plans.service';

/** Plans & payment (Phase 1). Checkout, orders and subscriptions join here later. */
@Module({
  controllers: [PlansController],
  providers: [PlansService, PlansRepository],
})
export class BillingModule {}

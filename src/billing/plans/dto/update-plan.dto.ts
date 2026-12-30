import { PartialType } from '@nestjs/swagger';
import { CreatePlanDto } from './create-plan.dto';

/**
 * Any create field. Changing `audience` moves the plan to the end of the other tab;
 * changing `type` to FREE drops the price. Status has its own route.
 */
export class UpdatePlanDto extends PartialType(CreatePlanDto) {}

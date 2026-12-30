import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { PlanAudience, PlanType } from '../../../../generated/prisma/enums';
import { BooleanQuery } from '../../../common/decorators/boolean-query.decorator';

/** Not paginated: each audience has a handful of plans, and drag-and-drop needs them all. */
export class ListPlansQueryDto {
  @ApiPropertyOptional({ enum: PlanAudience, enumName: 'PlanAudience' })
  @IsOptional()
  @IsEnum(PlanAudience)
  audience?: PlanAudience;

  @ApiPropertyOptional({ enum: PlanType, enumName: 'PlanType' })
  @IsOptional()
  @IsEnum(PlanType)
  type?: PlanType;

  @ApiPropertyOptional({ type: Boolean })
  @BooleanQuery()
  active?: boolean;
}

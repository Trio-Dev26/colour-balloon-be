import { applyDecorators } from '@nestjs/common';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { PlanAudience, PlanType } from '../../../../generated/prisma/enums';
import { Trim } from '../../../common/decorators/trim.decorator';
import { RequiredText } from '../../../curriculum/shared/fields';
import { PriceUsd } from '../../pricing';
import { PLAN_LIMITS } from '../plan.constants';

const OptionalDescription = (example: string) =>
  applyDecorators(
    ApiPropertyOptional({ example, maxLength: PLAN_LIMITS.MAX_DESCRIPTION }),
    IsOptional(),
    Trim(),
    IsString(),
    MaxLength(PLAN_LIMITS.MAX_DESCRIPTION),
  );

/** New plans start Inactive, at the end of their audience's list. */
export class CreatePlanDto {
  @ApiProperty({ enum: PlanAudience, enumName: 'PlanAudience' })
  @IsEnum(PlanAudience)
  audience: PlanAudience;

  @ApiProperty({
    enum: PlanType,
    enumName: 'PlanType',
    description: 'FREE = free trial (no price); PAID needs priceUsd',
  })
  @IsEnum(PlanType)
  type: PlanType;

  @RequiredText(PLAN_LIMITS.MAX_NAME, '3 months')
  nameEn: string;

  @RequiredText(PLAN_LIMITS.MAX_NAME, '၃ လ')
  nameMy: string;

  @OptionalDescription('All modules, progress dashboard, certificates')
  descriptionEn?: string;

  @OptionalDescription('မော်ဂျူးအားလုံး၊ တိုးတက်မှု၊ လက်မှတ်များ')
  descriptionMy?: string;

  @ApiProperty({
    example: 90,
    minimum: 1,
    maximum: PLAN_LIMITS.MAX_DURATION_DAYS,
    description: 'Days of access per purchase, e.g. 14 for a trial',
  })
  @IsInt()
  @Min(1)
  @Max(PLAN_LIMITS.MAX_DURATION_DAYS)
  durationDays: number;

  @PriceUsd(false)
  @IsOptional()
  priceUsd?: number;
}
